import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let cachedKey: string | null = null;
let cachedClient: SupabaseClient | null = null;

/**
 * Service role helper for privileged operations (server-only).
 * Never import this file inside client components.
 */
export function createSupabaseAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "Supabase admin client requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
    );
  }

  const key = `${supabaseUrl}\0${serviceRoleKey}`;
  if (cachedClient && cachedKey === key) {
    return cachedClient;
  }

  cachedKey = key;
  cachedClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
  return cachedClient;
}

