create extension if not exists pgcrypto;

create table if not exists campaign_imports (
  id uuid primary key default gen_random_uuid(),
  source text not null check (source in ('seed', 'upload')),
  source_key text not null,
  filename text,
  status text not null check (status in ('parsed', 'partially_valid', 'rejected')),
  row_count integer not null default 0 check (row_count >= 0),
  valid_row_count integer not null default 0 check (valid_row_count >= 0),
  rejected_row_count integer not null default 0 check (rejected_row_count >= 0),
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create unique index if not exists campaign_imports_seed_source_key_idx
  on campaign_imports (source, source_key)
  where source = 'seed';

create unique index if not exists campaign_imports_one_active_idx
  on campaign_imports (is_active)
  where is_active = true;

create table if not exists campaign_records (
  id uuid primary key default gen_random_uuid(),
  import_id uuid not null references campaign_imports(id) on delete cascade,
  campaign_id text not null,
  campaign_name text not null,
  platform text not null,
  spend numeric not null check (spend >= 0),
  revenue numeric not null check (revenue >= 0),
  conversions integer not null check (conversions >= 0),
  row_number integer not null check (row_number > 0),
  created_at timestamptz not null default now(),
  unique (import_id, campaign_id)
);

create table if not exists campaign_validation_issues (
  id uuid primary key default gen_random_uuid(),
  import_id uuid not null references campaign_imports(id) on delete cascade,
  row_number integer,
  field text,
  code text not null,
  message text not null,
  severity text not null check (severity in ('warning', 'error')),
  created_at timestamptz not null default now()
);
