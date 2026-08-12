// Row shapes for admin dashboard/approvals queries (Step 6). Same pattern
// as lib/types/dashboard.ts — used with Supabase's `.returns<T>()` on
// individual queries instead of growing the generic `Database` interface;
// regenerate everything properly with `npm run db:types` once a real
// project exists.

import type { UserRole, UserStatus } from "@/lib/supabase/database.types";

export interface PendingProfileRow {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  status: UserStatus;
  level: string | null;
  department_id: string | null;
  created_at: string;
}

export interface DepartmentOption {
  id: string;
  name: string;
}

export interface AdminUserRow {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  created_at: string;
}
