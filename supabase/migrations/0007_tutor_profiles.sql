-- 1:1 extension of profiles for role='tutor'. Kept separate so the core
-- profiles table stays lean for students/admins who never touch these
-- fields. Populated once a tutor is approved (Meet the Tutors page reads
-- from here, per spec).
create table public.tutor_profiles (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  bio text,
  qualifications text[] not null default '{}',
  years_experience int,
  subjects text[] not null default '{}',
  social_links jsonb not null default '{}'::jsonb,
  contact_email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger tutor_profiles_set_updated_at
  before update on public.tutor_profiles
  for each row execute function public.set_updated_at();

alter table public.tutor_profiles enable row level security;
