"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function gradeAssignmentSubmission(submissionId: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await supabase
    .from("assignment_submissions")
    .update({
      score: Number(formData.get("score")),
      feedback: String(formData.get("feedback") ?? "") || null,
      status: "graded",
      graded_by: user.id,
      graded_at: new Date().toISOString(),
    })
    .eq("id", submissionId);
}
