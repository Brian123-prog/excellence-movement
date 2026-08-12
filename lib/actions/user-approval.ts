"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Backend half of "admins approve students/tutors, reject applications,
 * suspend/delete users." RLS (profiles update/delete policies +
 * prevent_self_privilege_escalation trigger) is what actually enforces
 * that only an admin can call these successfully — this file is a thin,
 * typed wrapper the Step 6 admin dashboard will call directly.
 */

export async function approveUser(profileId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in." };

  const { error } = await supabase
    .from("profiles")
    .update({ status: "approved", approved_by: user.id, approved_at: new Date().toISOString() })
    .eq("id", profileId);

  if (error) return { error: error.message };
  revalidatePath("/admin");
  revalidatePath("/admin/approvals");
  revalidatePath("/admin/users");
  return { error: null };
}

export async function rejectUser(profileId: string, reason: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ status: "rejected", rejected_reason: reason })
    .eq("id", profileId);

  if (error) return { error: error.message };
  revalidatePath("/admin");
  revalidatePath("/admin/approvals");
  return { error: null };
}

export async function suspendUser(profileId: string, reason: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user?.id === profileId) {
    return { error: "You cannot suspend your own account." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ status: "suspended", suspended_reason: reason })
    .eq("id", profileId);

  if (error) return { error: error.message };
  revalidatePath("/admin");
  revalidatePath("/admin/users");
  return { error: null };
}

export async function deleteUser(profileId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in." };
  if (user.id === profileId) {
    return { error: "You cannot delete your own account." };
  }

  // RLS already blocks a non-admin from mutating other profiles, but the
  // service-role client below bypasses RLS entirely, so re-verify here
  // rather than relying on that alone.
  const { data: caller } = await supabase
    .from("profiles")
    .select("role,status")
    .eq("id", user.id)
    .single();
  if (caller?.role !== "admin" || caller.status !== "approved") {
    return { error: "Only an admin can delete a user." };
  }

  // Deleting the auth.users row (rather than just the profiles row) is
  // required so the account can't sign in again and so no orphaned auth
  // user is left behind. This cascades to public.profiles automatically
  // (profiles.id references auth.users(id) on delete cascade).
  const admin = createAdminClient();
  const { error } = await admin.auth.admin.deleteUser(profileId);

  if (error) {
    // Tutor-authored content (resources, announcements, CBTs, etc.) is
    // intentionally NOT cascade-deleted, so Postgres blocks the profile
    // row from being removed — surface that as a clear, actionable
    // message instead of a raw constraint error.
    if (/foreign key|violates/i.test(error.message)) {
      return {
        error:
          "This user has created content (resources, announcements, assessments, etc.) and can't be deleted. Suspend them instead to revoke access without losing their content.",
      };
    }
    return { error: error.message };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/users");
  return { error: null };
}
