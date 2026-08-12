import { createClient } from "@/lib/supabase/server";
import type {
  TutorialSession,
  Announcement,
  ResourceRow,
  CbtRow,
  DailyQuizRow,
  LeaderboardRow,
} from "@/lib/types/dashboard";
import type { ActivityItem } from "@/components/dashboard/recent-activity-card";

export async function getStudentDashboardData(studentId: string, organizationId: string) {
  const supabase = await createClient();
  const now = new Date().toISOString();
  const today = new Date().toISOString().slice(0, 10);

  const [
    sessionsRes,
    announcementsRes,
    resourcesRes,
    cbtsRes,
    dailyQuizRes,
    leaderboardRes,
    downloadsRes,
    cbtAttemptsRes,
    quizAttemptsRes,
    attendanceRes,
  ] = await Promise.all([
    supabase
      .from("tutorial_sessions")
      .select("*")
      .eq("organization_id", organizationId)
      .eq("status", "scheduled")
      .gte("starts_at", now)
      .order("starts_at", { ascending: true })
      .limit(5)
      .returns<TutorialSession[]>(),
    supabase
      .from("announcements")
      .select("*")
      .eq("organization_id", organizationId)
      .order("created_at", { ascending: false })
      .limit(5)
      .returns<Announcement[]>(),
    supabase
      .from("resources")
      .select("*")
      .eq("organization_id", organizationId)
      .order("created_at", { ascending: false })
      .limit(5)
      .returns<ResourceRow[]>(),
    supabase
      .from("cbts")
      .select("*")
      .eq("organization_id", organizationId)
      .or(`available_until.is.null,available_until.gte.${now}`)
      .order("available_from", { ascending: true })
      .limit(5)
      .returns<CbtRow[]>(),
    supabase
      .from("daily_quizzes")
      .select("*")
      .eq("organization_id", organizationId)
      .eq("quiz_date", today)
      .maybeSingle<DailyQuizRow>(),
    supabase
      .from("leaderboard")
      .select("*")
      .eq("organization_id", organizationId)
      .order("weekly_points", { ascending: false })
      .returns<LeaderboardRow[]>(),
    supabase
      .from("resource_downloads")
      .select("id, created_at, resources(title)")
      .eq("student_id", studentId)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("cbt_attempts")
      .select("id, submitted_at, score, cbts(title)")
      .eq("student_id", studentId)
      .not("submitted_at", "is", null)
      .order("submitted_at", { ascending: false })
      .limit(5),
    supabase
      .from("daily_quiz_attempts")
      .select("id, submitted_at, score, daily_quizzes(title)")
      .eq("student_id", studentId)
      .order("submitted_at", { ascending: false })
      .limit(5),
    supabase
      .from("attendance_records")
      .select("id, created_at, status, tutorial_sessions(title)")
      .eq("student_id", studentId)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  let quizAttempted = false;
  let quizScore: number | null = null;
  if (dailyQuizRes.data) {
    const { data: attempt } = await supabase
      .from("daily_quiz_attempts")
      .select("score")
      .eq("quiz_id", dailyQuizRes.data.id)
      .eq("student_id", studentId)
      .maybeSingle();
    quizAttempted = !!attempt;
    quizScore = attempt?.score ?? null;
  }

  const activity: ActivityItem[] = [
    ...(downloadsRes.data ?? []).map((d) => ({
      id: `d-${d.id}`,
      type: "download" as const,
      label: `Downloaded "${(d as unknown as { resources: { title: string } | null }).resources?.title ?? "a resource"}"`,
      createdAt: d.created_at,
    })),
    ...(cbtAttemptsRes.data ?? []).map((c) => ({
      id: `c-${c.id}`,
      type: "cbt" as const,
      label: `Completed "${(c as unknown as { cbts: { title: string } | null }).cbts?.title ?? "a CBT"}" — ${c.score} pts`,
      createdAt: c.submitted_at as string,
    })),
    ...(quizAttemptsRes.data ?? []).map((q) => ({
      id: `q-${q.id}`,
      type: "quiz" as const,
      label: `Took "${(q as unknown as { daily_quizzes: { title: string } | null }).daily_quizzes?.title ?? "a quiz"}" — ${q.score} pts`,
      createdAt: q.submitted_at,
    })),
    ...(attendanceRes.data ?? []).map((a) => ({
      id: `at-${a.id}`,
      type: "attendance" as const,
      label: `Marked ${a.status} — "${(a as unknown as { tutorial_sessions: { title: string } | null }).tutorial_sessions?.title ?? "a session"}"`,
      createdAt: a.created_at,
    })),
  ]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6);

  return {
    sessions: sessionsRes.data ?? [],
    announcements: announcementsRes.data ?? [],
    resources: resourcesRes.data ?? [],
    cbts: cbtsRes.data ?? [],
    dailyQuiz: dailyQuizRes.data ?? null,
    quizAttempted,
    quizScore,
    leaderboard: leaderboardRes.data ?? [],
    activity,
  };
}
