create or replace function public.notify_tutor_on_assignment_submission()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tutor uuid;
  v_title text;
begin
  select tutor_id, title into v_tutor, v_title from public.assignments where id = new.assignment_id;
  insert into public.notifications (profile_id, type, title, body, link)
  values (v_tutor, 'submission', 'New assignment submission', v_title, '/tutor/assignments/' || new.assignment_id || '/submissions');
  return new;
end;
$$;

create trigger assignment_submissions_notify_tutor
  after insert on public.assignment_submissions
  for each row execute function public.notify_tutor_on_assignment_submission();

create or replace function public.notify_tutor_on_cbe_submission()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tutor uuid;
  v_title text;
begin
  if new.submitted_at is not null and old.submitted_at is null then
    select tutor_id, title into v_tutor, v_title from public.cbes where id = new.cbe_id;
    insert into public.notifications (profile_id, type, title, body, link)
    values (v_tutor, 'submission', 'New CBE submission', v_title, '/tutor/cbe/' || new.cbe_id || '/submissions');
  end if;
  return new;
end;
$$;

create trigger cbe_submissions_notify_tutor
  after update on public.cbe_submissions
  for each row execute function public.notify_tutor_on_cbe_submission();
