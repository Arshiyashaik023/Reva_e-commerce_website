import { NextRequest, NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type { CustomerDetail, AdminCustomerOrderSummary } from "@/types/adminInquiries";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/admin/customers/[id]
 * Retrieves customer detail, historical address snapshots, and order history.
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
  const customerId = parseInt(id, 10);
  if (isNaN(customerId) || customerId <= 0) {
    return NextResponse.json({ error: "Invalid customer ID." }, { status: 400 });
  }

  try {
    const supabase = await createAdminServerClient();

    // 1. Fetch primary customer_info record
    const { data: primaryCustomer, error: cErr } = await supabase
      .from("customer_info")
      .select('id, created_at, name, e_mail, phone_no, country, "Address", city, state, postal_code')
      .eq("id", customerId)
      .single();

    if (cErr || !primaryCustomer) {
      return NextResponse.json({ error: "Customer not found." }, { status: 404 });
    }

    const email = primaryCustomer.e_mail ? primaryCustomer.e_mail.trim().toLowerCase() : "";

    // 2. Fetch all customer_info records with same email
    let allRecords: any[] = [primaryCustomer];
    if (email) {
      const { data: siblingRecords } = await supabase
        .from("customer_info")
        .select('id, created_at, name, e_mail, phone_no, country, "Address", city, state, postal_code')
        .ilike("e_mail", email)
        .order("created_at", { ascending: false });

      if (siblingRecords && siblingRecords.length > 0) {
        allRecords = siblingRecords;
      }
    }

    const customerInfoIds = allRecords.map((r) => r.id);

    // 3. Fetch all associated orders
    let orderQuery = supabase
      .from("orders")
      .select("id, order_number, customer_info_id, customer_email, order_status, payment_status, total_amount, currency_code, created_at")
      .order("created_at", { ascending: false });

    if (email && customerInfoIds.length > 0) {
      orderQuery = orderQuery.or(
        `customer_info_id.in.(${customerInfoIds.join(",")}),customer_email.ilike.${email}`
      );
    } else if (customerInfoIds.length > 0) {
      orderQuery = orderQuery.in("customer_info_id", customerInfoIds);
    }

    const { data: orders, error: oErr } = await orderQuery;

    if (oErr) {
      console.error("Customer orders fetch error:", oErr);
    }

    const matchedOrders: AdminCustomerOrderSummary[] = (orders || []).map((o) => ({
      id: o.id,
      order_number: o.order_number,
      created_at: o.created_at,
      order_status: o.order_status,
      payment_status: o.payment_status,
      total_amount: parseFloat(String(o.total_amount)) || 0,
      currency_code: o.currency_code || "TRY",
    }));

    const totalOrders = matchedOrders.length;
    const totalSpend = matchedOrders.reduce((sum, o) => sum + o.total_amount, 0);
    const latestOrderDate = matchedOrders.length > 0 ? matchedOrders[0].created_at : null;

    // Distinct address snapshots
    const addressProfiles = allRecords.map((r) => ({
      id: r.id,
      created_at: r.created_at,
      address: r.Address || null,
      city: r.city || null,
      state: r.state || null,
      postal_code: r.postal_code || null,
      country: r.country || null,
      phone_no: r.phone_no || null,
    }));

    const customerDetail: CustomerDetail = {
      id: primaryCustomer.id,
      name: primaryCustomer.name || "Customer",
      email: primaryCustomer.e_mail || "No email",
      phone: primaryCustomer.phone_no || null,
      country: primaryCustomer.country || null,
      address: (primaryCustomer as any).Address || null,
      city: primaryCustomer.city || null,
      state: primaryCustomer.state || null,
      postal_code: primaryCustomer.postal_code || null,
      created_at: primaryCustomer.created_at,
      total_orders: totalOrders,
      total_spend: Math.round(totalSpend * 100) / 100,
      latest_order_date: latestOrderDate,
      orders: matchedOrders,
      all_addresses: addressProfiles,
    };

    return NextResponse.json({ customer: customerDetail });
  } catch (err) {
    console.error("GET customer/[id] exception:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
