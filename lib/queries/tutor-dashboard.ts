import { createClient } from "@/lib/supabase/server";

export async function getTutorDashboardData(tutorId: string, organizationId: string) {
  const supabase = await createClient();
  const now = new Date().toISOString();

  const [
    resourcesCount,
    upcomingSessions,
    cbtsCount,
    pendingAssignments,
    pendingCbes,
    studentsCount,
  ] = await Promise.all([
    supabase.from("resources").select("id", { count: "exact", head: true }).eq("uploader_id", tutorId),
    supabase
      .from("tutorial_sessions")
      .select("id,title,starts_at,location")
      .eq("tutor_id", tutorId)
      .eq("status", "scheduled")
      .gte("starts_at", now)
      .order("starts_at", { ascending: true })
      .limit(5),
    supabase.from("cbts").select("id", { count: "exact", head: true }).eq("tutor_id", tutorId),
    supabase
      .from("assignment_submissions")
      .select("id, note, submitted_at, assignments!inner(title, tutor_id)")
      .eq("assignments.tutor_id", tutorId)
      .is("score", null)
      .order("submitted_at", { ascending: false })
      .limit(5),
    supabase
      .from("cbe_submissions")
      .select("id, submitted_at, cbes!inner(title, tutor_id)")
      .eq("cbes.tutor_id", tutorId)
      .is("score", null)
      .not("submitted_at", "is", null)
      .order("submitted_at", { ascending: false })
      .limit(5),
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", organizationId)
      .eq("role", "student")
      .eq("status", "approved"),
  ]);

  return {
    resourcesCount: resourcesCount.count ?? 0,
    upcomingSessions: upcomingSessions.data ?? [],
    cbtsCount: cbtsCount.count ?? 0,
    pendingAssignments: pendingAssignments.data ?? [],
    pendingCbes: pendingCbes.data ?? [],
    studentsCount: studentsCount.count ?? 0,
  };
}
