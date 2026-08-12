-- scripts/seed-admins.ts promotes the first admin(s) using the
-- service-role key (there's no other way to become admin, since
-- handle_new_user() hard-blocks role='admin' at signup). But
-- prevent_self_privilege_escalation() (0010) required is_admin() to be
-- true for ANY role/status change — and a service-role request has no
-- auth.uid(), so is_admin() is always false for it. That made the
-- documented bootstrap path impossible: there was never a way to create
-- the very first admin.
--
-- Fix: only enforce the admin-only check for requests that carry an
-- authenticated user (auth.uid() is not null). Service-role requests
-- bypass RLS already and are gated by possession of the secret
-- SUPABASE_SERVICE_ROLE_KEY, which only trusted server-side scripts
-- should ever hold — so exempting them here doesn't weaken the actual
-- security boundary, it just stops this trigger from blocking a request
-- that was never reachable by an ordinary signed-in user in the first
-- place.

create or replace function public.prevent_self_privilege_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null
     and not public.is_admin()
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
