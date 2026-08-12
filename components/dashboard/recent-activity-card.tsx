import { Download, ClipboardCheck, Sparkles, CalendarCheck } from "lucide-react";
import { DashboardCard, EmptyState } from "@/components/dashboard/dashboard-card";

export type ActivityItem = {
  id: string;
  type: "download" | "cbt" | "quiz" | "attendance";
  label: string;
  createdAt: string;
};

const ICONS = {
  download: Download,
  cbt: ClipboardCheck,
  quiz: Sparkles,
  attendance: CalendarCheck,
} as const;

function timeAgo(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 60) return `${Math.max(mins, 1)}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

export function RecentActivityCard({ items }: { items: ActivityItem[] }) {
  return (
    <DashboardCard title="Recent activity">
      {items.length === 0 ? (
        <EmptyState label="No activity yet." />
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((item) => {
            const Icon = ICONS[item.type];
            return (
              <li key={item.id} className="flex items-center gap-3">
                <div className="bg-muted text-muted-foreground flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
                  <Icon size={14} />
                </div>
                <p className="min-w-0 flex-1 truncate text-sm">{item.label}</p>
                <span className="text-muted-foreground/70 shrink-0 text-xs">
                  {timeAgo(item.createdAt)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </DashboardCard>
  );
}
