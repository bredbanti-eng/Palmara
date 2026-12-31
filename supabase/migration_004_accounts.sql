-- Applied 31 Dec 2026. Customer accounts and emailed login codes.
create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text, dob date, birth_time text,
  birth_time_unknown boolean not null default false,
  birth_place text,
  language text not null default 'en',
  created_at timestamptz not null default now(),
  last_login_at timestamptz not null default now()
);
create table if not exists public.login_codes (
  id uuid primary key default gen_random_uuid(),
  email text not null, code_hash text not null, ip_hash text,
  attempts integer not null default 0,
  used boolean not null default false,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists login_codes_email_idx on public.login_codes (email, created_at desc);
create index if not exists login_codes_ip_idx on public.login_codes (ip_hash, created_at desc);
alter table public.accounts enable row level security;
alter table public.login_codes enable row level security;
