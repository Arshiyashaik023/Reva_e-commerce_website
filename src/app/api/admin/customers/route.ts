import { NextRequest, NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type { CustomerListItem } from "@/types/adminInquiries";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/customers
 * Returns deduplicated, paginated customer directory records with aggregated order metrics.
 */
export async function GET(req: NextRequest): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim().toLowerCase() || "";
    const sort = searchParams.get("sort")?.trim().toLowerCase() || "newest";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "10", 10)));

    const supabase = await createAdminServerClient();

    // 1. Fetch all customer_info records
    const { data: customerRows, error: cErr } = await supabase
      .from("customer_info")
      .select('id, created_at, name, e_mail, phone_no, country, "Address", city, state, postal_code')
      .order("created_at", { ascending: false });

    if (cErr) {
      console.error("customer_info fetch error:", cErr);
      return NextResponse.json({ error: "Failed to fetch customer directory." }, { status: 500 });
    }

    // 2. Fetch all orders for order metrics aggregation
    const { data: orderRows, error: oErr } = await supabase
      .from("orders")
      .select("id, order_number, customer_info_id, customer_email, order_status, payment_status, total_amount, currency_code, created_at")
      .order("created_at", { ascending: false });

    if (oErr) {
      console.error("orders fetch error:", oErr);
      return NextResponse.json({ error: "Failed to fetch customer order metrics." }, { status: 500 });
    }

    const customers = customerRows || [];
    const orders = orderRows || [];

    // 3. Deduplicate customers by normalized email (e_mail.toLowerCase())
    const emailGroupMap = new Map<
      string,
      {
        primary: (typeof customers)[0];
        allRecords: typeof customers;
        customerInfoIds: Set<number>;
      }
    >();

    for (const c of customers) {
      const emailKey = c.e_mail ? c.e_mail.trim().toLowerCase() : `id_${c.id}`;
      if (!emailGroupMap.has(emailKey)) {
        emailGroupMap.set(emailKey, {
          primary: c,
          allRecords: [c],
          customerInfoIds: new Set([c.id]),
        });
      } else {
        const entry = emailGroupMap.get(emailKey)!;
        entry.allRecords.push(c);
        entry.customerInfoIds.add(c.id);
        // If this record has more complete contact info, use it as primary
        if (!entry.primary.name && c.name) {
          entry.primary = c;
        }
      }
    }

    // 4. Build aggregated list
    let aggregatedList: CustomerListItem[] = [];

    for (const [emailKey, entry] of emailGroupMap.entries()) {
      const primary = entry.primary;

      // Find matching orders
      const matchedOrders = orders.filter((o) => {
        if (o.customer_info_id && entry.customerInfoIds.has(o.customer_info_id)) return true;
        if (o.customer_email && o.customer_email.trim().toLowerCase() === emailKey) return true;
        return false;
      });

      const totalOrders = matchedOrders.length;
      const totalSpend = matchedOrders.reduce(
        (sum, o) => sum + (parseFloat(String(o.total_amount)) || 0),
        0
      );
      const latestOrderDate = matchedOrders.length > 0 ? matchedOrders[0].created_at : null;

      aggregatedList.push({
        id: primary.id,
        name: primary.name || "Customer",
        email: primary.e_mail || "No email",
        phone: primary.phone_no || null,
        country: primary.country || null,
        address: (primary as any).Address || null,
        city: primary.city || null,
        state: primary.state || null,
        postal_code: primary.postal_code || null,
        created_at: primary.created_at,
        total_orders: totalOrders,
        total_spend: Math.round(totalSpend * 100) / 100,
        latest_order_date: latestOrderDate,
      });
    }

    // 5. Apply Search filter
    if (search) {
      aggregatedList = aggregatedList.filter((c) => {
        const nameMatch = c.name.toLowerCase().includes(search);
        const emailMatch = c.email.toLowerCase().includes(search);
        const phoneMatch = c.phone ? c.phone.toLowerCase().includes(search) : false;
        return nameMatch || emailMatch || phoneMatch;
      });
    }

    // 6. Apply Sorting
    switch (sort) {
      case "oldest":
        aggregatedList.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        break;
      case "orders_desc":
        aggregatedList.sort((a, b) => b.total_orders - a.total_orders || b.id - a.id);
        break;
      case "spend_desc":
        aggregatedList.sort((a, b) => b.total_spend - a.total_spend || b.id - a.id);
        break;
      case "newest":
      default:
        aggregatedList.sort((a, b) => {
          const timeA = a.latest_order_date ? new Date(a.latest_order_date).getTime() : new Date(a.created_at).getTime();
          const timeB = b.latest_order_date ? new Date(b.latest_order_date).getTime() : new Date(b.created_at).getTime();
          return timeB - timeA;
        });
        break;
    }

    // 7. Paginate
    const total = aggregatedList.length;
    const totalPages = Math.ceil(total / limit);
    const offset = (page - 1) * limit;
    const paginatedItems = aggregatedList.slice(offset, offset + limit);

    return NextResponse.json({
      customers: paginatedItems,
      pagination: {
        total,
        page,
        limit,
        totalPages,
      },
    });
  } catch (err) {
    console.error("GET /api/admin/customers exception:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
