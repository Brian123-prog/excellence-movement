import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { createClient } from "@/lib/supabase/server";
import { deleteAnnouncement } from "@/lib/actions/tutor-announcements";
import { Button } from "@/components/ui/button";
import type { Announcement } from "@/lib/types/dashboard";

const CATEGORY_STYLES: Record<string, string> = {
  urgent: "bg-destructive/10 text-destructive",
  academic: "bg-primary/10 text-primary",
  event: "bg-accent/10 text-accent",
  general: "bg-muted text-muted-foreground",
};

export default async function AdminAnnouncementsPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const supabase = await createClient();
  const { data: announcements } = await supabase
    .from("announcements")
    .select("*")
    .eq("organization_id", profile.organization_id)
    .order("created_at", { ascending: false })
    .returns<Announcement[]>();

  const authorIds = Array.from(new Set((announcements ?? []).map((a) => a.author_id)));
  const { data: authors } = authorIds.length
    ? await supabase.from("profiles").select("id, full_name").in("id", authorIds)
    : { data: [] as { id: string; full_name: string }[] };
  const authorNameById = new Map((authors ?? []).map((a) => [a.id, a.full_name]));

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Announcements</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Every announcement in your organization, from all tutors and admins.
          </p>
        </div>
        <Button asChild size="sm">
          <Link href="/admin/announcements/new">
            <Plus size={14} /> New
          </Link>
        </Button>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {(announcements ?? []).length === 0 ? (
          <p className="text-muted-foreground py-12 text-center text-sm">No announcements yet.</p>
        ) : (
          announcements!.map((a) => (
            <div
              key={a.id}
              className="border-border bg-card flex items-start gap-3 rounded-xl border p-4 shadow-sm"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold">{a.title}</p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${CATEGORY_STYLES[a.category] ?? CATEGORY_STYLES.general}`}
                  >
                    {a.category}
                  </span>
                </div>
                <p className="text-muted-foreground mt-1 line-clamp-2 text-xs">{a.content}</p>
                <p className="text-muted-foreground/70 mt-2 text-[11px]">
                  {authorNameById.get(a.author_id) ?? "Unknown"} ·{" "}
                  {new Date(a.created_at).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })}
                </p>
              </div>
              <form action={deleteAnnouncement.bind(null, a.id)}>
                <button
                  type="submit"
                  className="text-destructive hover:bg-destructive/10 rounded-lg p-2"
                >
                  <Trash2 size={16} />
                </button>
              </form>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
