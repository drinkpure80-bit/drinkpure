begin;

alter table drinkpure.staff
  add column role text not null default 'staff' check (role in ('admin', 'staff'));

create table drinkpure.customer_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  requested_company text
);

create table drinkpure.customer_memberships (
  user_id uuid references drinkpure.customer_profiles(user_id) on delete cascade,
  company_id text references drinkpure.companies(id),
  active boolean not null default true,
  primary key (user_id, company_id)
);

create index customer_memberships_company on drinkpure.customer_memberships(company_id);

create table drinkpure.access_audit (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null,
  user_id uuid not null,
  action text not null,
  details jsonb not null,
  created_at timestamptz not null default now()
);

create table drinkpure.account_email_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references drinkpure.customer_profiles(user_id) on delete cascade,
  kind text not null check (kind in ('welcome', 'company-access', 'quote-receipt')),
  company_id text references drinkpure.companies(id),
  quote_id uuid references drinkpure.quotes(id),
  recipient text not null,
  company_name text,
  attempts int not null default 0,
  next_attempt_at timestamptz not null default now(),
  sent_at timestamptz,
  provider_id text,
  unique nulls not distinct (user_id, kind, company_id, quote_id),
  check (
    (kind = 'welcome' and company_id is null and company_name is null and quote_id is null)
    or (kind = 'company-access' and company_id is not null and company_name is not null and quote_id is null)
    or (kind = 'quote-receipt' and company_id is null and company_name is null and quote_id is not null)
  )
);

create index account_email_jobs_pending on drinkpure.account_email_jobs(next_attempt_at) where sent_at is null;
create index account_email_jobs_company on drinkpure.account_email_jobs(company_id);

revoke all on drinkpure.customer_profiles, drinkpure.customer_memberships,
  drinkpure.access_audit, drinkpure.account_email_jobs from public;

-- This role is provisioned separately on hosted databases.
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'drinkpure_backend') then
    grant select, insert, update on drinkpure.customer_profiles, drinkpure.customer_memberships,
      drinkpure.account_email_jobs to drinkpure_backend;
    grant insert on drinkpure.access_audit to drinkpure_backend;
    grant insert (user_id, active), update (active) on drinkpure.staff to drinkpure_backend;
  end if;
end $$;

commit;
