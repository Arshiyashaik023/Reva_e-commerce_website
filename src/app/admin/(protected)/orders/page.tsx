import "server-only";
import React from "react";
import { requireAdmin } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type { AdminOrderRecord } from "@/types/adminOrders";
import OrdersPageHeader from "@/components/admin/orders/OrdersPageHeader";
import OrdersTableClient from "@/components/admin/orders/OrdersTableClient";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  // 1. Strict server-side admin identity verification
  await requireAdmin();

  // 2. Fetch all orders using the authenticated Supabase SSR client
  const supabase = await createAdminServerClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch orders in AdminOrdersPage:", error);
  }

  const orders: AdminOrderRecord[] = (data as AdminOrderRecord[]) || [];

  return (
    <div className="space-y-6">
      <OrdersPageHeader totalCount={orders.length} />
      <OrdersTableClient initialOrders={orders} />
    </div>
  );
}
