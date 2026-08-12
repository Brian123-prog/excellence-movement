import Link from "next/link";
import { Plus, CalendarClock, X } from "lucide-react";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { createClient } from "@/lib/supabase/server";
import { cancelSession } from "@/lib/actions/tutor-timetable";
import { Button } from "@/components/ui/button";
import type { TutorialSession } from "@/lib/types/dashboard";

export default async function TutorTimetablePage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const supabase = await createClient();
  const { data: sessions } = await supabase
    .from("tutorial_sessions")
    .select("*")
    .eq("tutor_id", profile.id)
    .neq("status", "cancelled")
    .order("starts_at", { ascending: true })
    .returns<TutorialSession[]>();

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold">Your timetable</h1>
        <Button asChild size="sm">
          <Link href="/tutor/timetable/new">
            <Plus size={14} /> Schedule
          </Link>
        </Button>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {(sessions ?? []).length === 0 ? (
          <p className="text-muted-foreground py-12 text-center text-sm">No sessions scheduled.</p>
        ) : (
          sessions!.map((s) => (
            <div key={s.id} className="border-border bg-card flex items-center gap-3 rounded-xl border p-4 shadow-sm">
              <CalendarClock className="text-primary shrink-0" size={18} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{s.title}</p>
                <p className="text-muted-foreground mt-0.5 text-xs">
                  {new Date(s.starts_at).toLocaleString(undefined, {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                  {s.location ? ` · ${s.location}` : ""}
                </p>
              </div>
              <form action={cancelSession.bind(null, s.id)}>
                <button type="submit" className="text-destructive hover:bg-destructive/10 rounded-lg p-2">
                  <X size={16} />
                </button>
              </form>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
