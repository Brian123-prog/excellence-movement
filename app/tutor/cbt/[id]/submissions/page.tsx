import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { createClient } from "@/lib/supabase/server";

export default async function CbtSubmissionsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const supabase = await createClient();
  const { data: cbt } = await supabase.from("cbts").select("title").eq("id", id).single();
  const { data: attempts } = await supabase
    .from("cbt_attempts")
    .select("id, score, total_points, submitted_at, profiles(full_name)")
    .eq("cbt_id", id)
    .not("submitted_at", "is", null)
    .order("score", { ascending: false });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-2xl font-bold">{cbt?.title ?? "Results"}</h1>
      <p className="text-muted-foreground mt-1 text-sm">Results, best score first.</p>

      <div className="mt-6 flex flex-col gap-2">
        {(attempts ?? []).length === 0 ? (
          <p className="text-muted-foreground py-12 text-center text-sm">No submissions yet.</p>
        ) : (
          attempts!.map((a) => (
            <div key={a.id} className="border-border bg-card flex items-center justify-between rounded-xl border p-4 shadow-sm">
              <span className="text-sm font-medium">
                {((Array.isArray(a.profiles) ? a.profiles[0] : a.profiles) as { full_name: string } | null)
                  ?.full_name ?? "Student"}
              </span>
              <span className="text-muted-foreground text-sm">
                {a.score} / {a.total_points}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
