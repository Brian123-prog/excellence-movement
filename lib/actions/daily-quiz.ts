"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function submitDailyQuiz(quizId: string, formData: FormData) {
  const supabase = await createClient();

  const answers: { question_id: string; answer: string }[] = [];
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("question-")) {
      answers.push({ question_id: key.replace("question-", ""), answer: String(value) });
    }
  }

  const { data: score, error } = await supabase.rpc("submit_daily_quiz_attempt", {
    p_quiz_id: quizId,
    p_answers: answers,
  });

  if (error) {
    redirect(`/student/quiz/${quizId}?error=${encodeURIComponent(error.message)}`);
  }

  redirect(`/student?quizScore=${score}`);
}
