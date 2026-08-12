create table public.points_ledger (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  source text not null, -- 'daily_quiz' | 'cbt' | 'assignment' | 'attendance'
  points int not null,
  reference_id uuid,
  created_at timestamptz not null default now()
);

create index points_ledger_student_idx on public.points_ledger (student_id, created_at desc);
create index points_ledger_org_idx on public.points_ledger (organization_id, created_at desc);

alter table public.points_ledger enable row level security;

create policy "students can view their own points"
  on public.points_ledger for select
  using (student_id = auth.uid() or public.is_admin());

create policy "approved users can view points for leaderboard purposes"
  on public.points_ledger for select
  using (public.is_approved() and organization_id = public.current_org());

-- No client insert policy: points are only ever awarded by the
-- SECURITY DEFINER trigger functions below.

create or replace function public.award_points_on_daily_quiz()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org uuid;
begin
  select organization_id into v_org from public.daily_quizzes where id = new.quiz_id;
  insert into public.points_ledger (organization_id, student_id, source, points, reference_id)
  values (v_org, new.student_id, 'daily_quiz', new.score, new.quiz_id);
  return new;
end;
$$;

create trigger daily_quiz_attempts_award_points
  after insert on public.daily_quiz_attempts
  for each row execute function public.award_points_on_daily_quiz();

create or replace function public.award_points_on_cbt_grade()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org uuid;
begin
  if new.score is not null and old.score is distinct from new.score then
    select organization_id into v_org from public.cbts where id = new.cbt_id;
    insert into public.points_ledger (organization_id, student_id, source, points, reference_id)
    values (v_org, new.student_id, 'cbt', new.score, new.cbt_id);
  end if;
  return new;
end;
$$;

create trigger cbt_attempts_award_points
  after update on public.cbt_attempts
  for each row execute function public.award_points_on_cbt_grade();

-- Leaderboard: weekly / monthly / all-time totals per student, computed
-- live from the ledger rather than a redundant stored aggregate.
create view public.leaderboard
with (security_invoker = true)
as
  select
    p.id as student_id,
    p.organization_id,
    p.full_name,
    p.avatar_url,
    coalesce(sum(pl.points), 0) as total_points,
    coalesce(sum(pl.points) filter (where pl.created_at >= date_trunc('week', now())), 0) as weekly_points,
    coalesce(sum(pl.points) filter (where pl.created_at >= date_trunc('month', now())), 0) as monthly_points
  from public.profiles p
  left join public.points_ledger pl on pl.student_id = p.id
  where p.role = 'student' and p.status = 'approved'
  group by p.id, p.organization_id, p.full_name, p.avatar_url;

create table public.achievements (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  icon text,
  awarded_at timestamptz not null default now(),
  awarded_by uuid references public.profiles(id)
);

alter table public.achievements enable row level security;

create policy "students can view their own achievements"
  on public.achievements for select
  using (student_id = auth.uid());

create policy "admins and tutors can view and award achievements"
  on public.achievements for all
  using (public.current_role() in ('tutor', 'admin'))
  with check (public.current_role() in ('tutor', 'admin') and awarded_by = auth.uid());
