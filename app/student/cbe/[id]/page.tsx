import { redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { createClient } from "@/lib/supabase/server";
import { CbeSubmitForm } from "@/components/student/cbe-submit-form";

export default async function StudentCbeTakePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const supabase = await createClient();
  const { data: cbe } = await supabase.from("cbes").select("*").eq("id", id).single();
  if (!cbe) redirect("/student/cbe");

  const { data: submission } = await supabase
    .from("cbe_submissions")
    .select("*")
    .eq("cbe_id", id)
    .eq("student_id", profile.id)
    .maybeSingle();

  if (submission?.submitted_at) {
    return (
      <div className="mx-auto max-w-xl px-6 py-16 text-center">
        <CheckCircle2 className="text-success mx-auto" size={36} />
        <h1 className="font-display mt-4 text-2xl font-bold">{cbe.title} — submitted</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          {submission.score !== null
            ? `Graded: ${submission.score}/${cbe.max_score}`
            : "Awaiting grading from your tutor."}
        </p>
        {submission.feedback && (
          <p className="border-border bg-card mt-4 rounded-xl border p-4 text-left text-sm">
            {submission.feedback}
          </p>
        )}
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-xl px-6 py-16">
      <h1 className="font-display text-2xl font-bold">{cbe.title}</h1>
      <p className="text-muted-foreground mt-1 text-sm">{cbe.duration_minutes} minutes</p>
      <p className="border-border bg-card mt-5 rounded-xl border p-5 text-sm whitespace-pre-wrap">
        {cbe.prompt}
      </p>
      <CbeSubmitForm cbeId={cbe.id} submissionType={cbe.submission_type} />
    </main>
  );
}
