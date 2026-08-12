-- One row per auth user. Created automatically on signup via trigger
-- below — the app never inserts into this table directly for new users.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  organization_id uuid not null references public.organizations(id),
  role public.user_role not null default 'student',
  status public.user_status not null default 'pending',
  full_name text not null,
  email text not null,
  phone text,
  avatar_url text,
  department_id uuid references public.departments(id) on delete set null,
  level text,
  approved_by uuid references public.profiles(id),
  approved_at timestamptz,
  rejected_reason text,
  suspended_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index profiles_org_status_idx on public.profiles (organization_id, status);
create index profiles_org_role_idx on public.profiles (organization_id, role);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Auto-provisioning: fires on every new Supabase Auth user.
-- Registration UI (Step 3) can only ever request 'student' or 'tutor' —
-- this trigger is the hard backend gate that makes "admins cannot be
-- self-created" true regardless of what the client sends.
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role public.user_role;
  target_org uuid;
begin
  requested_role := coalesce(
    (new.raw_user_meta_data ->> 'role')::public.user_role,
    'student'
  );

  if requested_role = 'admin' then
    raise exception 'admin accounts cannot be self-registered';
  end if;

  select id into target_org from public.organizations order by created_at asc limit 1;

  if target_org is null then
    raise exception 'no organization configured — seed public.organizations first';
  end if;

  insert into public.profiles (
    id, organization_id, role, status, full_name, email, phone, department_id, level
  ) values (
    new.id,
    target_org,
    requested_role,
    'pending',
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.email,
    new.raw_user_meta_data ->> 'phone',
    nullif(new.raw_user_meta_data ->> 'department_id', '')::uuid,
    new.raw_user_meta_data ->> 'level'
  );

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
