import { Trophy } from "lucide-react";
import { DashboardCard, EmptyState } from "@/components/dashboard/dashboard-card";
import { cn } from "@/lib/utils/cn";
import type { LeaderboardRow } from "@/lib/types/dashboard";

const RANK_COLORS = ["text-warning", "text-muted-foreground", "text-accent"];

export function LeaderboardPreviewCard({
  rows,
  currentStudentId,
}: {
  rows: LeaderboardRow[];
  currentStudentId: string;
}) {
  const top5 = rows.slice(0, 5);
  const myRank = rows.findIndex((r) => r.student_id === currentStudentId) + 1;

  return (
    <DashboardCard title="Leaderboard" viewAllHref="/student/leaderboard">
      {top5.length === 0 ? (
        <EmptyState label="No points earned yet — take a quiz to get on the board." />
      ) : (
        <>
          <ol className="flex flex-col gap-2.5">
            {top5.map((r, i) => (
              <li key={r.student_id} className="flex items-center gap-3">
                <span
                  className={cn(
                    "flex h-6 w-6 items-center justify-center text-xs font-bold",
                    RANK_COLORS[i] ?? "text-muted-foreground",
                  )}
                >
                  {i < 3 ? <Trophy size={14} /> : i + 1}
                </span>
                <span
                  className={cn(
                    "truncate text-sm",
                    r.student_id === currentStudentId ? "text-primary font-semibold" : "font-medium",
                  )}
                >
                  {r.full_name}
                </span>
                <span className="text-muted-foreground ml-auto text-xs">
                  {r.weekly_points} pts
                </span>
              </li>
            ))}
          </ol>
          {myRank > 5 && (
            <p className="text-muted-foreground mt-3 text-center text-xs">
              You&apos;re ranked #{myRank}
            </p>
          )}
        </>
      )}
    </DashboardCard>
  );
}
