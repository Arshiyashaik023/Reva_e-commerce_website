"use client";

import React from "react";
import type { OrderStatus } from "@/types/adminOrders";
import { useAdminLanguage } from "@/components/admin/AdminLanguageContext";

interface OrderStatusBadgeProps {
  status: OrderStatus | string;
  size?: "sm" | "md";
}

export default function OrderStatusBadge({
  status,
  size = "md",
}: OrderStatusBadgeProps) {
  const { t } = useAdminLanguage();

  const normalizedStatus = (status || "pending").toLowerCase() as OrderStatus;

  const styles: Record<
    OrderStatus,
    { badge: string; dot: string; label: string }
  > = {
    pending: {
      badge: "bg-[#B99558]/10 text-[#8C6D32] border-[#B99558]/30",
      dot: "bg-[#B99558]",
      label: t.orders.statuses.pending,
    },
    processing: {
      badge: "bg-[#D8EFFD]/70 text-[#1E4D6B] border-[#B2DCF8]",
      dot: "bg-[#388EC7]",
      label: t.orders.statuses.processing,
    },
    shipped: {
      badge: "bg-purple-50 text-purple-800 border-purple-200",
      dot: "bg-purple-600",
      label: t.orders.statuses.shipped,
    },
    delivered: {
      badge: "bg-emerald-50 text-emerald-800 border-emerald-200",
      dot: "bg-emerald-600",
      label: t.orders.statuses.delivered,
    },
    cancelled: {
      badge: "bg-rose-50 text-rose-800 border-rose-200",
      dot: "bg-rose-500",
      label: t.orders.statuses.cancelled,
    },
  };

  const current = styles[normalizedStatus] || {
    badge: "bg-stone-100 text-stone-700 border-stone-200",
    dot: "bg-stone-400",
    label: status,
  };

  const sizeClasses =
    size === "sm"
      ? "text-[11px] px-2 py-0.5 gap-1.5"
      : "text-xs px-2.5 py-1 gap-2";

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border transition-colors ${current.badge} ${sizeClasses}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${current.dot}`} />
      <span className="capitalize">{current.label}</span>
    </span>
  );
}
