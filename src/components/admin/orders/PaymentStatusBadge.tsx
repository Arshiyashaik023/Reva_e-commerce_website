"use client";

import React from "react";
import type { PaymentStatus } from "@/types/adminOrders";
import { useAdminLanguage } from "@/components/admin/AdminLanguageContext";

interface PaymentStatusBadgeProps {
  status: PaymentStatus | string;
  size?: "sm" | "md";
}

export default function PaymentStatusBadge({
  status,
  size = "md",
}: PaymentStatusBadgeProps) {
  const { t } = useAdminLanguage();

  const normalizedStatus = (status || "pending").toLowerCase() as PaymentStatus;

  const styles: Record<
    PaymentStatus,
    { badge: string; dot: string; label: string }
  > = {
    pending: {
      badge: "bg-amber-50/80 text-amber-800 border-amber-200",
      dot: "bg-amber-500",
      label: t.orders.paymentStatuses.pending,
    },
    paid: {
      badge: "bg-emerald-50 text-emerald-800 border-emerald-200",
      dot: "bg-emerald-600",
      label: t.orders.paymentStatuses.paid,
    },
    failed: {
      badge: "bg-rose-50 text-rose-800 border-rose-200",
      dot: "bg-rose-600",
      label: t.orders.paymentStatuses.failed,
    },
    refunded: {
      badge: "bg-stone-100 text-stone-700 border-stone-200",
      dot: "bg-stone-500",
      label: t.orders.paymentStatuses.refunded,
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
