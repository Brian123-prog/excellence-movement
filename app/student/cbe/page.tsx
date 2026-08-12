import Link from "next/link";
import { FileEdit } from "lucide-react";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { createClient } from "@/lib/supabase/server";
import type { Cbe } from "@/lib/types/tutor";

export default async function StudentCbePage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const supabase = await createClient();
  const now = new Date().toISOString();
  const { data: cbes } = await supabase
    .from("cbes")
    .select("*")
    .eq("organization_id", profile.organization_id)
    .lte("available_from", now)
    .or(`available_until.is.null,available_until.gte.${now}`)
    .returns<Cbe[]>();

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-2xl font-bold">CBE</h1>
      <p className="text-muted-foreground mt-1 text-sm">Computer-based exams from your tutors.</p>

      <div className="mt-6 flex flex-col gap-3">
        {(cbes ?? []).length === 0 ? (
          <p className="text-muted-foreground py-12 text-center text-sm">Nothing available right now.</p>
        ) : (
          cbes!.map((c) => (
            <Link
              key={c.id}
              href={`/student/cbe/${c.id}`}
              className="border-border bg-card hover:border-primary/40 flex items-center gap-3 rounded-xl border p-4 shadow-sm"
            >
              <FileEdit className="text-accent shrink-0" size={18} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{c.title}</p>
                <p className="text-muted-foreground text-xs">
                  {c.duration_minutes} min · <span className="capitalize">{c.submission_type}</span>
                </p>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
