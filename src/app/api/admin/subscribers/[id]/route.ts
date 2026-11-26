import { NextRequest, NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * DELETE /api/admin/subscribers/[id]
 * Removes a subscriber from newsletter_subscribers with admin authorization.
 */
export async function DELETE(
  _req: NextRequest,
  context: RouteContext
): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const { id } = await context.params;
  const subscriberId = parseInt(id, 10);
  if (isNaN(subscriberId) || subscriberId <= 0) {
    return NextResponse.json({ error: "Invalid subscriber ID." }, { status: 400 });
  }

  try {
    const supabase = await createAdminServerClient();
    const { error } = await supabase
      .from("newsletter_subscribers")
      .delete()
      .eq("id", subscriberId);

    if (error) {
      console.error("Delete subscriber error:", error);
      return NextResponse.json(
        { error: error.message || "Failed to delete subscriber." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Subscriber removed successfully.",
    });
  } catch (err) {
    console.error("DELETE subscriber/[id] exception:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
