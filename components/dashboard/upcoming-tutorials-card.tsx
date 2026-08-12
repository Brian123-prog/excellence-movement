import { CalendarClock } from "lucide-react";
import { DashboardCard, EmptyState } from "@/components/dashboard/dashboard-card";
import type { TutorialSession } from "@/lib/types/dashboard";

function formatWhen(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function UpcomingTutorialsCard({ sessions }: { sessions: TutorialSession[] }) {
  return (
    <DashboardCard title="Upcoming tutorials" viewAllHref="/student/calendar">
      {sessions.length === 0 ? (
        <EmptyState label="No tutorials scheduled yet." />
      ) : (
        <ul className="flex flex-col gap-3">
          {sessions.map((s) => (
            <li key={s.id} className="flex items-start gap-3">
              <div className="bg-primary/10 text-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
                <CalendarClock size={16} />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{s.title}</p>
                <p className="text-muted-foreground text-xs">
                  {formatWhen(s.starts_at)}
                  {s.location ? ` · ${s.location}` : ""}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </DashboardCard>
  );
}
