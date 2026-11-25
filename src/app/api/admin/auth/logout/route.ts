import { NextResponse } from "next/server";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";

export const dynamic = "force-dynamic";

/**
 * Handles server-side logout for admin sessions.
 * Signs out from Supabase Auth and clears session cookies.
 */
export async function POST() {
  try {
    const supabase = await createAdminServerClient();
    await supabase.auth.signOut();

    return NextResponse.json(
      { success: true, message: "Logged out successfully." },
      { status: 200 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error during logout.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
