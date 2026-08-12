-- Registration can never set role='admin' (blocked in handle_new_user).
-- The only other path to becoming an admin is an existing admin promoting
-- someone via UPDATE — this trigger caps that at organizations.max_admin_seats
-- (2, per spec) so the cap holds no matter which client calls it.
create or replace function public.enforce_admin_seat_cap()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  seat_cap int;
  current_admins int;
begin
  if new.role = 'admin' and (tg_op = 'INSERT' or old.role is distinct from 'admin') then
    select max_admin_seats into seat_cap
    from public.organizations
    where id = new.organization_id;

    select count(*) into current_admins
    from public.profiles
    where organization_id = new.organization_id
      and role = 'admin'
      and id <> new.id;

    if current_admins >= seat_cap then
      raise exception 'admin seat cap (%) reached for this organization', seat_cap;
    end if;

    -- Promotions are approved by definition.
    new.status := 'approved';
  end if;

  return new;
end;
$$;

create trigger profiles_enforce_admin_seat_cap
  before insert or update on public.profiles
  for each row execute function public.enforce_admin_seat_cap();
