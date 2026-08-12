-- p_answers shape: [{ "question_id": "...", "answer": "..." }, ...]
-- Runs as SECURITY DEFINER so it can read daily_quiz_questions.correct_answer
-- (which students can't select directly) without ever returning it.
create or replace function public.submit_daily_quiz_attempt(p_quiz_id uuid, p_answers jsonb)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_score int := 0;
  v_student uuid := auth.uid();
begin
  if v_student is null then
    raise exception 'not signed in';
  end if;

  if exists (select 1 from public.daily_quiz_attempts where quiz_id = p_quiz_id and student_id = v_student) then
    raise exception 'quiz already submitted';
  end if;

  select coalesce(sum(q.points), 0)
  into v_score
  from public.daily_quiz_questions q
  join jsonb_to_recordset(p_answers) as ans(question_id uuid, answer text)
    on ans.question_id = q.id
  where q.quiz_id = p_quiz_id
    and (
      case q.type
        when 'fill_blank' then lower(trim(ans.answer)) = lower(trim(q.correct_answer))
        else ans.answer = q.correct_answer
      end
    );

  insert into public.daily_quiz_attempts (quiz_id, student_id, score)
  values (p_quiz_id, v_student, v_score);

  return v_score;
end;
$$;

grant execute on function public.submit_daily_quiz_attempt(uuid, jsonb) to authenticated;
