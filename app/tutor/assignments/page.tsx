import Link from "next/link";
import { Plus, FileEdit } from "lucide-react";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import type { Assignment } from "@/lib/types/tutor";

export default async function TutorAssignmentsPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const supabase = await createClient();
  const { data: assignments } = await supabase
    .from("assignments")
    .select("*")
    .eq("tutor_id", profile.id)
    .order("due_at", { ascending: false })
    .returns<Assignment[]>();

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold">Your assignments</h1>
        <Button asChild size="sm">
          <Link href="/tutor/assignments/new">
            <Plus size={14} /> New
          </Link>
        </Button>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {(assignments ?? []).length === 0 ? (
          <p className="text-muted-foreground py-12 text-center text-sm">No assignments yet.</p>
        ) : (
          assignments!.map((a) => (
            <Link
              key={a.id}
              href={`/tutor/assignments/${a.id}/submissions`}
              className="border-border bg-card hover:border-primary/40 flex items-center gap-3 rounded-xl border p-4 shadow-sm"
            >
              <FileEdit className="text-accent shrink-0" size={18} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{a.title}</p>
                <p className="text-muted-foreground text-xs">
                  Due {new Date(a.due_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                </p>
              </div>
              <span className="text-muted-foreground text-xs">Grade →</span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
