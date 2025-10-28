-- Cashflow Pro schema (no RLS for simplicity)
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  type text not null check (type in ('in','out')),
  project text,
  note text,
  amount numeric not null check (amount >= 0),
  inserted_at timestamptz default now()
);

create index if not exists transactions_date_idx on public.transactions (date desc);
create index if not exists transactions_type_idx on public.transactions (type);
create index if not exists transactions_project_idx on public.transactions (project);

create table if not exists public.recurring_rules (
  id uuid primary key default gen_random_uuid(),
  start_date date not null,
  unit text not null check (unit in ('day','week','month','year')),
  count integer not null check (count > 0),
  type text not null check (type in ('in','out')),
  project text,
  note text,
  amount numeric not null check (amount >= 0),
  inserted_at timestamptz default now()
);

alter table public.transactions disable row level security;
alter table public.recurring_rules disable row level security;
