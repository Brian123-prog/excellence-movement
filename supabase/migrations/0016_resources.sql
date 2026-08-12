create table public.resources (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  uploader_id uuid not null references public.profiles(id),
  course_id uuid references public.courses(id) on delete set null,
  title text not null,
  description text,
  subject text,
  file_type public.resource_type not null,
  file_url text not null,
  file_size_bytes bigint,
  tags text[] not null default '{}',
  download_count int not null default 0,
  view_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index resources_org_created_idx on public.resources (organization_id, created_at desc);
create index resources_org_subject_idx on public.resources (organization_id, subject);
create index resources_tags_idx on public.resources using gin (tags);

create trigger resources_set_updated_at
  before update on public.resources
  for each row execute function public.set_updated_at();

alter table public.resources enable row level security;

create policy "approved users can read resources in their org"
  on public.resources for select
  using (public.is_approved() and organization_id = public.current_org());

create policy "approved tutors can upload resources"
  on public.resources for insert
  with check (
    organization_id = public.current_org()
    and uploader_id = auth.uid()
    and public.is_approved()
    and public.current_role() in ('tutor', 'admin')
  );

create policy "uploaders and admins can update resources"
  on public.resources for update
  using (uploader_id = auth.uid() or public.is_admin())
  with check (organization_id = public.current_org());

create policy "uploaders and admins can delete resources"
  on public.resources for delete
  using (uploader_id = auth.uid() or public.is_admin());

-- Per-student download log, both for the "download count" stat and for a
-- student's own "downloads" list on their profile.
create table public.resource_downloads (
  id uuid primary key default gen_random_uuid(),
  resource_id uuid not null references public.resources(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index resource_downloads_student_idx on public.resource_downloads (student_id, created_at desc);

alter table public.resource_downloads enable row level security;

create policy "students can log their own downloads"
  on public.resource_downloads for insert
  with check (student_id = auth.uid());

create policy "students can view their own download history"
  on public.resource_downloads for select
  using (student_id = auth.uid() or public.is_admin());

create or replace function public.increment_resource_download_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.resources set download_count = download_count + 1 where id = new.resource_id;
  return new;
end;
$$;

create trigger resource_downloads_increment_count
  after insert on public.resource_downloads
  for each row execute function public.increment_resource_download_count();
