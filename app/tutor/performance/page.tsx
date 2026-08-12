import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { createClient } from "@/lib/supabase/server";
import type { LeaderboardRow } from "@/lib/types/dashboard";

export default async function StudentPerformancePage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const supabase = await createClient();
  const { data: leaderboard } = await supabase
    .from("leaderboard")
    .select("*")
    .eq("organization_id", profile.organization_id)
    .order("total_points", { ascending: false })
    .returns<LeaderboardRow[]>();

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-2xl font-bold">Student performance</h1>
      <p className="text-muted-foreground mt-1 text-sm">
        Points earned across daily quizzes, CBTs, CBEs, and graded assignments.
      </p>

      <div className="border-border bg-card mt-6 overflow-hidden rounded-xl border shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-muted-foreground text-xs">
            <tr>
              <th className="px-4 py-3 text-left font-medium">Student</th>
              <th className="px-4 py-3 text-right font-medium">This week</th>
              <th className="px-4 py-3 text-right font-medium">This month</th>
              <th className="px-4 py-3 text-right font-medium">All time</th>
            </tr>
          </thead>
          <tbody>
            {(leaderboard ?? []).length === 0 ? (
              <tr>
                <td colSpan={4} className="text-muted-foreground px-4 py-10 text-center">
                  No student activity yet.
                </td>
              </tr>
            ) : (
              leaderboard!.map((s) => (
                <tr key={s.student_id} className="border-border border-t">
                  <td className="px-4 py-3 font-medium">{s.full_name}</td>
                  <td className="px-4 py-3 text-right">{s.weekly_points}</td>
                  <td className="px-4 py-3 text-right">{s.monthly_points}</td>
                  <td className="px-4 py-3 text-right">{s.total_points}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
