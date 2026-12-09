import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | undefined;

/**
 * Service-role Supabase client. Server-only: it bypasses RLS, and every
 * caller must check the session before touching data.
 */
export function db(): SupabaseClient {
  if (!client) {
    const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
    // New Supabase projects call it the secret key (sb_secret_...); older ones the service_role key.
    const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url) throw new Error("SUPABASE_URL is missing. Add your project URL to .env (or Vercel env vars).");
    if (!key) {
      throw new Error(
        "SUPABASE_SECRET_KEY is empty. Copy the secret key (sb_secret_...) from Supabase > Project Settings > API Keys into .env, then restart the dev server.",
      );
    }
    client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  }
  return client;
}
