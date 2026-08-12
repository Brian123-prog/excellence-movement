import { Mail, Phone, GraduationCap, Award, Download, CalendarCheck, Trophy } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/get-profile";
import type { AchievementRow, LeaderboardRow } from "@/lib/types/dashboard";

export default async function StudentProfilePage() {
  const profile = await getCurrentProfile();
  const supabase = await createClient();

  const [
    { data: department },
    { data: leaderboardRow },
    { count: downloads },
    { data: attendance },
    { data: achievements },
    { count: cbtCount },
    { data: cbtScores },
  ] = await Promise.all([
    profile!.department_id
      ? supabase.from("departments").select("name").eq("id", profile!.department_id).single()
      : Promise.resolve({ data: null }),
    supabase.from("leaderboard").select("*").eq("student_id", profile!.id).maybeSingle<LeaderboardRow>(),
    supabase.from("resource_downloads").select("id", { count: "exact", head: true }).eq("student_id", profile!.id),
    supabase.from("attendance_records").select("status").eq("student_id", profile!.id),
    supabase
      .from("achievements")
      .select("*")
      .eq("student_id", profile!.id)
      .order("awarded_at", { ascending: false })
      .returns<AchievementRow[]>(),
    supabase.from("cbt_attempts").select("id", { count: "exact", head: true }).eq("student_id", profile!.id).not("submitted_at", "is", null),
    supabase.from("cbt_attempts").select("score,total_points").eq("student_id", profile!.id).not("submitted_at", "is", null),
  ]);

  const attendanceRows = attendance ?? [];
  const presentCount = attendanceRows.filter((a) => a.status === "present").length;
  const attendanceRate = attendanceRows.length
    ? Math.round((presentCount / attendanceRows.length) * 100)
    : null;

  const avgCbtScore =
    cbtScores && cbtScores.length > 0
      ? Math.round(
          (cbtScores.reduce((sum, s) => sum + (s.score ?? 0) / (s.total_points || 1), 0) /
            cbtScores.length) *
            100,
        )
      : null;

  const initials = profile!.full_name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const stats = [
    { label: "Total points", value: leaderboardRow?.total_points ?? 0, icon: Trophy },
    { label: "CBTs completed", value: cbtCount ?? 0, icon: Award },
    { label: "Avg CBT score", value: avgCbtScore !== null ? `${avgCbtScore}%` : "—", icon: GraduationCap },
    { label: "Attendance rate", value: attendanceRate !== null ? `${attendanceRate}%` : "—", icon: CalendarCheck },
    { label: "Downloads", value: downloads ?? 0, icon: Download },
  ];

  return (
    <div className="mx-auto max-w-3xl">
      <div className="border-border bg-card flex flex-col items-center gap-3 rounded-xl border p-8 text-center shadow-sm sm:flex-row sm:text-left">
        <span className="em-gradient-bg flex h-20 w-20 shrink-0 items-center justify-center rounded-full text-2xl font-semibold text-white">
          {initials}
        </span>
        <div>
          <h1 className="font-display text-xl font-bold">{profile!.full_name}</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {department?.name ?? "No department"} {profile!.level ? `· ${profile!.level} Level` : ""}
          </p>
          <div className="text-muted-foreground mt-3 flex flex-wrap justify-center gap-4 text-xs sm:justify-start">
            <span className="flex items-center gap-1.5">
              <Mail size={13} /> {profile!.email}
            </span>
            {profile!.phone && (
              <span className="flex items-center gap-1.5">
                <Phone size={13} /> {profile!.phone}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label} className="border-border bg-card rounded-xl border p-4 text-center shadow-sm">
            <s.icon className="text-primary mx-auto" size={18} />
            <p className="font-display mt-2 text-lg font-bold">{s.value}</p>
            <p className="text-muted-foreground mt-0.5 text-[11px]">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-8">
        <h2 className="font-display text-sm font-semibold">Achievements & certificates</h2>
        {(achievements ?? []).length === 0 ? (
          <p className="text-muted-foreground mt-3 text-sm">
            No achievements yet — they&rsquo;re awarded by tutors and admins as you make progress.
          </p>
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {achievements!.map((a) => (
              <div key={a.id} className="border-border bg-card flex items-center gap-3 rounded-xl border p-4 shadow-sm">
                <div className="bg-warning/10 text-warning flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">
                  <Award size={18} />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{a.title}</p>
                  <p className="text-muted-foreground line-clamp-1 text-xs">{a.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
