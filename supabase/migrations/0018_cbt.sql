create table public.cbts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  tutor_id uuid not null references public.profiles(id),
  course_id uuid references public.courses(id) on delete set null,
  title text not null,
  description text,
  duration_minutes int not null default 30,
  available_from timestamptz not null default now(),
  available_until timestamptz,
  randomize_questions boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index cbts_org_available_idx on public.cbts (organization_id, available_from);

create trigger cbts_set_updated_at
  before update on public.cbts
  for each row execute function public.set_updated_at();

create table public.cbt_questions (
  id uuid primary key default gen_random_uuid(),
  cbt_id uuid not null references public.cbts(id) on delete cascade,
  type public.cbt_question_type not null,
  prompt text not null,
  -- multiple_choice: [{ "id": "a", "text": "..." }, ...]
  options jsonb not null default '[]'::jsonb,
  -- multiple_choice: option id. true_false: "true"|"false". fill_blank: expected text.
  correct_answer text not null,
  points int not null default 1,
  position int not null default 0
);

create index cbt_questions_cbt_idx on public.cbt_questions (cbt_id, position);

create table public.cbt_attempts (
  id uuid primary key default gen_random_uuid(),
  cbt_id uuid not null references public.cbts(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  score int,
  total_points int,
  unique (cbt_id, student_id)
);

alter table public.cbt_attempts enable row level security;

create table public.cbt_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.cbt_attempts(id) on delete cascade,
  question_id uuid not null references public.cbt_questions(id) on delete cascade,
  answer text,
  is_correct boolean,
  points_awarded int,
  unique (attempt_id, question_id)
);

alter table public.cbts enable row level security;
alter table public.cbt_questions enable row level security;
alter table public.cbt_answers enable row level security;

-- cbts: students see published tests in their org; question content (with
-- correct_answer) is hidden from students via a separate policy on
-- cbt_questions that excludes correct_answer... Postgres RLS is row-level,
-- not column-level, so correctness is instead only ever revealed through
-- the grading function below, never via a direct student SELECT on
-- cbt_questions once an attempt is in progress. Students needing the
-- question text/options use the `public_cbt_questions` view.
create policy "approved users can read cbts in their org"
  on public.cbts for select
  using (public.is_approved() and organization_id = public.current_org());

create policy "tutors manage their own cbts, admins manage all"
  on public.cbts for all
  using (organization_id = public.current_org() and (tutor_id = auth.uid() or public.is_admin()))
  with check (organization_id = public.current_org() and (tutor_id = auth.uid() or public.is_admin()));

create policy "tutors and admins can read full question bank for their cbts"
  on public.cbt_questions for select
  using (
    exists (
      select 1 from public.cbts c
      where c.id = cbt_questions.cbt_id and (c.tutor_id = auth.uid() or public.is_admin())
    )
  );

create policy "tutors manage questions on their own cbts"
  on public.cbt_questions for all
  using (
    exists (
      select 1 from public.cbts c
      where c.id = cbt_questions.cbt_id and (c.tutor_id = auth.uid() or public.is_admin())
    )
  )
  with check (
    exists (
      select 1 from public.cbts c
      where c.id = cbt_questions.cbt_id and (c.tutor_id = auth.uid() or public.is_admin())
    )
  );

create policy "students manage their own attempts"
  on public.cbt_attempts for all
  using (student_id = auth.uid())
  with check (student_id = auth.uid());

create policy "tutors and admins can view attempts on their cbts"
  on public.cbt_attempts for select
  using (
    exists (
      select 1 from public.cbts c
      where c.id = cbt_attempts.cbt_id and (c.tutor_id = auth.uid() or public.is_admin())
    )
  );

create policy "students manage answers on their own attempts"
  on public.cbt_answers for all
  using (exists (select 1 from public.cbt_attempts a where a.id = cbt_answers.attempt_id and a.student_id = auth.uid()))
  with check (exists (select 1 from public.cbt_attempts a where a.id = cbt_answers.attempt_id and a.student_id = auth.uid()));

-- Question text + options, WITHOUT correct_answer — what the CBT-taking UI
-- reads for a student sitting the test.
create view public.public_cbt_questions
with (security_invoker = true)
as
  select id, cbt_id, type, prompt, options, points, position
  from public.cbt_questions;

-- Auto-grades an attempt on submit: multiple_choice / true_false compare
-- exactly, fill_blank compares case-insensitively (trimmed).
create or replace function public.grade_cbt_attempt(p_attempt_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total int := 0;
  v_score int := 0;
begin
  update public.cbt_answers ans
  set
    is_correct = case q.type
      when 'fill_blank' then lower(trim(ans.answer)) = lower(trim(q.correct_answer))
      else ans.answer = q.correct_answer
    end,
    points_awarded = case
      when (case q.type
        when 'fill_blank' then lower(trim(ans.answer)) = lower(trim(q.correct_answer))
        else ans.answer = q.correct_answer
      end) then q.points
      else 0
    end
  from public.cbt_questions q
  where q.id = ans.question_id and ans.attempt_id = p_attempt_id;

  select coalesce(sum(points_awarded), 0), coalesce(sum(q.points), 0)
  into v_score, v_total
  from public.cbt_answers ans
  join public.cbt_questions q on q.id = ans.question_id
  where ans.attempt_id = p_attempt_id;

  update public.cbt_attempts
  set score = v_score, total_points = v_total, submitted_at = now()
  where id = p_attempt_id;
end;
$$;

grant execute on function public.grade_cbt_attempt(uuid) to authenticated;
