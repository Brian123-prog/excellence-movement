create type public.cbe_submission_type as enum ('essay', 'typed', 'image', 'document', 'programming');

create table public.cbes (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  tutor_id uuid not null references public.profiles(id),
  course_id uuid references public.courses(id) on delete set null,
  title text not null,
  prompt text not null,
  submission_type public.cbe_submission_type not null default 'essay',
  duration_minutes int not null default 60,
  available_from timestamptz not null default now(),
  available_until timestamptz,
  max_score int not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger cbes_set_updated_at
  before update on public.cbes
  for each row execute function public.set_updated_at();

create table public.cbe_submissions (
  id uuid primary key default gen_random_uuid(),
  cbe_id uuid not null references public.cbes(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  content text,
  file_url text,
  auto_submitted boolean not null default false,
  score int,
  feedback text,
  graded_by uuid references public.profiles(id),
  graded_at timestamptz,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  unique (cbe_id, student_id)
);

alter table public.cbes enable row level security;
alter table public.cbe_submissions enable row level security;

create policy "approved users can read cbes in their org"
  on public.cbes for select
  using (public.is_approved() and organization_id = public.current_org());

create policy "tutors manage their own cbes, admins manage all"
  on public.cbes for all
  using (organization_id = public.current_org() and (tutor_id = auth.uid() or public.is_admin()))
  with check (organization_id = public.current_org() and (tutor_id = auth.uid() or public.is_admin()));

create policy "students manage their own cbe submissions"
  on public.cbe_submissions for all
  using (student_id = auth.uid())
  with check (student_id = auth.uid());

create policy "tutors and admins can view and grade cbe submissions"
  on public.cbe_submissions for select
  using (
    exists (select 1 from public.cbes c where c.id = cbe_submissions.cbe_id and (c.tutor_id = auth.uid() or public.is_admin()))
  );

create policy "tutors and admins can grade cbe submissions"
  on public.cbe_submissions for update
  using (
    exists (select 1 from public.cbes c where c.id = cbe_submissions.cbe_id and (c.tutor_id = auth.uid() or public.is_admin()))
  )
  with check (graded_by = auth.uid());

create or replace function public.award_points_on_cbe_grade()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org uuid;
begin
  if new.score is not null and old.score is distinct from new.score then
    select organization_id into v_org from public.cbes where id = new.cbe_id;
    insert into public.points_ledger (organization_id, student_id, source, points, reference_id)
    values (v_org, new.student_id, 'cbe', new.score, new.cbe_id);
  end if;
  return new;
end;
$$;

create trigger cbe_submissions_award_points
  after update on public.cbe_submissions
  for each row execute function public.award_points_on_cbe_grade();
