import { Megaphone } from "lucide-react";
import { DashboardCard, EmptyState } from "@/components/dashboard/dashboard-card";
import type { Announcement } from "@/lib/types/dashboard";

const CATEGORY_STYLES: Record<string, string> = {
  urgent: "bg-destructive/10 text-destructive",
  academic: "bg-primary/10 text-primary",
  event: "bg-accent/10 text-accent",
  general: "bg-muted text-muted-foreground",
};

export function AnnouncementsCard({ announcements }: { announcements: Announcement[] }) {
  return (
    <DashboardCard title="Latest announcements" viewAllHref="/student/announcements">
      {announcements.length === 0 ? (
        <EmptyState label="No announcements yet." />
      ) : (
        <ul className="flex flex-col gap-4">
          {announcements.map((a) => (
            <li key={a.id} className="flex items-start gap-3">
              <div className="bg-primary/10 text-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
                <Megaphone size={16} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-medium">{a.title}</p>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${CATEGORY_STYLES[a.category]}`}
                  >
                    {a.category}
                  </span>
                </div>
                <p className="text-muted-foreground mt-0.5 line-clamp-2 text-xs">{a.content}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </DashboardCard>
  );
}
