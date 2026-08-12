create type public.submission_status as enum ('submitted', 'graded', 'late');

create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  tutor_id uuid not null references public.profiles(id),
  course_id uuid references public.courses(id) on delete set null,
  title text not null,
  instructions text not null,
  attachment_url text,
  due_at timestamptz not null,
  max_score int not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index assignments_org_due_idx on public.assignments (organization_id, due_at);

create trigger assignments_set_updated_at
  before update on public.assignments
  for each row execute function public.set_updated_at();

create table public.assignment_submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  file_url text not null,
  note text,
  status public.submission_status not null default 'submitted',
  score int,
  feedback text,
  graded_by uuid references public.profiles(id),
  graded_at timestamptz,
  submitted_at timestamptz not null default now(),
  unique (assignment_id, student_id)
);

alter table public.assignments enable row level security;
alter table public.assignment_submissions enable row level security;

create policy "approved users can read assignments in their org"
  on public.assignments for select
  using (public.is_approved() and organization_id = public.current_org());

create policy "tutors manage their own assignments, admins manage all"
  on public.assignments for all
  using (organization_id = public.current_org() and (tutor_id = auth.uid() or public.is_admin()))
  with check (organization_id = public.current_org() and (tutor_id = auth.uid() or public.is_admin()));

create policy "students manage their own submissions"
  on public.assignment_submissions for all
  using (student_id = auth.uid())
  with check (
    student_id = auth.uid()
    and (status is null or status in ('submitted', 'late'))
  );

create policy "tutors and admins can view submissions on their assignments"
  on public.assignment_submissions for select
  using (
    exists (
      select 1 from public.assignments a
      where a.id = assignment_submissions.assignment_id and (a.tutor_id = auth.uid() or public.is_admin())
    )
  );

create policy "tutors and admins can grade submissions on their assignments"
  on public.assignment_submissions for update
  using (
    exists (
      select 1 from public.assignments a
      where a.id = assignment_submissions.assignment_id and (a.tutor_id = auth.uid() or public.is_admin())
    )
  )
  with check (graded_by = auth.uid());

-- Award leaderboard points once a submission is graded.
create or replace function public.award_points_on_assignment_grade()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org uuid;
begin
  if new.score is not null and old.score is distinct from new.score then
    select organization_id into v_org from public.assignments where id = new.assignment_id;
    insert into public.points_ledger (organization_id, student_id, source, points, reference_id)
    values (v_org, new.student_id, 'assignment', new.score, new.assignment_id);
  end if;
  return new;
end;
$$;

create trigger assignment_submissions_award_points
  after update on public.assignment_submissions
  for each row execute function public.award_points_on_assignment_grade();
