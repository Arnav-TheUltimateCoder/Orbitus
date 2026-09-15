import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

/**
 * Server-side Supabase instance using service_role key.
 * BYPASSES RLS — use only in API routes and server components.
 * Never import this in client-side code.
 */
export function getServiceSupabase() {
  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error(
      "[Orbitus] Missing SUPABASE_SERVICE_ROLE_KEY. Cannot create server client."
    );
  }
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
