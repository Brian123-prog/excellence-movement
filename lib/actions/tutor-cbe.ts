"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function createCbe(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("organization_id")
    .eq("id", user.id)
    .single();
  if (!profile) redirect("/login");

  await supabase.from("cbes").insert({
    organization_id: profile.organization_id,
    tutor_id: user.id,
    title: String(formData.get("title")),
    prompt: String(formData.get("prompt")),
    submission_type: String(formData.get("submissionType") ?? "essay"),
    duration_minutes: Number(formData.get("duration") ?? 60),
    max_score: Number(formData.get("maxScore") ?? 100),
  });

  redirect("/tutor/cbe");
}

export async function gradeCbeSubmission(submissionId: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await supabase
    .from("cbe_submissions")
    .update({
      score: Number(formData.get("score")),
      feedback: String(formData.get("feedback") ?? "") || null,
      graded_by: user.id,
      graded_at: new Date().toISOString(),
    })
    .eq("id", submissionId);
}
