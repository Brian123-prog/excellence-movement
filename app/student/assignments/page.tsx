import { FileEdit, CheckCircle2 } from "lucide-react";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { createClient } from "@/lib/supabase/server";
import { AssignmentSubmitForm } from "@/components/student/assignment-submit-form";
import type { Assignment } from "@/lib/types/tutor";

export default async function StudentAssignmentsPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const supabase = await createClient();
  const { data: assignments } = await supabase
    .from("assignments")
    .select("*")
    .eq("organization_id", profile.organization_id)
    .order("due_at", { ascending: true })
    .returns<Assignment[]>();

  const { data: mySubmissions } = await supabase
    .from("assignment_submissions")
    .select("assignment_id, score")
    .eq("student_id", profile.id);

  const submittedIds = new Map((mySubmissions ?? []).map((s) => [s.assignment_id, s.score]));

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-2xl font-bold">Assignments</h1>

      <div className="mt-6 flex flex-col gap-3">
        {(assignments ?? []).length === 0 ? (
          <p className="text-muted-foreground py-12 text-center text-sm">No assignments yet.</p>
        ) : (
          assignments!.map((a) => {
            const submitted = submittedIds.has(a.id);
            const score = submittedIds.get(a.id);
            return (
              <div key={a.id} className="border-border bg-card rounded-xl border p-5 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">
                    <FileEdit size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{a.title}</p>
                    <p className="text-muted-foreground mt-1 line-clamp-2 text-xs">{a.instructions}</p>
                    <p className="text-muted-foreground/80 mt-2 text-xs">
                      Due {new Date(a.due_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                    </p>
                  </div>
                </div>

                <div className="mt-3">
                  {submitted ? (
                    <p className="text-success flex items-center gap-1.5 text-xs font-medium">
                      <CheckCircle2 size={13} />
                      Submitted {score !== null && score !== undefined ? `· Graded ${score}/${a.max_score}` : "· Awaiting grade"}
                    </p>
                  ) : (
                    <AssignmentSubmitForm assignmentId={a.id} />
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
