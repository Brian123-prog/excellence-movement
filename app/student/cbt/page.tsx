import Link from "next/link";
import { ClipboardCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import type { CbtRow } from "@/lib/types/dashboard";

export default async function CbtListPage() {
  const profile = await getCurrentProfile();
  const supabase = await createClient();
  const now = new Date().toISOString();

  const { data: cbts } = await supabase
    .from("cbts")
    .select("*")
    .eq("organization_id", profile!.organization_id)
    .lte("available_from", now)
    .or(`available_until.is.null,available_until.gte.${now}`)
    .order("available_from", { ascending: false })
    .returns<CbtRow[]>();

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-2xl font-bold">Practice CBT</h1>
      <p className="text-muted-foreground mt-1 text-sm">Timed practice tests from your tutors.</p>

      <div className="mt-6 flex flex-col gap-3">
        {(cbts ?? []).length === 0 ? (
          <p className="text-muted-foreground py-12 text-center text-sm">No CBTs available right now.</p>
        ) : (
          cbts!.map((c) => (
            <Link
              key={c.id}
              href={`/student/cbt/${c.id}`}
              className="border-border bg-card flex items-center gap-4 rounded-xl border p-4 shadow-sm transition-colors hover:border-primary/40"
            >
              <div className="bg-accent/10 text-accent flex h-11 w-11 shrink-0 items-center justify-center rounded-lg">
                <ClipboardCheck size={20} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{c.title}</p>
                <p className="text-muted-foreground mt-0.5 text-xs">{c.description}</p>
              </div>
              <span className="text-muted-foreground text-xs">{c.duration_minutes} min</span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
