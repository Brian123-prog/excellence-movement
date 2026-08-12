import { createClient } from "@/lib/supabase/server";
import type { PendingProfileRow } from "@/lib/types/admin";

export async function getPendingCount(organizationId: string): Promise<number> {
  const supabase = await createClient();
  const { count } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("organization_id", organizationId)
    .eq("status", "pending");
  return count ?? 0;
}

export async function getAdminDashboardData(organizationId: string) {
  const supabase = await createClient();

  const [
    pendingCount,
    studentsCount,
    tutorsCount,
    resourcesCount,
    announcementsCount,
    pendingPreview,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", organizationId)
      .eq("status", "pending"),
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", organizationId)
      .eq("role", "student")
      .eq("status", "approved"),
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", organizationId)
      .eq("role", "tutor")
      .eq("status", "approved"),
    supabase.from("resources").select("id", { count: "exact", head: true }),
    supabase.from("announcements").select("id", { count: "exact", head: true }),
    supabase
      .from("profiles")
      .select("id, full_name, email, phone, role, status, level, department_id, created_at")
      .eq("organization_id", organizationId)
      .eq("status", "pending")
      .order("created_at", { ascending: true })
      .limit(5)
      .returns<PendingProfileRow[]>(),
  ]);

  return {
    pendingCount: pendingCount.count ?? 0,
    studentsCount: studentsCount.count ?? 0,
    tutorsCount: tutorsCount.count ?? 0,
    resourcesCount: resourcesCount.count ?? 0,
    announcementsCount: announcementsCount.count ?? 0,
    pendingPreview: pendingPreview.data ?? [],
  };
}
