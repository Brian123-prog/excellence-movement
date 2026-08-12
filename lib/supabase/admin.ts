import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

/**
 * Uses the service role key, which bypasses Row Level Security entirely.
 * Only use this for operations that genuinely require elevated privilege
 * (currently: deleting a user's auth.users row via the GoTrue admin API,
 * which cascades to public.profiles). Never use this as a shortcut around
 * RLS for anything a normal authenticated request could do — and always
 * re-verify the caller is an admin (via the regular RLS-respecting
 * client) before calling anything on this client.
 */
export function createAdminClient() {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
}
