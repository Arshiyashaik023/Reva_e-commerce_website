"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  CheckCircle2,
  Clock,
  DollarSign,
  Tag,
  AlertTriangle,
  XCircle,
  RefreshCw,
  ArrowRight,
  ArrowUpRight,
  Layers,
  FolderTree,
  Settings,
  Mail,
  Users,
  Calendar,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { useAdminLanguage } from "../AdminLanguageContext";
import type { DashboardStatsResponse } from "@/types/adminDashboard";

export default function DashboardClient() {
  const { t, isRtl } = useAdminLanguage();
  const d = t.dashboard;

  const [stats, setStats] = useState<DashboardStatsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async (isManualRefresh = false) => {
    try {
      if (isManualRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      const res = await fetch("/api/admin/dashboard/stats");
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to load dashboard statistics.");
      }

      setStats(data);
    } catch (err: any) {
      console.error("Dashboard stats error:", err);
      setError(err.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const getOrderStatusBadgeClass = (status: string) => {
    switch (status) {
      case "delivered":
        return "bg-emerald-500/10 text-emerald-800 border-emerald-500/20";
      case "shipped":
        return "bg-blue-500/10 text-blue-800 border-blue-500/20";
      case "processing":
        return "bg-[#B99558]/15 text-[#351E28] border-[#B99558]/30";
      case "cancelled":
        return "bg-rose-500/10 text-rose-800 border-rose-500/20";
      default:
        return "bg-amber-500/10 text-amber-800 border-amber-500/20";
    }
  };

  const getPaymentStatusBadgeClass = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-emerald-500/10 text-emerald-800 border-emerald-500/20";
      case "failed":
        return "bg-rose-500/10 text-rose-800 border-rose-500/20";
      case "refunded":
        return "bg-purple-500/10 text-purple-800 border-purple-500/20";
      default:
        return "bg-amber-500/10 text-amber-800 border-amber-500/20";
    }
  };

  const formatCurrencyAmount = (amount: number, currency: string) => {
    const formatted = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
    return `${formatted} ${currency}`;
  };

  return (
    <div className="space-y-8" dir={isRtl ? "rtl" : "ltr"}>
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl md:text-4xl text-[#351E28] tracking-tight">
            {d.pageTitle}
          </h1>
          <p className="mt-2 text-sm text-[#351E28]/70 max-w-2xl leading-relaxed">
            {d.pageSubtitle}
          </p>
        </div>

        <button
          onClick={() => fetchStats(true)}
          disabled={loading || refreshing}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFFFF4] border border-[#351E28]/15 hover:border-[#B99558] text-[#351E28] text-sm font-medium transition-all shadow-xs disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 text-[#B99558] ${refreshing ? "animate-spin" : ""}`} />
          <span>{refreshing ? d.refreshing : d.refresh}</span>
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-sm text-rose-900 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 1. EXECUTIVE OVERVIEW METRIC CARDS */}
      {/* ===================================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Orders */}
        <div className="p-6 rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 shadow-xs space-y-3 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-semibold tracking-wider text-[#351E28]/60">
              {d.overviewCards.totalOrders}
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#351E28]/5 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4 text-[#B99558]" />
            </div>
          </div>
          <div className="font-serif text-3xl text-[#351E28]">
            {loading ? "--" : stats?.overview.totalOrders ?? 0}
          </div>
          <div className="flex items-center gap-2 text-xs text-[#351E28]/70 pt-1 border-t border-[#351E28]/5">
            <span className="inline-flex items-center gap-1 text-emerald-800 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {loading ? "--" : stats?.overview.paidOrders ?? 0} {d.overviewCards.paidOrders}
            </span>
            <span>•</span>
            <span className="inline-flex items-center gap-1 text-amber-800 font-medium">
              <Clock className="w-3.5 h-3.5" />
              {loading ? "--" : stats?.overview.pendingOrders ?? 0} {d.overviewCards.pendingOrders}
            </span>
          </div>
        </div>

        {/* Card 2: Verified Paid Revenue */}
        <div className="p-6 rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 shadow-xs space-y-3 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-semibold tracking-wider text-[#351E28]/60">
              {d.overviewCards.paidRevenue}
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <DollarSign className="w-4 h-4 text-emerald-700" />
            </div>
          </div>
          <div>
            {loading ? (
              <div className="font-serif text-3xl text-[#351E28]">--</div>
            ) : Object.keys(stats?.overview.paidRevenueByCurrency || {}).length === 0 ? (
              <div className="font-serif text-2xl text-[#351E28]/60">0.00 TRY</div>
            ) : (
              <div className="space-y-1">
                {Object.entries(stats?.overview.paidRevenueByCurrency || {}).map(([curr, amt]) => (
                  <div key={curr} className="font-serif text-2xl text-[#351E28] font-medium">
                    {formatCurrencyAmount(amt, curr)}
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="text-[11px] text-[#351E28]/60 pt-1 border-t border-[#351E28]/5">
            Verified orders with payment_status = &apos;paid&apos;
          </div>
        </div>

        {/* Card 3: Active Catalog Products */}
        <div className="p-6 rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 shadow-xs space-y-3 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-semibold tracking-wider text-[#351E28]/60">
              {d.overviewCards.activeProducts}
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#351E28]/5 flex items-center justify-center">
              <Tag className="w-4 h-4 text-[#B99558]" />
            </div>
          </div>
          <div className="font-serif text-3xl text-[#351E28]">
            {loading ? "--" : stats?.overview.activeProducts ?? 0}
          </div>
          <div className="text-xs text-[#351E28]/70 pt-1 border-t border-[#351E28]/5">
            {loading ? "--" : stats?.overview.totalProducts ?? 0} {d.overviewCards.totalProductsNote}
          </div>
        </div>

        {/* Card 4: Inventory Alerts (Low / Out of Stock) */}
        <div className="p-6 rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 shadow-xs space-y-3 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-semibold tracking-wider text-[#351E28]/60">
              {d.inventoryAlerts.title}
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4 text-amber-700" />
            </div>
          </div>
          <div className="flex items-baseline gap-3">
            <div className="font-serif text-3xl text-amber-800">
              {loading ? "--" : stats?.overview.lowStockVariantsCount ?? 0}
            </div>
            <span className="text-xs text-[#351E28]/60">{d.overviewCards.lowStock}</span>
          </div>
          <div className="flex items-center justify-between text-xs pt-1 border-t border-[#351E28]/5">
            <span className="inline-flex items-center gap-1 font-medium text-rose-800">
              <XCircle className="w-3.5 h-3.5" />
              {loading ? "--" : stats?.overview.outOfStockVariantsCount ?? 0}{" "}
              {d.overviewCards.outOfStock}
            </span>
            <span className="text-[10px] text-[#351E28]/50">{d.overviewCards.thresholdHelp}</span>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 2. SALES PERFORMANCE & MONTHLY COMPARISON */}
      {/* ===================================================================== */}
      <div className="p-6 rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#351E28]/10 pb-4">
          <div>
            <h2 className="font-serif text-xl text-[#351E28] tracking-tight">
              {d.salesSummary.title}
            </h2>
            <p className="text-xs text-[#351E28]/60 mt-0.5">
              {d.salesSummary.subtitle}
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-[#351E28]/5 text-[#351E28]/70 font-medium">
            <Calendar className="w-3.5 h-3.5 text-[#B99558]" />
            <span>{stats?.salesSummary.currentMonth.label || "Current Month"}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Current Month Box */}
          <div className="p-5 rounded-xl bg-white border border-[#351E28]/10 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold tracking-wider text-[#B99558]">
                {stats?.salesSummary.currentMonth.label || d.salesSummary.currentMonth}
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-medium">
                {stats?.salesSummary.currentMonth.paidOrdersCount ?? 0} {d.salesSummary.paidOrders}
              </span>
            </div>

            <div>
              <div className="text-xs text-[#351E28]/60 mb-1.5">
                {d.salesSummary.paidRevenue}:
              </div>
              {Object.keys(stats?.salesSummary.currentMonth.paidRevenueByCurrency || {}).length === 0 ? (
                <div className="text-sm italic text-[#351E28]/50">
                  {d.salesSummary.noSalesInPeriod}
                </div>
              ) : (
                <div className="space-y-1">
                  {Object.entries(stats?.salesSummary.currentMonth.paidRevenueByCurrency || {}).map(
                    ([curr, amt]) => (
                      <div key={curr} className="font-serif text-2xl text-[#351E28] font-semibold">
                        {formatCurrencyAmount(amt, curr)}
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Previous Month Box */}
          <div className="p-5 rounded-xl bg-white border border-[#351E28]/10 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-semibold tracking-wider text-[#351E28]/60">
                {stats?.salesSummary.previousMonth.label || d.salesSummary.previousMonth}
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#351E28]/5 text-[#351E28]/70 font-medium">
                {stats?.salesSummary.previousMonth.paidOrdersCount ?? 0} {d.salesSummary.paidOrders}
              </span>
            </div>

            <div>
              <div className="text-xs text-[#351E28]/60 mb-1.5">
                {d.salesSummary.paidRevenue}:
              </div>
              {Object.keys(stats?.salesSummary.previousMonth.paidRevenueByCurrency || {}).length === 0 ? (
                <div className="text-sm italic text-[#351E28]/50">
                  {d.salesSummary.noSalesInPeriod}
                </div>
              ) : (
                <div className="space-y-1">
                  {Object.entries(stats?.salesSummary.previousMonth.paidRevenueByCurrency || {}).map(
                    ([curr, amt]) => (
                      <div key={curr} className="font-serif text-2xl text-[#351E28]/80 font-medium">
                        {formatCurrencyAmount(amt, curr)}
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 3. RECENT ORDERS & INVENTORY STOCK WATCH (2-COLUMN) */}
      {/* ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Recent Orders Feed */}
        <div className="p-6 rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#351E28]/10 pb-4 mb-4">
              <div>
                <h2 className="font-serif text-xl text-[#351E28] tracking-tight">
                  {d.recentOrders.title}
                </h2>
                <p className="text-xs text-[#351E28]/60 mt-0.5">
                  {d.recentOrders.subtitle}
                </p>
              </div>
              <Link
                href="/admin/orders"
                className="text-xs font-semibold text-[#B99558] hover:text-[#351E28] transition-colors inline-flex items-center gap-1"
              >
                <span>{d.recentOrders.viewAllOrders}</span>
                <ArrowRight className={`w-3.5 h-3.5 ${isRtl ? "rotate-180" : ""}`} />
              </Link>
            </div>

            {loading ? (
              <div className="py-12 text-center text-xs text-[#351E28]/50">
                <RefreshCw className="w-5 h-5 mx-auto animate-spin mb-2 text-[#B99558]" />
                Loading recent orders...
              </div>
            ) : (stats?.recentOrders || []).length === 0 ? (
              <div className="py-12 text-center text-xs text-[#351E28]/60">
                {d.recentOrders.emptyState}
              </div>
            ) : (
              <div className="divide-y divide-[#351E28]/5">
                {stats?.recentOrders.map((o) => (
                  <div
                    key={o.id}
                    className="py-3.5 flex items-center justify-between gap-4 hover:bg-[#351E28]/[0.02] transition-colors rounded-xl px-2 -mx-2"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/admin/orders/${o.id}`}
                          className="font-mono text-xs font-bold text-[#351E28] hover:text-[#B99558] transition-colors"
                        >
                          {o.order_number}
                        </Link>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getOrderStatusBadgeClass(
                            o.order_status
                          )}`}
                        >
                          {d.orderStatuses[o.order_status as keyof typeof d.orderStatuses] ||
                            o.order_status}
                        </span>
                      </div>
                      <div className="text-xs text-[#351E28]/70 truncate">
                        {o.customer_name} •{" "}
                        <span className="text-[#351E28]/50">
                          {new Date(o.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0 space-y-1">
                      <div className="font-semibold text-xs text-[#351E28]">
                        {formatCurrencyAmount(o.total_amount, o.currency_code)}
                      </div>
                      <span
                        className={`inline-block text-[10px] font-medium px-2 py-0.5 rounded-full border ${getPaymentStatusBadgeClass(
                          o.payment_status
                        )}`}
                      >
                        {d.paymentStatuses[o.payment_status as keyof typeof d.paymentStatuses] ||
                          o.payment_status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-[#351E28]/5">
            <Link
              href="/admin/orders"
              className="text-xs text-[#351E28]/60 hover:text-[#351E28] transition-colors inline-flex items-center gap-1 font-medium"
            >
              <span>{d.recentOrders.viewAllOrders}</span>
              <ArrowRight className={`w-3.5 h-3.5 ${isRtl ? "rotate-180" : ""}`} />
            </Link>
          </div>
        </div>

        {/* Right Column: Inventory Stock Watch */}
        <div className="p-6 rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#351E28]/10 pb-4 mb-4">
              <div>
                <h2 className="font-serif text-xl text-[#351E28] tracking-tight">
                  {d.inventoryAlerts.title}
                </h2>
                <p className="text-xs text-[#351E28]/60 mt-0.5">
                  {d.inventoryAlerts.subtitle}
                </p>
              </div>
              <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-900 border border-amber-500/20">
                {d.inventoryAlerts.thresholdBadge}
              </span>
            </div>

            {loading ? (
              <div className="py-12 text-center text-xs text-[#351E28]/50">
                <RefreshCw className="w-5 h-5 mx-auto animate-spin mb-2 text-[#B99558]" />
                Loading inventory alerts...
              </div>
            ) : (stats?.inventoryAlerts || []).length === 0 ? (
              <div className="py-12 text-center text-xs text-emerald-800 bg-emerald-50/50 rounded-xl p-4 border border-emerald-100">
                <CheckCircle2 className="w-6 h-6 mx-auto mb-2 text-emerald-600" />
                {d.inventoryAlerts.healthyInventory}
              </div>
            ) : (
              <div className="divide-y divide-[#351E28]/5">
                {stats?.inventoryAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="py-3 flex items-center justify-between gap-4 hover:bg-[#351E28]/[0.02] transition-colors rounded-xl px-2 -mx-2"
                  >
                    <div className="space-y-1 min-w-0">
                      <Link
                        href={`/admin/products/${alert.product_id}`}
                        className="font-medium text-xs text-[#351E28] hover:text-[#B99558] transition-colors flex items-center gap-1.5"
                      >
                        <span className="truncate">{alert.product_name}</span>
                        <ExternalLink className="w-3 h-3 text-[#351E28]/40 shrink-0" />
                      </Link>

                      <div className="flex items-center gap-2 text-[11px] text-[#351E28]/60">
                        {alert.color_name && (
                          <span className="inline-flex items-center gap-1">
                            <span
                              className="w-2 h-2 rounded-full border border-black/20"
                              style={{ backgroundColor: alert.color_hex || "#ccc" }}
                            />
                            {alert.color_name}
                          </span>
                        )}
                        {alert.size_name && (
                          <>
                            <span>•</span>
                            <span className="font-mono">{alert.size_name}</span>
                          </>
                        )}
                        {!alert.product_active && (
                          <span className="text-[10px] text-rose-700 bg-rose-50 px-1.5 py-0.2 rounded font-medium">
                            Inactive Product
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      {alert.stock_quantity === 0 ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-900 border border-rose-500/20">
                          {d.inventoryAlerts.outOfStockBadge}
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-900 border border-amber-500/20">
                          {alert.stock_quantity} {d.inventoryAlerts.unitsLeft}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-[#351E28]/5">
            <Link
              href="/admin/products"
              className="text-xs text-[#351E28]/60 hover:text-[#351E28] transition-colors inline-flex items-center gap-1 font-medium"
            >
              <span>{d.inventoryAlerts.viewAllProducts}</span>
              <ArrowRight className={`w-3.5 h-3.5 ${isRtl ? "rotate-180" : ""}`} />
            </Link>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 4. ADMINISTRATIVE HUB & SHORTCUTS (QUICK LINKS) */}
      {/* ===================================================================== */}
      <div className="space-y-4">
        <div>
          <h2 className="font-serif text-xl text-[#351E28] tracking-tight">
            {d.quickLinks.title}
          </h2>
          <p className="text-xs text-[#351E28]/60 mt-0.5">
            {d.quickLinks.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Products */}
          <Link
            href="/admin/products"
            className="group p-5 rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 hover:border-[#B99558]/50 hover:shadow-md transition-all space-y-2 block"
          >
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-[#351E28]/5 text-[#351E28] group-hover:bg-[#B99558]/15 group-hover:text-[#B99558] transition-colors flex items-center justify-center">
                <Tag className="w-4 h-4" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#351E28]/40 group-hover:text-[#B99558] transition-colors" />
            </div>
            <h3 className="font-serif text-base font-semibold text-[#351E28]">
              {d.quickLinks.products}
            </h3>
            <p className="text-xs text-[#351E28]/70 leading-relaxed">
              {d.quickLinks.productsDesc}
            </p>
          </Link>

          {/* Orders */}
          <Link
            href="/admin/orders"
            className="group p-5 rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 hover:border-[#B99558]/50 hover:shadow-md transition-all space-y-2 block"
          >
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-[#351E28]/5 text-[#351E28] group-hover:bg-[#B99558]/15 group-hover:text-[#B99558] transition-colors flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#351E28]/40 group-hover:text-[#B99558] transition-colors" />
            </div>
            <h3 className="font-serif text-base font-semibold text-[#351E28]">
              {d.quickLinks.orders}
            </h3>
            <p className="text-xs text-[#351E28]/70 leading-relaxed">
              {d.quickLinks.ordersDesc}
            </p>
          </Link>

          {/* Categories */}
          <Link
            href="/admin/categories"
            className="group p-5 rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 hover:border-[#B99558]/50 hover:shadow-md transition-all space-y-2 block"
          >
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-[#351E28]/5 text-[#351E28] group-hover:bg-[#B99558]/15 group-hover:text-[#B99558] transition-colors flex items-center justify-center">
                <FolderTree className="w-4 h-4" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#351E28]/40 group-hover:text-[#B99558] transition-colors" />
            </div>
            <h3 className="font-serif text-base font-semibold text-[#351E28]">
              {d.quickLinks.categories}
            </h3>
            <p className="text-xs text-[#351E28]/70 leading-relaxed">
              {d.quickLinks.categoriesDesc}
            </p>
          </Link>

          {/* Store Settings */}
          <Link
            href="/admin/settings/store"
            className="group p-5 rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 hover:border-[#B99558]/50 hover:shadow-md transition-all space-y-2 block"
          >
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-[#351E28]/5 text-[#351E28] group-hover:bg-[#B99558]/15 group-hover:text-[#B99558] transition-colors flex items-center justify-center">
                <Settings className="w-4 h-4" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#351E28]/40 group-hover:text-[#B99558] transition-colors" />
            </div>
            <h3 className="font-serif text-base font-semibold text-[#351E28]">
              {d.quickLinks.settings}
            </h3>
            <p className="text-xs text-[#351E28]/70 leading-relaxed">
              {d.quickLinks.settingsDesc}
            </p>
          </Link>

          {/* Messages */}
          <Link
            href="/admin/messages"
            className="group p-5 rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 hover:border-[#B99558]/50 hover:shadow-md transition-all space-y-2 block"
          >
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-[#351E28]/5 text-[#351E28] group-hover:bg-[#B99558]/15 group-hover:text-[#B99558] transition-colors flex items-center justify-center">
                <Mail className="w-4 h-4" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#351E28]/40 group-hover:text-[#B99558] transition-colors" />
            </div>
            <h3 className="font-serif text-base font-semibold text-[#351E28]">
              {d.quickLinks.messages}
            </h3>
            <p className="text-xs text-[#351E28]/70 leading-relaxed">
              {d.quickLinks.messagesDesc}
            </p>
          </Link>

          {/* Customers */}
          <Link
            href="/admin/customers"
            className="group p-5 rounded-2xl bg-[#FFFFF4] border border-[#351E28]/10 hover:border-[#B99558]/50 hover:shadow-md transition-all space-y-2 block"
          >
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-[#351E28]/5 text-[#351E28] group-hover:bg-[#B99558]/15 group-hover:text-[#B99558] transition-colors flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#351E28]/40 group-hover:text-[#B99558] transition-colors" />
            </div>
            <h3 className="font-serif text-base font-semibold text-[#351E28]">
              {d.quickLinks.customers}
            </h3>
            <p className="text-xs text-[#351E28]/70 leading-relaxed">
              {d.quickLinks.customersDesc}
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
