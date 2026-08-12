import { CalendarDays } from "lucide-react";
import { DashboardCard, EmptyState } from "@/components/dashboard/dashboard-card";
import type { TutorialSession, CbtRow, Announcement } from "@/lib/types/dashboard";

type AgendaEntry = { id: string; label: string; sublabel: string; when: string };

function buildAgenda(sessions: TutorialSession[], cbts: CbtRow[], announcements: Announcement[]) {
  const entries: AgendaEntry[] = [
    ...sessions.map((s) => ({ id: `s-${s.id}`, label: s.title, sublabel: "Tutorial", when: s.starts_at })),
    ...cbts.map((c) => ({ id: `c-${c.id}`, label: c.title, sublabel: "CBT opens", when: c.available_from })),
    ...announcements
      .filter((a) => a.category === "event")
      .map((a) => ({ id: `a-${a.id}`, label: a.title, sublabel: "Event", when: a.created_at })),
  ];
  return entries.sort((a, b) => new Date(a.when).getTime() - new Date(b.when).getTime()).slice(0, 6);
}

export function CalendarAgendaCard({
  sessions,
  cbts,
  announcements,
}: {
  sessions: TutorialSession[];
  cbts: CbtRow[];
  announcements: Announcement[];
}) {
  const agenda = buildAgenda(sessions, cbts, announcements);

  return (
    <DashboardCard title="This week" viewAllHref="/student/calendar">
      {agenda.length === 0 ? (
        <EmptyState label="Nothing on the calendar this week." />
      ) : (
        <ul className="flex flex-col gap-3">
          {agenda.map((entry) => (
            <li key={entry.id} className="flex items-center gap-3">
              <div className="bg-secondary/10 text-secondary flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
                <CalendarDays size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{entry.label}</p>
                <p className="text-muted-foreground text-xs">{entry.sublabel}</p>
              </div>
              <span className="text-muted-foreground shrink-0 text-xs">
                {new Date(entry.when).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </DashboardCard>
  );
}
