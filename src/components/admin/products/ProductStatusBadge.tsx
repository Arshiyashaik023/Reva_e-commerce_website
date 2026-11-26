"use client";

import React from "react";
import { useAdminLanguage } from "@/components/admin/AdminLanguageContext";

interface ProductStatusBadgeProps {
  active: boolean;
  size?: "sm" | "md";
}

export default function ProductStatusBadge({
  active,
  size = "md",
}: ProductStatusBadgeProps) {
  const { t } = useAdminLanguage();

  const sizeClasses =
    size === "sm"
      ? "text-[11px] px-2 py-0.5 gap-1.5"
      : "text-xs px-2.5 py-1 gap-2";

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border transition-colors ${sizeClasses} ${
        active
          ? "bg-emerald-50 text-emerald-800 border-emerald-200"
          : "bg-stone-100 text-stone-600 border-stone-200"
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
          active ? "bg-emerald-600" : "bg-stone-400"
        }`}
      />
      <span>{active ? t.products.active : t.products.archived}</span>
    </span>
  );
}
