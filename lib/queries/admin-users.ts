import { createClient } from "@/lib/supabase/server";
import type { AdminUserRow } from "@/lib/types/admin";
import type { UserRole, UserStatus } from "@/lib/supabase/database.types";

export async function getUsers(
  organizationId: string,
  filters: { role?: UserRole; status?: UserStatus; search?: string },
) {
  const supabase = await createClient();

  let query = supabase
    .from("profiles")
    .select("id, full_name, email, role, status, created_at")
    .eq("organization_id", organizationId)
    .neq("status", "pending") // pending applicants live on /admin/approvals
    .order("created_at", { ascending: false });

  if (filters.role) query = query.eq("role", filters.role);
  if (filters.status) query = query.eq("status", filters.status);
  if (filters.search) {
    // PostgREST's .or() filter string uses `,`, `(`, `)`, and `%` as
    // syntax — strip them from user input so a search term can't alter
    // the filter's structure rather than just narrowing it.
    const term = filters.search.replace(/[,()%]/g, "").trim();
    if (term) query = query.or(`full_name.ilike.%${term}%,email.ilike.%${term}%`);
  }

  const { data } = await query.returns<AdminUserRow[]>();
  return data ?? [];
}
