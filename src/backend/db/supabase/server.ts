import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { requireServerEnv } from "@/backend/config/env";

/**
 * Service-role Supabase client for privileged server-only operations
 * (WhatsApp webhook, private analytics ingestion, background jobs).
 * NEVER import this module into Client Components.
 */
export function createServiceRoleClient(): SupabaseClient {
  const env = requireServerEnv(
    "NEXT_PUBLIC_SUPABASE_URL",
    "SUPABASE_SERVICE_ROLE_KEY"
  );

  return createClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    }
  );
}
