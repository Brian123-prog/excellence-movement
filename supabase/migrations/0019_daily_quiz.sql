create table public.daily_quizzes (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  quiz_date date not null,
  title text not null default 'Daily Quiz',
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  unique (organization_id, quiz_date)
);

create table public.daily_quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.daily_quizzes(id) on delete cascade,
  type public.cbt_question_type not null,
  prompt text not null,
  options jsonb not null default '[]'::jsonb,
  correct_answer text not null,
  points int not null default 10,
  position int not null default 0
);

create table public.daily_quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.daily_quizzes(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  score int not null default 0,
  submitted_at timestamptz not null default now(),
  unique (quiz_id, student_id)
);

alter table public.daily_quizzes enable row level security;
alter table public.daily_quiz_questions enable row level security;
alter table public.daily_quiz_attempts enable row level security;

create policy "approved users can read today's and past quizzes in their org"
  on public.daily_quizzes for select
  using (public.is_approved() and organization_id = public.current_org());

create policy "tutors and admins manage daily quizzes"
  on public.daily_quizzes for all
  using (organization_id = public.current_org() and public.current_role() in ('tutor', 'admin'))
  with check (organization_id = public.current_org() and public.current_role() in ('tutor', 'admin'));

create view public.public_daily_quiz_questions
with (security_invoker = true)
as
  select id, quiz_id, type, prompt, options, points, position
  from public.daily_quiz_questions;

create policy "tutors and admins can read full daily quiz question bank"
  on public.daily_quiz_questions for select
  using (
    exists (
      select 1 from public.daily_quizzes q
      where q.id = daily_quiz_questions.quiz_id and public.current_role() in ('tutor', 'admin')
    )
  );

create policy "tutors and admins manage daily quiz questions"
  on public.daily_quiz_questions for all
  using (
    exists (
      select 1 from public.daily_quizzes q
      where q.id = daily_quiz_questions.quiz_id and public.current_role() in ('tutor', 'admin')
    )
  )
  with check (
    exists (
      select 1 from public.daily_quizzes q
      where q.id = daily_quiz_questions.quiz_id and public.current_role() in ('tutor', 'admin')
    )
  );

create policy "students manage their own quiz attempts"
  on public.daily_quiz_attempts for all
  using (student_id = auth.uid())
  with check (student_id = auth.uid());
