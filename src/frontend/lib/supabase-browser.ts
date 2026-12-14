"use client";

import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser Supabase client (anon key only).
 * Used strictly for authenticated dashboard sign-in/MFA and Realtime subscriptions.
 * Public tables have zero anon privileges via RLS.
 */
export function createBrowserSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Supabase public environment variables are not configured."
    );
  }

  return createBrowserClient(url, anonKey);
}
