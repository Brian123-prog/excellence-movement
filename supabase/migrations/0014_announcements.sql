create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  author_id uuid not null references public.profiles(id),
  title text not null,
  content text not null,
  category public.announcement_category not null default 'general',
  attachment_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index announcements_org_created_idx on public.announcements (organization_id, created_at desc);

create trigger announcements_set_updated_at
  before update on public.announcements
  for each row execute function public.set_updated_at();

alter table public.announcements enable row level security;

create policy "approved users can read announcements in their org"
  on public.announcements for select
  using (public.is_approved() and organization_id = public.current_org());

-- Only tutors and admins publish, per spec ("Students cannot post announcements").
create policy "approved tutors and admins can create announcements"
  on public.announcements for insert
  with check (
    organization_id = public.current_org()
    and author_id = auth.uid()
    and public.is_approved()
    and public.current_role() in ('tutor', 'admin')
  );

create policy "authors and admins can update announcements"
  on public.announcements for update
  using (author_id = auth.uid() or public.is_admin())
  with check (organization_id = public.current_org());

create policy "authors and admins can delete announcements"
  on public.announcements for delete
  using (author_id = auth.uid() or public.is_admin());
