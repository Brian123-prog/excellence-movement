-- Helper functions used inside RLS policies. SECURITY DEFINER + a fixed
-- search_path lets these read public.profiles without re-triggering RLS
-- on profiles (the classic Supabase recursion trap when a profiles policy
-- queries profiles directly).
create or replace function public.current_role()
returns public.user_role
language sql
security definer
stable
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.current_status()
returns public.user_status
language sql
security definer
stable
set search_path = public
as $$
  select status from public.profiles where id = auth.uid();
$$;

create or replace function public.current_org()
returns uuid
language sql
security definer
stable
set search_path = public
as $$
  select organization_id from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select coalesce(public.current_role() = 'admin' and public.current_status() = 'approved', false);
$$;

create or replace function public.is_approved()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select coalesce(public.current_status() = 'approved', false);
$$;

revoke all on function public.current_role() from public;
revoke all on function public.current_status() from public;
revoke all on function public.current_org() from public;
revoke all on function public.is_admin() from public;
revoke all on function public.is_approved() from public;
grant execute on function public.current_role() to authenticated;
grant execute on function public.current_status() to authenticated;
grant execute on function public.current_org() to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_approved() to authenticated;
