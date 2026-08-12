-- Closes the loop on the approval flow: a pending user currently has no
-- way to know they were approved/rejected other than trying to log back
-- in. Mirrors notify_students_on_announcement() (0015) — system-generated
-- only, never inserted directly by a client.

create or replace function public.notify_profile_on_status_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status is distinct from old.status then
    if new.status = 'approved' then
      insert into public.notifications (profile_id, type, title, body, link)
      values (
        new.id,
        'account_approved',
        'Your account has been approved',
        'You now have full access to Excellence Movement.',
        case new.role
          when 'tutor' then '/tutor'
          when 'admin' then '/admin'
          else '/student'
        end
      );
    elsif new.status = 'rejected' then
      insert into public.notifications (profile_id, type, title, body, link)
      values (
        new.id,
        'account_rejected',
        'Your registration was not approved',
        coalesce(new.rejected_reason, 'Contact an administrator for details.'),
        null
      );
    elsif new.status = 'suspended' then
      insert into public.notifications (profile_id, type, title, body, link)
      values (
        new.id,
        'account_suspended',
        'Your account has been suspended',
        coalesce(new.suspended_reason, 'Contact an administrator for details.'),
        null
      );
    end if;
  end if;
  return new;
end;
$$;

create trigger profiles_notify_on_status_change
  after update on public.profiles
  for each row execute function public.notify_profile_on_status_change();
