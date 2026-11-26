import { NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type { DashboardStatsResponse } from "@/types/adminDashboard";

export const dynamic = "force-dynamic";

const LOW_STOCK_THRESHOLD = 5;

/**
 * GET /api/admin/dashboard/stats
 * Aggregates real-time store metrics: orders, revenue, inventory alerts, and sales performance.
 */
export async function GET(): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const supabase = await createAdminServerClient();

    // 1. Current & Previous Month Boundaries
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonthIdx = now.getMonth();

    const currentMonthStart = new Date(Date.UTC(currentYear, currentMonthIdx, 1, 0, 0, 0, 0));
    const currentMonthEnd = new Date(Date.UTC(currentYear, currentMonthIdx + 1, 0, 23, 59, 59, 999));

    const prevMonthStart = new Date(Date.UTC(currentYear, currentMonthIdx - 1, 1, 0, 0, 0, 0));
    const prevMonthEnd = new Date(Date.UTC(currentYear, currentMonthIdx, 0, 23, 59, 59, 999));

    // Current month label (e.g. "November 2026")
    const currentMonthLabel = currentMonthStart.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
    const prevMonthLabel = prevMonthStart.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });

    // 2. Query Orders with Bounded Fields
    const { data: allOrders, error: ordersError } = await supabase
      .from("orders")
      .select("id, created_at, order_number, customer_name, total_amount, currency_code, order_status, payment_status")
      .order("created_at", { ascending: false });

    if (ordersError) {
      console.error("Dashboard orders query error:", ordersError);
      return NextResponse.json({ error: "Failed to load orders data." }, { status: 500 });
    }

    const orders = allOrders || [];
    const totalOrders = orders.length;

    let paidOrdersCount = 0;
    let pendingOrdersCount = 0;
    const paidRevenueByCurrency: Record<string, number> = {};

    let currentMonthPaidCount = 0;
    const currentMonthRevenueByCurrency: Record<string, number> = {};

    let prevMonthPaidCount = 0;
    const prevMonthRevenueByCurrency: Record<string, number> = {};

    for (const order of orders) {
      const orderDate = new Date(order.created_at);
      const isPaid = order.payment_status === "paid";
      const isPending = order.payment_status === "pending" || order.order_status === "pending";

      if (isPending) {
        pendingOrdersCount++;
      }

      if (isPaid) {
        paidOrdersCount++;
        const curr = order.currency_code || "TRY";
        const amt = Number(order.total_amount) || 0;
        paidRevenueByCurrency[curr] = Math.round(((paidRevenueByCurrency[curr] || 0) + amt) * 100) / 100;

        // Check date window for monthly sales breakdown
        if (orderDate >= currentMonthStart && orderDate <= currentMonthEnd) {
          currentMonthPaidCount++;
          currentMonthRevenueByCurrency[curr] =
            Math.round(((currentMonthRevenueByCurrency[curr] || 0) + amt) * 100) / 100;
        } else if (orderDate >= prevMonthStart && orderDate <= prevMonthEnd) {
          prevMonthPaidCount++;
          prevMonthRevenueByCurrency[curr] =
            Math.round(((prevMonthRevenueByCurrency[curr] || 0) + amt) * 100) / 100;
        }
      }
    }

    // Recent 5 orders for dashboard feed
    const recentOrders = orders.slice(0, 5).map((o) => ({
      id: o.id,
      order_number: o.order_number,
      customer_name: o.customer_name || "Guest Customer",
      created_at: o.created_at,
      order_status: o.order_status,
      payment_status: o.payment_status,
      total_amount: Number(o.total_amount) || 0,
      currency_code: o.currency_code || "TRY",
    }));

    // 3. Query Products (Active & Total)
    const { data: allProducts, error: productsError } = await supabase
      .from("products")
      .select("id, active");

    if (productsError) {
      console.error("Dashboard products query error:", productsError);
      return NextResponse.json({ error: "Failed to load products data." }, { status: 500 });
    }

    const prods = allProducts || [];
    const totalProducts = prods.length;
    const activeProducts = prods.filter((p) => Boolean(p.active)).length;

    // 4. Query Variants for Inventory Thresholds & Alerts
    const { data: allVariants, error: variantsError } = await supabase
      .from("product_variants")
      .select(`
        id,
        product_id,
        stock_quantity,
        products(id, name_en, active),
        product_colors(name, hex_code),
        product_sizes(name)
      `)
      .order("stock_quantity", { ascending: true });

    if (variantsError) {
      console.error("Dashboard variants query error:", variantsError);
      return NextResponse.json({ error: "Failed to load inventory data." }, { status: 500 });
    }

    const variants = allVariants || [];
    let outOfStockCount = 0;
    let lowStockCount = 0;

    for (const v of variants) {
      const qty = Number(v.stock_quantity) || 0;
      if (qty === 0) {
        outOfStockCount++;
      } else if (qty > 0 && qty <= LOW_STOCK_THRESHOLD) {
        lowStockCount++;
      }
    }

    // Top 10 low-stock or out-of-stock variants
    const inventoryAlerts = variants
      .filter((v) => (Number(v.stock_quantity) || 0) <= LOW_STOCK_THRESHOLD)
      .slice(0, 10)
      .map((v: any) => {
        const prod = Array.isArray(v.products) ? v.products[0] : v.products;
        const color = Array.isArray(v.product_colors) ? v.product_colors[0] : v.product_colors;
        const size = Array.isArray(v.product_sizes) ? v.product_sizes[0] : v.product_sizes;

        return {
          id: v.id,
          product_id: v.product_id,
          product_name: prod?.name_en || `Product #${v.product_id}`,
          product_active: Boolean(prod?.active),
          size_name: size?.name || null,
          color_name: color?.name || null,
          color_hex: color?.hex_code || null,
          stock_quantity: Number(v.stock_quantity) || 0,
        };
      });

    const response: DashboardStatsResponse = {
      overview: {
        totalOrders,
        paidOrders: paidOrdersCount,
        pendingOrders: pendingOrdersCount,
        paidRevenueByCurrency,
        activeProducts,
        totalProducts,
        lowStockVariantsCount: lowStockCount,
        outOfStockVariantsCount: outOfStockCount,
        inventoryThreshold: LOW_STOCK_THRESHOLD,
      },
      salesSummary: {
        currentMonth: {
          label: currentMonthLabel,
          startDate: currentMonthStart.toISOString(),
          endDate: currentMonthEnd.toISOString(),
          paidOrdersCount: currentMonthPaidCount,
          paidRevenueByCurrency: currentMonthRevenueByCurrency,
        },
        previousMonth: {
          label: prevMonthLabel,
          startDate: prevMonthStart.toISOString(),
          endDate: prevMonthEnd.toISOString(),
          paidOrdersCount: prevMonthPaidCount,
          paidRevenueByCurrency: prevMonthRevenueByCurrency,
        },
      },
      recentOrders,
      inventoryAlerts,
    };

    return NextResponse.json(response);
  } catch (err: any) {
    console.error("Error in GET /api/admin/dashboard/stats:", err);
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}
