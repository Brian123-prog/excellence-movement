import { ClipboardCheck } from "lucide-react";
import { DashboardCard, EmptyState } from "@/components/dashboard/dashboard-card";
import type { CbtRow } from "@/lib/types/dashboard";

export function UpcomingCBTCard({ cbts }: { cbts: CbtRow[] }) {
  return (
    <DashboardCard title="Upcoming CBT" viewAllHref="/student/cbt">
      {cbts.length === 0 ? (
        <EmptyState label="No practice tests available right now." />
      ) : (
        <ul className="flex flex-col gap-3">
          {cbts.map((c) => (
            <li key={c.id} className="flex items-center gap-3">
              <div className="bg-accent/10 text-accent flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
                <ClipboardCheck size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{c.title}</p>
                <p className="text-muted-foreground text-xs">{c.duration_minutes} min</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </DashboardCard>
  );
}
