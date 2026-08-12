import { CalendarClock, ClipboardCheck, CalendarDays } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import type { TutorialSession, CbtRow } from "@/lib/types/dashboard";

type Entry = { id: string; title: string; sublabel: string; when: string; icon: "session" | "cbt" };

export default async function CalendarPage() {
  const profile = await getCurrentProfile();
  const supabase = await createClient();
  const now = new Date().toISOString();

  const [{ data: sessions }, { data: cbts }] = await Promise.all([
    supabase
      .from("tutorial_sessions")
      .select("*")
      .eq("organization_id", profile!.organization_id)
      .eq("status", "scheduled")
      .gte("starts_at", now)
      .order("starts_at", { ascending: true })
      .returns<TutorialSession[]>(),
    supabase
      .from("cbts")
      .select("*")
      .eq("organization_id", profile!.organization_id)
      .or(`available_until.is.null,available_until.gte.${now}`)
      .order("available_from", { ascending: true })
      .returns<CbtRow[]>(),
  ]);

  const entries: Entry[] = [
    ...(sessions ?? []).map((s) => ({
      id: s.id,
      title: s.title,
      sublabel: s.location ? `Tutorial · ${s.location}` : "Tutorial",
      when: s.starts_at,
      icon: "session" as const,
    })),
    ...(cbts ?? []).map((c) => ({
      id: c.id,
      title: c.title,
      sublabel: `CBT · ${c.duration_minutes} min`,
      when: c.available_from,
      icon: "cbt" as const,
    })),
  ].sort((a, b) => new Date(a.when).getTime() - new Date(b.when).getTime());

  const grouped = entries.reduce<Record<string, Entry[]>>((acc, e) => {
    const key = new Date(e.when).toDateString();
    (acc[key] ??= []).push(e);
    return acc;
  }, {});

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-2xl font-bold">Calendar</h1>
      <p className="text-muted-foreground mt-1 text-sm">
        Tutorials and practice tests coming up, grouped by day.
      </p>

      <div className="mt-6 flex flex-col gap-6">
        {Object.keys(grouped).length === 0 ? (
          <p className="text-muted-foreground py-12 text-center text-sm">Nothing scheduled yet.</p>
        ) : (
          Object.entries(grouped).map(([date, items]) => (
            <div key={date}>
              <p className="text-muted-foreground mb-2 flex items-center gap-2 text-xs font-semibold uppercase">
                <CalendarDays size={13} /> {date}
              </p>
              <div className="flex flex-col gap-2">
                {items.map((e) => (
                  <div
                    key={e.id}
                    className="border-border bg-card flex items-center gap-3 rounded-xl border p-4 shadow-sm"
                  >
                    <div className="bg-primary/10 text-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
                      {e.icon === "session" ? <CalendarClock size={16} /> : <ClipboardCheck size={16} />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{e.title}</p>
                      <p className="text-muted-foreground text-xs">{e.sublabel}</p>
                    </div>
                    <span className="text-muted-foreground text-xs">
                      {new Date(e.when).toLocaleTimeString(undefined, {
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
