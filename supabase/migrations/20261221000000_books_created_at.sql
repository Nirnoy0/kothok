-- books get a creation timestamp (shown in admin); backfilled from the audit log where possible
alter table public.books add column if not exists created_at timestamptz not null default now();
update public.books b set created_at = a.at from (select target, min(at) at from public.audit_log where action='add book' group by target) a where a.target=b.title;
