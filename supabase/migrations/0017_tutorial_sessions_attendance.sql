create table public.tutorial_sessions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  tutor_id uuid not null references public.profiles(id),
  course_id uuid references public.courses(id) on delete set null,
  department_id uuid references public.departments(id) on delete set null,
  level text,
  title text not null,
  location text,
  meeting_link text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status public.session_status not null default 'scheduled',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index tutorial_sessions_org_start_idx on public.tutorial_sessions (organization_id, starts_at);

create trigger tutorial_sessions_set_updated_at
  before update on public.tutorial_sessions
  for each row execute function public.set_updated_at();

alter table public.tutorial_sessions enable row level security;

create policy "approved users can read tutorial sessions in their org"
  on public.tutorial_sessions for select
  using (public.is_approved() and organization_id = public.current_org());

create policy "tutors manage their own sessions, admins manage all"
  on public.tutorial_sessions for all
  using (
    organization_id = public.current_org()
    and (tutor_id = auth.uid() or public.is_admin())
  )
  with check (
    organization_id = public.current_org()
    and (tutor_id = auth.uid() or public.is_admin())
  );

create table public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.tutorial_sessions(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  status public.attendance_status not null default 'present',
  recorded_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  unique (session_id, student_id)
);

create index attendance_student_idx on public.attendance_records (student_id);

alter table public.attendance_records enable row level security;

create policy "students can view their own attendance"
  on public.attendance_records for select
  using (student_id = auth.uid());

create policy "tutors and admins can view attendance for their org"
  on public.attendance_records for select
  using (
    public.is_approved()
    and public.current_role() in ('tutor', 'admin')
    and exists (
      select 1 from public.tutorial_sessions s
      where s.id = attendance_records.session_id and s.organization_id = public.current_org()
    )
  );

create policy "tutors and admins can record attendance"
  on public.attendance_records for insert
  with check (
    recorded_by = auth.uid()
    and public.current_role() in ('tutor', 'admin')
    and exists (
      select 1 from public.tutorial_sessions s
      where s.id = attendance_records.session_id
        and s.organization_id = public.current_org()
        and (s.tutor_id = auth.uid() or public.is_admin())
    )
  );

create policy "tutors and admins can update attendance they recorded"
  on public.attendance_records for update
  using (recorded_by = auth.uid() or public.is_admin())
  with check (true);
