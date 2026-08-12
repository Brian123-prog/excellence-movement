create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  link text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index notifications_profile_created_idx on public.notifications (profile_id, created_at desc);
create index notifications_profile_unread_idx on public.notifications (profile_id) where read_at is null;

alter table public.notifications enable row level security;

create policy "users can view their own notifications"
  on public.notifications for select
  using (profile_id = auth.uid());

create policy "users can mark their own notifications read"
  on public.notifications for update
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

-- Notifications are otherwise system-generated (via SECURITY DEFINER
-- trigger functions below), never inserted directly by a client.

create or replace function public.notify_students_on_announcement()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.notifications (profile_id, type, title, body, link)
  select p.id, 'announcement', new.title, left(new.content, 140), '/student/announcements/' || new.id
  from public.profiles p
  where p.organization_id = new.organization_id
    and p.status = 'approved'
    and p.role = 'student';
  return new;
end;
$$;

create trigger announcements_notify_students
  after insert on public.announcements
  for each row execute function public.notify_students_on_announcement();
