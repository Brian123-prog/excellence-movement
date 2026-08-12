alter table public.profiles enable row level security;

-- SELECT --------------------------------------------------------------
create policy "users can view their own profile"
  on public.profiles for select
  using (id = auth.uid());

create policy "admins can view all profiles in their org"
  on public.profiles for select
  using (public.is_admin() and organization_id = public.current_org());

create policy "approved users can view other approved profiles in their org"
  on public.profiles for select
  using (
    public.is_approved()
    and status = 'approved'
    and organization_id = public.current_org()
  );

-- UPDATE ---------------------------------------------------------------
-- Self-service: a user may edit their own contact/profile fields. A
-- trigger (below) blocks them from touching role/status/org via this path.
create policy "users can update their own profile"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

-- Admin moderation: approve / reject / suspend / edit any profile in org.
create policy "admins can update profiles in their org"
  on public.profiles for update
  using (public.is_admin() and organization_id = public.current_org())
  with check (organization_id = public.current_org());

create or replace function public.prevent_self_privilege_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin()
     and (
       new.role is distinct from old.role
       or new.status is distinct from old.status
       or new.organization_id is distinct from old.organization_id
       or new.approved_by is distinct from old.approved_by
       or new.approved_at is distinct from old.approved_at
     )
  then
    raise exception 'only an admin can change role, status, or organization';
  end if;
  return new;
end;
$$;

create trigger profiles_prevent_privilege_escalation
  before update on public.profiles
  for each row execute function public.prevent_self_privilege_escalation();

-- DELETE -----------------------------------------------------------------
create policy "admins can delete profiles in their org"
  on public.profiles for delete
  using (public.is_admin() and organization_id = public.current_org());

-- No INSERT policy is defined on purpose: rows are only ever created by
-- the SECURITY DEFINER handle_new_user() trigger, which bypasses RLS.

-- ---------------------------------------------------------------------
-- tutor_profiles
-- ---------------------------------------------------------------------

create policy "tutor profiles of approved tutors are publicly readable"
  on public.tutor_profiles for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = tutor_profiles.profile_id
        and p.role = 'tutor'
        and p.status = 'approved'
    )
  );

create policy "a tutor can upsert their own tutor profile"
  on public.tutor_profiles for insert
  with check (
    profile_id = auth.uid()
    and public.current_role() = 'tutor'
    and public.is_approved()
  );

create policy "a tutor can update their own tutor profile"
  on public.tutor_profiles for update
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

create policy "admins can manage tutor profiles in their org"
  on public.tutor_profiles for all
  using (
    public.is_admin()
    and exists (
      select 1 from public.profiles p
      where p.id = tutor_profiles.profile_id and p.organization_id = public.current_org()
    )
  )
  with check (
    public.is_admin()
    and exists (
      select 1 from public.profiles p
      where p.id = tutor_profiles.profile_id and p.organization_id = public.current_org()
    )
  );
