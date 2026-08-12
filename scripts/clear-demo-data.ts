/**
 * Removes all demo data created by scripts/seed-demo-data.ts.
 *
 * Deletes every @excellencemovement.demo auth user. Deleting the
 * auth.users row cascades (via foreign keys with `on delete cascade`) to
 * their profile, and from there to everything that references that
 * profile — resources, announcements, assignments/submissions, CBTs,
 * community posts/comments/likes, etc.
 *
 * Usage:
 *   npx tsx scripts/clear-demo-data.ts
 */
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}

const admin = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  const { data, error } = await admin.auth.admin.listUsers();
  if (error) {
    console.error(error.message);
    process.exit(1);
  }

  const demoUsers = data.users.filter((u) => u.email?.endsWith("@excellencemovement.demo"));
  if (demoUsers.length === 0) {
    console.log("No demo accounts found — nothing to clean up.");
    return;
  }

  console.log(`Removing ${demoUsers.length} demo accounts...`);
  for (const user of demoUsers) {
    const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
    if (deleteError) {
      console.error(`  FAILED: ${user.email} — ${deleteError.message}`);
    } else {
      console.log(`  removed: ${user.email}`);
    }
  }

  console.log(
    "\nDone. Demo courses (MTH101, PHY101, ENG101, ACC101) were left in place since real " +
      "tutors/students may already reference them — delete manually from the dashboard if you " +
      "don't want them.",
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
