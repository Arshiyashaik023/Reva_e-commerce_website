import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Server-only Supabase client using SUPABASE_SECRET_KEY.
 *
 * Used exclusively for server-side trusted operations (such as exchange-rate updates).
 * Bypasses RLS securely without exposing service credentials to the browser.
 */
export function getSupabaseServerClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL environment variable.");
  }

  if (!secretKey) {
    throw new Error("Missing SUPABASE_SECRET_KEY environment variable on server.");
  }

  return createClient(supabaseUrl, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

