import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { createClient } from "@/lib/supabase/server";
import { deleteAnnouncement } from "@/lib/actions/tutor-announcements";
import { Button } from "@/components/ui/button";
import type { Announcement } from "@/lib/types/dashboard";

export default async function TutorAnnouncementsPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const supabase = await createClient();
  const { data: announcements } = await supabase
    .from("announcements")
    .select("*")
    .eq("author_id", profile.id)
    .order("created_at", { ascending: false })
    .returns<Announcement[]>();

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold">Your announcements</h1>
        <Button asChild size="sm">
          <Link href="/tutor/announcements/new">
            <Plus size={14} /> New
          </Link>
        </Button>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {(announcements ?? []).length === 0 ? (
          <p className="text-muted-foreground py-12 text-center text-sm">
            You haven&apos;t published any announcements yet.
          </p>
        ) : (
          announcements!.map((a) => (
            <div key={a.id} className="border-border bg-card flex items-start gap-3 rounded-xl border p-4 shadow-sm">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{a.title}</p>
                <p className="text-muted-foreground mt-1 line-clamp-2 text-xs">{a.content}</p>
              </div>
              <form action={deleteAnnouncement.bind(null, a.id)}>
                <button type="submit" className="text-destructive hover:bg-destructive/10 rounded-lg p-2">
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
