-- Kothok schema. Paste the whole file into Supabase > SQL Editor > Run.
create extension if not exists pgcrypto;

create table public.profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  handle text not null default 'Listener',
  role text not null default 'listener' check (role in ('listener','admin','super_admin')),
  suspended boolean not null default false,
  marketing boolean not null default false,
  consent_version text, consent_at timestamptz,
  created_at timestamptz not null default now());

create table public.plans(id text primary key, name text not null, price int not null, days int not null, sort int default 0);
insert into public.plans values('explorer','Explorer',0,14,0),('monthly','Monthly',199,30,1),('quarterly','Quarterly',499,90,2),('annual','Annual',1499,365,3);

create table public.books(id text primary key, title text not null, author text, lang text check (lang in ('en','bn')), cover_url text, hidden boolean default false, sort int default 0);
create table public.chapters(book_id text references public.books(id) on delete cascade, idx int, title text, free boolean default false, audio_path text, primary key(book_id,idx));

create table public.subscriptions(user_id uuid primary key references auth.users(id) on delete cascade, plan_id text references public.plans(id), expires_at timestamptz not null, trial_used boolean default false);
create table public.payments(id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, plan_id text not null references public.plans(id), sender text not null, txn text not null unique, status text not null default 'pending' check (status in ('pending','confirmed','rejected')), created_at timestamptz default now(), decided_at timestamptz);
create table public.data_requests(id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete set null, kind text not null, note text, status text default 'open', created_at timestamptz default now(), due_at timestamptz default now()+interval '30 days');
create table public.audit_log(id bigserial primary key, actor uuid, action text not null, target text, at timestamptz default now());

-- helpers
create function public.my_role() returns text language sql stable security definer set search_path=public as $$ select coalesce((select role from profiles where id=auth.uid()),'none') $$;
create function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$ select my_role() in ('admin','super_admin') $$;
create function public.is_super() returns boolean language sql stable security definer set search_path=public as $$ select my_role()='super_admin' $$;
create function public.has_access() returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from subscriptions s where s.user_id=auth.uid() and s.expires_at>now()) and not coalesce((select suspended from profiles where id=auth.uid()),true) $$;

-- new user -> profile
create function public.on_signup() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into profiles(id,handle) values(new.id, coalesce(nullif(new.raw_user_meta_data->>'handle',''),split_part(new.email,'@',1))); return new; end $$;
create trigger t_signup after insert on auth.users for each row execute function public.on_signup();

-- users may not change their own role or suspension
create function public.guard_profile() returns trigger language plpgsql security definer set search_path=public as $$
begin if session_user in ('postgres','supabase_admin') then return new; end if;
  if (new.role<>old.role or new.suspended<>old.suspended) and not is_super() and not (is_admin() and new.role=old.role) then raise exception 'not allowed'; end if; return new; end $$;
create trigger t_guard before update on public.profiles for each row execute function public.guard_profile();

-- member actions
create function public.start_trial() returns void language plpgsql security definer set search_path=public as $$
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  if exists(select 1 from subscriptions where user_id=auth.uid()) then raise exception 'trial already used or plan exists'; end if;
  insert into subscriptions(user_id,plan_id,expires_at,trial_used) values(auth.uid(),'explorer',now()+interval '14 days',true);
end $$;

create function public.submit_payment(p_plan text,p_sender text,p_txn text) returns void language plpgsql security definer set search_path=public as $$
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  if (select price from plans where id=p_plan)=0 then raise exception 'free plan'; end if;
  insert into payments(user_id,plan_id,sender,txn) values(auth.uid(),p_plan,trim(p_sender),upper(trim(p_txn)));
end $$;

-- super admin decides payments
create function public.decide_payment(p_id uuid,p_ok boolean) returns void language plpgsql security definer set search_path=public as $$
declare pay payments; d int; base timestamptz;
begin
  if not is_super() then raise exception 'super admin only'; end if;
  select * into pay from payments where id=p_id and status='pending' for update;
  if not found then raise exception 'not pending'; end if;
  update payments set status=case when p_ok then 'confirmed' else 'rejected' end, decided_at=now() where id=p_id;
  if p_ok then
    select days into d from plans where id=pay.plan_id;
    select greatest(now(),coalesce((select expires_at from subscriptions where user_id=pay.user_id),now())) into base;
    insert into subscriptions(user_id,plan_id,expires_at) values(pay.user_id,pay.plan_id,base+make_interval(days=>d))
      on conflict(user_id) do update set plan_id=excluded.plan_id, expires_at=excluded.expires_at;
  end if;
  insert into audit_log(actor,action,target) values(auth.uid(),case when p_ok then 'confirm payment' else 'reject payment' end,pay.txn);
end $$;

-- PDPA: erase my account
create function public.erase_me() returns void language plpgsql security definer set search_path=public as $$
begin insert into audit_log(actor,action,target) values(null,'self erase',auth.uid()::text); delete from auth.users where id=auth.uid(); end $$;

-- Row Level Security
alter table profiles enable row level security; alter table plans enable row level security; alter table books enable row level security; alter table chapters enable row level security;
alter table subscriptions enable row level security; alter table payments enable row level security; alter table data_requests enable row level security; alter table audit_log enable row level security;

create policy p_prof_sel on profiles for select using (id=auth.uid() or is_admin());
create policy p_prof_upd on profiles for update using (id=auth.uid() or is_admin());
create policy p_plans on plans for select using (true);
create policy p_books on books for select using (not hidden or is_admin());
create policy p_books_w on books for all using (is_super()) with check (is_super());
create policy p_ch on chapters for select using (true);
create policy p_ch_w on chapters for all using (is_super()) with check (is_super());
create policy p_sub_sel on subscriptions for select using (user_id=auth.uid() or is_admin());
create policy p_pay_sel on payments for select using (user_id=auth.uid() or is_super());
create policy p_dr_sel on data_requests for select using (user_id=auth.uid() or is_admin());
create policy p_dr_ins on data_requests for insert with check (user_id=auth.uid());
create policy p_dr_upd on data_requests for update using (is_admin());
create policy p_audit on audit_log for select using (is_admin());

-- Private audio bucket: free chapters for anyone signed in, others need an active plan
insert into storage.buckets(id,name,public) values('audio','audio',false) on conflict do nothing;
insert into storage.buckets(id,name,public) values('covers','covers',true) on conflict do nothing;
create policy a_read on storage.objects for select using (bucket_id='audio' and (public.is_admin() or public.has_access() or exists(select 1 from public.chapters c where c.audio_path=storage.objects.name and c.free)));
create policy a_write on storage.objects for all using (bucket_id in ('audio','covers') and public.is_super()) with check (bucket_id in ('audio','covers') and public.is_super());
create policy c_read on storage.objects for select using (bucket_id='covers');

create policy p_audit_ins on audit_log for insert with check (is_admin() and actor=auth.uid());
