import Link from "next/link";
import { Plus, FileEdit } from "lucide-react";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import type { Cbe } from "@/lib/types/tutor";

export default async function TutorCbePage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const supabase = await createClient();
  const { data: cbes } = await supabase
    .from("cbes")
    .select("*")
    .eq("tutor_id", profile.id)
    .order("created_at", { ascending: false })
    .returns<Cbe[]>();

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold">Your CBEs</h1>
        <Button asChild size="sm">
          <Link href="/tutor/cbe/new">
            <Plus size={14} /> Create
          </Link>
        </Button>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {(cbes ?? []).length === 0 ? (
          <p className="text-muted-foreground py-12 text-center text-sm">No CBEs created yet.</p>
        ) : (
          cbes!.map((c) => (
            <Link
              key={c.id}
              href={`/tutor/cbe/${c.id}/submissions`}
              className="border-border bg-card hover:border-primary/40 flex items-center gap-3 rounded-xl border p-4 shadow-sm"
            >
              <FileEdit className="text-accent shrink-0" size={18} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{c.title}</p>
                <p className="text-muted-foreground text-xs capitalize">{c.submission_type} · {c.duration_minutes} min</p>
              </div>
              <span className="text-muted-foreground text-xs">Grade →</span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
