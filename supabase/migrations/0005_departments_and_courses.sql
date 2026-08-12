-- Admin-managed reference data. Referenced by student profiles now;
-- referenced by resources/timetable/CBT in later steps.
create table public.departments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  code text not null,
  created_at timestamptz not null default now(),
  unique (organization_id, code)
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  department_id uuid references public.departments(id) on delete set null,
  name text not null,
  code text not null,
  created_at timestamptz not null default now(),
  unique (organization_id, code)
);

alter table public.departments enable row level security;
alter table public.courses enable row level security;

create policy "departments are publicly readable"
  on public.departments for select
  using (true);

create policy "courses are publicly readable"
  on public.courses for select
  using (true);
