import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import type { Announcement } from "@/lib/types/dashboard";

const CATEGORY_STYLES: Record<string, string> = {
  urgent: "bg-destructive/10 text-destructive",
  academic: "bg-primary/10 text-primary",
  event: "bg-accent/10 text-accent",
  general: "bg-muted text-muted-foreground",
};

export default async function AnnouncementsPage() {
  const profile = await getCurrentProfile();
  const supabase = await createClient();
  const { data: announcements } = await supabase
    .from("announcements")
    .select("*")
    .eq("organization_id", profile!.organization_id)
    .order("created_at", { ascending: false })
    .returns<Announcement[]>();

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-2xl font-bold">Announcements</h1>
      <div className="mt-6 flex flex-col gap-4">
        {(announcements ?? []).length === 0 ? (
          <p className="text-muted-foreground py-12 text-center text-sm">No announcements yet.</p>
        ) : (
          announcements!.map((a) => (
            <div key={a.id} className="border-border bg-card rounded-xl border p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-base font-semibold">{a.title}</h2>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${CATEGORY_STYLES[a.category]}`}
                >
                  {a.category}
                </span>
              </div>
              <p className="text-muted-foreground mt-2 text-sm">{a.content}</p>
              <p className="text-muted-foreground/70 mt-3 text-xs">
                {new Date(a.created_at).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
