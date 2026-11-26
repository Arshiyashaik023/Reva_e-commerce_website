import { NextRequest, NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type { ContactMessage, ContactMessageStatus } from "@/types/adminInquiries";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const VALID_STATUSES: ContactMessageStatus[] = ["new", "read", "replied", "archived"];

/**
 * GET /api/admin/messages/[id]
 */
export async function GET(
  _req: NextRequest,
  context: RouteContext
): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const { id } = await context.params;
  const messageId = parseInt(id, 10);
  if (isNaN(messageId) || messageId <= 0) {
    return NextResponse.json({ error: "Invalid message ID." }, { status: 400 });
  }

  try {
    const supabase = await createAdminServerClient();
    const { data: message, error } = await supabase
      .from("contact_messages")
      .select("id, created_at, name, email, subject, message, status")
      .eq("id", messageId)
      .single();

    if (error || !message) {
      return NextResponse.json({ error: "Message not found." }, { status: 404 });
    }

    return NextResponse.json({ message: message as ContactMessage });
  } catch (err) {
    console.error("GET message/[id] exception:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}

/**
 * PATCH /api/admin/messages/[id]
 * Updates message status ("new" | "read" | "replied" | "archived").
 */
export async function PATCH(
  req: NextRequest,
  context: RouteContext
): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const { id } = await context.params;
  const messageId = parseInt(id, 10);
  if (isNaN(messageId) || messageId <= 0) {
    return NextResponse.json({ error: "Invalid message ID." }, { status: 400 });
  }

  try {
    const body = await req.json();
    const nextStatus = typeof body.status === "string" ? body.status.trim().toLowerCase() : "";

    if (!VALID_STATUSES.includes(nextStatus as ContactMessageStatus)) {
      return NextResponse.json(
        {
          error: `Invalid status '${nextStatus}'. Must be one of: ${VALID_STATUSES.join(", ")}.`,
        },
        { status: 400 }
      );
    }

    const supabase = await createAdminServerClient();
    const { data: updated, error } = await supabase
      .from("contact_messages")
      .update({ status: nextStatus })
      .eq("id", messageId)
      .select("id, created_at, name, email, subject, message, status")
      .single();

    if (error || !updated) {
      console.error("Update message status error:", error);
      return NextResponse.json(
        { error: error?.message || "Failed to update message status." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: updated as ContactMessage,
    });
  } catch (err) {
    console.error("PATCH message/[id] exception:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}

/**
 * DELETE /api/admin/messages/[id]
 * Deletes message record with strict admin verification.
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
  const messageId = parseInt(id, 10);
  if (isNaN(messageId) || messageId <= 0) {
    return NextResponse.json({ error: "Invalid message ID." }, { status: 400 });
  }

  try {
    const supabase = await createAdminServerClient();
    const { error } = await supabase
      .from("contact_messages")
      .delete()
      .eq("id", messageId);

    if (error) {
      console.error("Delete message error:", error);
      return NextResponse.json(
        { error: error.message || "Failed to delete message." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Message deleted successfully.",
    });
  } catch (err) {
    console.error("DELETE message/[id] exception:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
