import "server-only";
import React from "react";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type {
  AdminOrderRecord,
  AdminOrderItemRecord,
  AdminCustomerInfoRecord,
} from "@/types/adminOrders";
import OrderDetailClient from "@/components/admin/orders/OrderDetailClient";

export const dynamic = "force-dynamic";

interface AdminOrderDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminOrderDetailPage({
  params,
}: AdminOrderDetailPageProps) {
  // 1. Strict server-side admin authentication
  await requireAdmin();

  const { id } = await params;
  const orderId = parseInt(id, 10);

  if (isNaN(orderId) || orderId <= 0) {
    notFound();
  }

  const supabase = await createAdminServerClient();

  // 2. Fetch the order record
  const { data: orderData, error: orderErr } = await supabase
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .single();

  if (orderErr || !orderData) {
    notFound();
  }

  const order = orderData as AdminOrderRecord;

  // 3. Fetch line items (historical snapshots)
  const { data: itemsData, error: itemsErr } = await supabase
    .from("order_items")
    .select("*")
    .eq("order_id", orderId)
    .order("id", { ascending: true });

  if (itemsErr) {
    console.error("Failed to fetch order items:", itemsErr);
  }

  const items = (itemsData as AdminOrderItemRecord[]) || [];

  // 4. Fetch customer_info if customer_info_id is present
  let customer: AdminCustomerInfoRecord | null = null;
  if (order.customer_info_id) {
    const { data: custData, error: custErr } = await supabase
      .from("customer_info")
      .select("*")
      .eq("id", order.customer_info_id)
      .single();

    if (!custErr && custData) {
      customer = custData as AdminCustomerInfoRecord;
    }
  }

  return (
    <OrderDetailClient order={order} items={items} customer={customer} />
  );
}
