-- Action functions are for signed-in users only. my_role, is_admin, is_super and
-- has_access stay callable by everyone because the RLS policies use them.
revoke execute on function public.decide_payment(uuid,boolean), public.erase_me(), public.start_trial(), public.submit_payment(text,text,text) from public, anon;
grant execute on function public.decide_payment(uuid,boolean), public.erase_me(), public.start_trial(), public.submit_payment(text,text,text) to authenticated;

-- Trigger functions are never called directly.
revoke execute on function public.on_signup(), public.guard_profile() from public, anon, authenticated;

-- Chapters of a hidden book are hidden too (the books policy decides what is visible).
alter policy p_ch on public.chapters using (exists (select 1 from public.books b where b.id = chapters.book_id));

-- A plain admin may suspend or restore listeners only, not other admins.
create or replace function public.guard_profile() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if session_user in ('postgres','supabase_admin') or is_super() then return new; end if;
  if new.role<>old.role then raise exception 'not allowed'; end if;
  if new.suspended<>old.suspended and not (is_admin() and old.role='listener') then raise exception 'not allowed'; end if;
  return new;
end $$;
