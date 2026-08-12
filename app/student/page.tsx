import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import { getStudentDashboardData } from "@/lib/queries/student-dashboard";
import { QuickShortcuts } from "@/components/dashboard/quick-shortcuts";
import { UpcomingTutorialsCard } from "@/components/dashboard/upcoming-tutorials-card";
import { AnnouncementsCard } from "@/components/dashboard/announcements-card";
import { LatestNotesCard } from "@/components/dashboard/latest-notes-card";
import { UpcomingCBTCard } from "@/components/dashboard/upcoming-cbt-card";
import { DailyQuizCard } from "@/components/dashboard/daily-quiz-card";
import { LeaderboardPreviewCard } from "@/components/dashboard/leaderboard-preview-card";
import { RecentActivityCard } from "@/components/dashboard/recent-activity-card";
import { CalendarAgendaCard } from "@/components/dashboard/calendar-agenda-card";

export default async function StudentDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ quizScore?: string }>;
}) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const { quizScore } = await searchParams;
  const data = await getStudentDashboardData(profile.id, profile.organization_id);

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">
            Welcome back, {profile.full_name.split(" ")[0]}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Here&rsquo;s what&rsquo;s happening across your courses.
          </p>
        </div>
      </div>

      {quizScore && (
        <div className="border-success/30 bg-success/10 text-success mt-6 rounded-xl border px-4 py-3 text-sm font-medium">
          Quiz submitted — you scored {quizScore} points.
        </div>
      )}

      <div className="mt-8">
        <QuickShortcuts />
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        <UpcomingTutorialsCard sessions={data.sessions} />
        <AnnouncementsCard announcements={data.announcements} />
        <LatestNotesCard resources={data.resources} />
        <UpcomingCBTCard cbts={data.cbts} />
        <DailyQuizCard quiz={data.dailyQuiz} attempted={data.quizAttempted} score={data.quizScore} />
        <LeaderboardPreviewCard rows={data.leaderboard} currentStudentId={profile.id} />
        <CalendarAgendaCard sessions={data.sessions} cbts={data.cbts} announcements={data.announcements} />
        <RecentActivityCard items={data.activity} />
      </div>
    </div>
  );
}
