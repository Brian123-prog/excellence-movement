import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { createClient } from "@/lib/supabase/server";
import { gradeAssignmentSubmission } from "@/lib/actions/tutor-assignments";
import { Button } from "@/components/ui/button";

export default async function AssignmentSubmissionsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const supabase = await createClient();
  const { data: assignment } = await supabase
    .from("assignments")
    .select("title,max_score")
    .eq("id", id)
    .single();
  const { data: submissions } = await supabase
    .from("assignment_submissions")
    .select("*, profiles(full_name)")
    .eq("assignment_id", id)
    .order("submitted_at", { ascending: false });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-2xl font-bold">{assignment?.title ?? "Submissions"}</h1>

      <div className="mt-6 flex flex-col gap-4">
        {(submissions ?? []).length === 0 ? (
          <p className="text-muted-foreground py-12 text-center text-sm">No submissions yet.</p>
        ) : (
          submissions!.map((s) => {
            const gradeWithId = gradeAssignmentSubmission.bind(null, s.id);
            return (
              <div key={s.id} className="border-border bg-card rounded-xl border p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">{s.profiles?.full_name}</p>
                  {s.score !== null && (
                    <span className="text-success text-xs font-medium">
                      Graded: {s.score}/{assignment?.max_score}
                    </span>
                  )}
                </div>
                {s.note && <p className="text-muted-foreground mt-2 text-xs">{s.note}</p>}
                <a href={s.file_url} className="text-primary mt-2 block text-xs font-medium">
                  View submitted file
                </a>

                <form action={gradeWithId} className="mt-4 flex items-end gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-muted-foreground text-xs">Score</label>
                    <input
                      name="score"
                      type="number"
                      max={assignment?.max_score}
                      defaultValue={s.score ?? ""}
                      required
                      className="border-border bg-background w-20 rounded-lg border px-2 py-1.5 text-sm outline-none"
                    />
                  </div>
                  <div className="flex flex-1 flex-col gap-1">
                    <label className="text-muted-foreground text-xs">Feedback</label>
                    <input
                      name="feedback"
                      defaultValue={s.feedback ?? ""}
                      className="border-border bg-background w-full rounded-lg border px-2 py-1.5 text-sm outline-none"
                    />
                  </div>
                  <Button type="submit" size="sm">
                    Save
                  </Button>
                </form>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
