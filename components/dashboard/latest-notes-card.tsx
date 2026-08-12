import { FileText, Download } from "lucide-react";
import { DashboardCard, EmptyState } from "@/components/dashboard/dashboard-card";
import type { ResourceRow } from "@/lib/types/dashboard";

export function LatestNotesCard({ resources }: { resources: ResourceRow[] }) {
  return (
    <DashboardCard title="Latest uploaded notes" viewAllHref="/student/resources">
      {resources.length === 0 ? (
        <EmptyState label="No notes uploaded yet." />
      ) : (
        <ul className="flex flex-col gap-3">
          {resources.map((r) => (
            <li key={r.id} className="flex items-center gap-3">
              <div className="bg-primary/10 text-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
                <FileText size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{r.title}</p>
                <p className="text-muted-foreground text-xs">{r.subject ?? "General"}</p>
              </div>
              <span className="text-muted-foreground flex items-center gap-1 text-xs">
                <Download size={12} /> {r.download_count}
              </span>
            </li>
          ))}
        </ul>
      )}
    </DashboardCard>
  );
}
