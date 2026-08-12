"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function submitCbtAttempt(cbtId: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: attempt, error: attemptError } = await supabase
    .from("cbt_attempts")
    .upsert({ cbt_id: cbtId, student_id: user.id }, { onConflict: "cbt_id,student_id", ignoreDuplicates: true })
    .select("id")
    .single();

  let attemptId = attempt?.id;
  if (!attemptId) {
    const { data: existing } = await supabase
      .from("cbt_attempts")
      .select("id, submitted_at")
      .eq("cbt_id", cbtId)
      .eq("student_id", user.id)
      .single();
    if (existing?.submitted_at) redirect(`/student/cbt/${cbtId}`);
    attemptId = existing?.id;
  }

  if (attemptError && !attemptId) {
    redirect(`/student/cbt/${cbtId}?error=${encodeURIComponent(attemptError.message)}`);
  }

  const answers: { attempt_id: string; question_id: string; answer: string }[] = [];
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("question-")) {
      answers.push({
        attempt_id: attemptId!,
        question_id: key.replace("question-", ""),
        answer: String(value),
      });
    }
  }

  await supabase.from("cbt_answers").upsert(answers, { onConflict: "attempt_id,question_id" });
  await supabase.rpc("grade_cbt_attempt", { p_attempt_id: attemptId });

  redirect(`/student/cbt/${cbtId}`);
}
