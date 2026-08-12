/**
 * One-time bootstrap for the two admin accounts the spec requires
 * ("only two admin accounts exist, admins cannot be self-created").
 *
 * Usage:
 *   ADMIN_ONE_EMAIL=... ADMIN_ONE_PASSWORD=... ADMIN_ONE_NAME="..." \
 *   ADMIN_TWO_EMAIL=... ADMIN_TWO_PASSWORD=... ADMIN_TWO_NAME="..." \
 *   npx tsx scripts/seed-admins.ts
 *
 * Requires SUPABASE_SERVICE_ROLE_KEY + NEXT_PUBLIC_SUPABASE_URL in env.
 * Safe to re-run: skips an email that already has an account.
 *
 * Why not just insert role='admin' during signup? The DB trigger
 * (handle_new_user) hard-blocks that. Instead this creates a normal auth
 * user, then promotes the profile with the service role — which still
 * passes through the admin-seat-cap trigger, so you can never bootstrap
 * more than organizations.max_admin_seats admins this way either.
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

type AdminSeed = { email: string; password: string; fullName: string };

function seedFromEnv(prefix: "ADMIN_ONE" | "ADMIN_TWO"): AdminSeed | null {
  const email = process.env[`${prefix}_EMAIL`];
  const password = process.env[`${prefix}_PASSWORD`];
  const fullName = process.env[`${prefix}_NAME`] ?? "Administrator";
  if (!email || !password) return null;
  return { email, password, fullName };
}

async function bootstrapAdmin(seed: AdminSeed) {
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email: seed.email,
    password: seed.password,
    email_confirm: true,
    user_metadata: { full_name: seed.fullName },
  });

  if (createError) {
    if (createError.message.toLowerCase().includes("already been registered")) {
      console.log(`Skipping ${seed.email} — account already exists.`);
      return;
    }
    throw createError;
  }

  const userId = created.user.id;

  const { error: promoteError } = await admin
    .from("profiles")
    .update({ role: "admin" })
    .eq("id", userId);

  if (promoteError) throw promoteError;

  console.log(`Admin ready: ${seed.email}`);
}

async function main() {
  const seeds = [seedFromEnv("ADMIN_ONE"), seedFromEnv("ADMIN_TWO")].filter(
    (s): s is AdminSeed => s !== null,
  );

  if (seeds.length === 0) {
    console.error("Set ADMIN_ONE_EMAIL/ADMIN_ONE_PASSWORD (and optionally ADMIN_TWO_*).");
    process.exit(1);
  }

  for (const seed of seeds) {
    await bootstrapAdmin(seed);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
