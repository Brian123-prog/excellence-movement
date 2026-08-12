import Link from "next/link";
import { Trophy } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { cn } from "@/lib/utils/cn";
import type { LeaderboardRow } from "@/lib/types/dashboard";

const RANGES = [
  { key: "weekly_points", label: "This week" },
  { key: "monthly_points", label: "This month" },
  { key: "total_points", label: "All time" },
] as const;

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const profile = await getCurrentProfile();
  const { range } = await searchParams;
  const sortKey = (RANGES.find((r) => r.key === range)?.key ?? "weekly_points") as
    | "weekly_points"
    | "monthly_points"
    | "total_points";

  const supabase = await createClient();
  const { data: rows } = await supabase
    .from("leaderboard")
    .select("*")
    .eq("organization_id", profile!.organization_id)
    .order(sortKey, { ascending: false })
    .limit(50)
    .returns<LeaderboardRow[]>();

  const leaderboard = rows ?? [];
  const myRank = leaderboard.findIndex((r) => r.student_id === profile!.id) + 1;

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-2xl font-bold">Leaderboard</h1>

      <div className="border-border bg-card mt-5 inline-flex rounded-lg border p-1">
        {RANGES.map((r) => (
          <Link
            key={r.key}
            href={`/student/leaderboard?range=${r.key}`}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium",
              sortKey === r.key ? "bg-primary text-primary-foreground" : "text-muted-foreground",
            )}
          >
            {r.label}
          </Link>
        ))}
      </div>

      {myRank > 0 && (
        <div className="border-primary/30 bg-primary/5 mt-5 flex items-center justify-between rounded-xl border px-4 py-3 text-sm">
          <span className="font-medium">Your rank</span>
          <span className="text-primary font-semibold">
            #{myRank} · {leaderboard[myRank - 1]![sortKey]} pts
          </span>
        </div>
      )}

      <ol className="mt-5 flex flex-col gap-2">
        {leaderboard.length === 0 ? (
          <p className="text-muted-foreground py-12 text-center text-sm">
            No points earned yet.
          </p>
        ) : (
          leaderboard.map((r, i) => (
            <li
              key={r.student_id}
              className={cn(
                "border-border bg-card flex items-center gap-3 rounded-xl border px-4 py-3",
                r.student_id === profile!.id && "border-primary/40 bg-primary/5",
              )}
            >
              <span className="text-muted-foreground w-6 text-center text-sm font-bold">
                {i < 3 ? <Trophy size={16} className="text-warning mx-auto" /> : i + 1}
              </span>
              <span className="flex-1 truncate text-sm font-medium">{r.full_name}</span>
              <span className="text-muted-foreground text-sm">{r[sortKey]} pts</span>
            </li>
          ))
        )}
      </ol>
    </div>
  );
}
