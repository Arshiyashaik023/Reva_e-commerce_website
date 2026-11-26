import "server-only";
import React from "react";
import { requireAdmin } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import CustomersTableClient from "@/components/admin/customers/CustomersTableClient";
import type { CustomerListItem } from "@/types/adminInquiries";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  await requireAdmin();

  const supabase = await createAdminServerClient();

  // 1. Fetch all customer_info records
  const { data: customerRows, error: cErr } = await supabase
    .from("customer_info")
    .select('id, created_at, name, e_mail, phone_no, country, "Address", city, state, postal_code')
    .order("created_at", { ascending: false });

  if (cErr) {
    console.error("customer_info initial query error:", cErr);
  }

  // 2. Fetch all orders
  const { data: orderRows, error: oErr } = await supabase
    .from("orders")
    .select("id, order_number, customer_info_id, customer_email, order_status, payment_status, total_amount, currency_code, created_at")
    .order("created_at", { ascending: false });

  if (oErr) {
    console.error("orders initial query error:", oErr);
  }

  const customers = customerRows || [];
  const orders = orderRows || [];

  // 3. Deduplicate by normalized email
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
      if (!entry.primary.name && c.name) {
        entry.primary = c;
      }
    }
  }

  const customerList: CustomerListItem[] = [];
  for (const [emailKey, entry] of emailGroupMap.entries()) {
    const primary = entry.primary;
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

    customerList.push({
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

  // Sort newest activity
  customerList.sort((a, b) => {
    const timeA = a.latest_order_date ? new Date(a.latest_order_date).getTime() : new Date(a.created_at).getTime();
    const timeB = b.latest_order_date ? new Date(b.latest_order_date).getTime() : new Date(b.created_at).getTime();
    return timeB - timeA;
  });

  const limit = 10;
  const total = customerList.length;
  const totalPages = Math.ceil(total / limit);
  const initialPage = customerList.slice(0, limit);

  return (
    <CustomersTableClient
      initialCustomers={initialPage}
      initialPagination={{
        total,
        page: 1,
        limit,
        totalPages,
      }}
    />
  );
}
