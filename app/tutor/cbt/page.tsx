import Link from "next/link";
import { Plus, ClipboardCheck } from "lucide-react";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import type { CbtRow } from "@/lib/types/dashboard";

export default async function TutorCbtPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const supabase = await createClient();
  const { data: cbts } = await supabase
    .from("cbts")
    .select("*")
    .eq("tutor_id", profile.id)
    .order("created_at", { ascending: false })
    .returns<CbtRow[]>();

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold">Your CBTs</h1>
        <Button asChild size="sm">
          <Link href="/tutor/cbt/new">
            <Plus size={14} /> Create
          </Link>
        </Button>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {(cbts ?? []).length === 0 ? (
          <p className="text-muted-foreground py-12 text-center text-sm">No tests created yet.</p>
        ) : (
          cbts!.map((c) => (
            <Link
              key={c.id}
              href={`/tutor/cbt/${c.id}/submissions`}
              className="border-border bg-card hover:border-primary/40 flex items-center gap-3 rounded-xl border p-4 shadow-sm"
            >
              <ClipboardCheck className="text-accent shrink-0" size={18} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{c.title}</p>
                <p className="text-muted-foreground text-xs">{c.duration_minutes} min</p>
              </div>
              <span className="text-muted-foreground text-xs">View results →</span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
