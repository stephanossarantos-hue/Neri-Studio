create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_sub text not null,
  name text not null check (char_length(name) between 1 and 80),
  project jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_owner_updated_idx
  on public.projects (owner_sub, updated_at desc);

alter table public.projects enable row level security;
