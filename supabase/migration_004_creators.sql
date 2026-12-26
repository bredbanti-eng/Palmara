-- Run this once in Supabase's SQL editor.
-- Private creators page (/creators): access codes and the script library.
-- Script text and codes live only in the database, never in this public repo.
-- Row level security is on with no policies, so only the server (service role) can read them.

create table if not exists creator_codes (
  code text primary key,
  name text not null,
  link text,        -- the creator's own Palmara link
  dashboard text,   -- where they track their sales
  active boolean not null default true,
  created_at timestamptz default now()
);

create table if not exists creator_scripts (
  id text primary key,
  sort integer not null default 0,
  active boolean not null default true,
  data jsonb not null
);

alter table creator_codes enable row level security;
alter table creator_scripts enable row level security;
