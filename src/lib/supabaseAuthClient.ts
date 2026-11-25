import { createBrowserClient } from "@supabase/ssr";

/**
 * Creates a browser-side Supabase client for admin authentication.
 * Uses NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.
 * Sessions and tokens are stored in cookies for automatic SSR synchronization.
 */
export function createAdminBrowserClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !anonKey) {
    throw new Error("Missing Supabase public environment variables for admin auth client.");
  }

  return createBrowserClient(supabaseUrl, anonKey);
}
