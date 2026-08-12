-- One row per tutorial organization. Excellence Movement ships with a
-- single row, but every branding value (name, colors, logo) is data here
-- rather than hardcoded in the app, so a second org can go live later by
-- inserting a row + settings, not by forking the codebase.
create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  logo_url text,
  primary_color text not null default '#4F46E5',
  secondary_color text not null default '#6366F1',
  accent_color text not null default '#7C3AED',
  max_admin_seats int not null default 2,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger organizations_set_updated_at
  before update on public.organizations
  for each row execute function public.set_updated_at();

alter table public.organizations enable row level security;

-- Branding must be readable by anyone hitting the landing/login pages,
-- signed in or not.
create policy "organizations are publicly readable"
  on public.organizations for select
  using (true);
