import { createClient } from "@/lib/supabase/server";
import type { DepartmentOption, PendingProfileRow } from "@/lib/types/admin";

export async function getPendingProfiles(organizationId: string) {
  const supabase = await createClient();

  const [{ data: pending }, { data: departments }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, email, phone, role, status, level, department_id, created_at")
      .eq("organization_id", organizationId)
      .eq("status", "pending")
      .order("created_at", { ascending: true })
      .returns<PendingProfileRow[]>(),
    supabase
      .from("departments")
      .select("id, name")
      .eq("organization_id", organizationId)
      .returns<DepartmentOption[]>(),
  ]);

  return {
    pending: pending ?? [],
    departmentsById: new Map((departments ?? []).map((d) => [d.id, d.name])),
  };
}
