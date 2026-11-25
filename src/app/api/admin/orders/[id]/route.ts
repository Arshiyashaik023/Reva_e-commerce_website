import { NextRequest, NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";

export const dynamic = "force-dynamic";

const ALLOWED_ORDER_STATUSES = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;

type AllowedOrderStatus = (typeof ALLOWED_ORDER_STATUSES)[number];

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/admin/orders/[id]
 * Securely fetch full details for a single order including line items and customer information.
 * Protected server-side: requires verified admin identity via verifyAdminApi().
 */
export async function GET(
  request: NextRequest,
  context: RouteContext
): Promise<NextResponse> {
  // 1. Strict server-side admin verification
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const { id } = await context.params;
  const orderId = parseInt(id, 10);

  if (isNaN(orderId) || orderId <= 0) {
    return NextResponse.json(
      { error: "Invalid order ID specified." },
      { status: 400 }
    );
  }

  try {
    const supabase = await createAdminServerClient();

    // 2. Fetch the order record
    const { data: order, error: orderErr } = await supabase
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .single();

    if (orderErr || !order) {
      return NextResponse.json(
        { error: "Order not found." },
        { status: 404 }
      );
    }

    // 3. Fetch associated order_items (historical snapshots)
    const { data: items, error: itemsErr } = await supabase
      .from("order_items")
      .select("*")
      .eq("order_id", orderId)
      .order("id", { ascending: true });

    if (itemsErr) {
      return NextResponse.json(
        { error: "Failed to retrieve order items." },
        { status: 500 }
      );
    }

    // 4. Fetch customer_info if customer_info_id is present
    let customer = null;
    if (order.customer_info_id) {
      const { data: custData } = await supabase
        .from("customer_info")
        .select('*')
        .eq("id", order.customer_info_id)
        .single();
      customer = custData;
    }

    return NextResponse.json({
      order,
      items: items || [],
      customer,
    });
  } catch (err) {
    console.error("Error in GET /api/admin/orders/[id]:", err);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/admin/orders/[id]
 * Updates order_status and/or admin_notes for a specific order.
 *
 * Security & Integrity Guarantees:
 * - Requires verified admin authentication.
 * - Only permits valid order_status values: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'].
 * - Strict prohibition: payment_status cannot be manually modified or simulated.
 * - Updates `updated_at` automatically.
 * - Admin notes are stored securely and never exposed publicly.
 */
export async function PATCH(
  request: NextRequest,
  context: RouteContext
): Promise<NextResponse> {
  // 1. Strict server-side admin verification
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const { id } = await context.params;
  const orderId = parseInt(id, 10);

  if (isNaN(orderId) || orderId <= 0) {
    return NextResponse.json(
      { error: "Invalid order ID specified." },
      { status: 400 }
    );
  }

  // 2. Parse request body safely
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  // 3. Prohibit manual tampering with payment_status or financials
  if ("payment_status" in body) {
    return NextResponse.json(
      {
        error:
          "Payment status is strictly read-only and cannot be manually modified.",
      },
      { status: 400 }
    );
  }

  if (
    "total_amount" in body ||
    "subtotal" in body ||
    "discount_amount" in body ||
    "shipping_amount" in body ||
    "currency_code" in body ||
    "order_number" in body ||
    "id" in body
  ) {
    return NextResponse.json(
      {
        error: "Financial totals, order numbers, and IDs are immutable.",
      },
      { status: 400 }
    );
  }

  const hasStatusUpdate = "order_status" in body && body.order_status !== undefined;
  const hasNotesUpdate = "admin_notes" in body && body.admin_notes !== undefined;

  if (!hasStatusUpdate && !hasNotesUpdate) {
    return NextResponse.json(
      { error: "No valid fields provided for update." },
      { status: 400 }
    );
  }

  const updateData: {
    updated_at: string;
    order_status?: AllowedOrderStatus;
    admin_notes?: string | null;
  } = {
    updated_at: new Date().toISOString(),
  };

  // 4. Validate order_status
  if (hasStatusUpdate) {
    const statusVal = String(body.order_status).toLowerCase().trim() as AllowedOrderStatus;
    if (!ALLOWED_ORDER_STATUSES.includes(statusVal)) {
      return NextResponse.json(
        {
          error: `Invalid order status '${body.order_status}'. Allowed values: ${ALLOWED_ORDER_STATUSES.join(
            ", "
          )}`,
        },
        { status: 400 }
      );
    }
    updateData.order_status = statusVal;
  }

  // 5. Validate admin_notes
  if (hasNotesUpdate) {
    if (body.admin_notes === null || body.admin_notes === "") {
      updateData.admin_notes = null;
    } else if (typeof body.admin_notes === "string") {
      const trimmed = body.admin_notes.trim();
      if (trimmed.length > 5000) {
        return NextResponse.json(
          { error: "Admin notes cannot exceed 5,000 characters." },
          { status: 400 }
        );
      }
      updateData.admin_notes = trimmed;
    } else {
      return NextResponse.json(
        { error: "admin_notes must be a string or null." },
        { status: 400 }
      );
    }
  }

  // 6. Perform the update via authenticated Supabase server client
  try {
    const supabase = await createAdminServerClient();

    // Check if order exists first
    const { data: existing, error: findErr } = await supabase
      .from("orders")
      .select("id, order_status, admin_notes")
      .eq("id", orderId)
      .single();

    if (findErr || !existing) {
      return NextResponse.json(
        { error: "Order not found." },
        { status: 404 }
      );
    }

    const { data: updated, error: updateErr } = await supabase
      .from("orders")
      .update(updateData)
      .eq("id", orderId)
      .select()
      .single();

    if (updateErr) {
      console.error("Supabase update error:", updateErr);
      return NextResponse.json(
        { error: "Database error while updating order." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Order updated successfully.",
      order: updated,
    });
  } catch (err) {
    console.error("Error in PATCH /api/admin/orders/[id]:", err);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
