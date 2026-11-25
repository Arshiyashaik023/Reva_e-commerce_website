"use client";

import React from "react";
import { Package } from "lucide-react";
import { useAdminLanguage } from "@/components/admin/AdminLanguageContext";

interface OrdersPageHeaderProps {
  totalCount: number;
}

export default function OrdersPageHeader({ totalCount }: OrdersPageHeaderProps) {
  const { t } = useAdminLanguage();

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#351E28]/10">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="font-serif text-2xl sm:text-3xl font-normal tracking-wide text-[#351E28]">
            {t.orders.pageTitle}
          </h1>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono font-medium bg-[#351E28]/5 text-[#351E28]/70 border border-[#351E28]/10">
            <Package className="w-3 h-3 text-[#B99558]" />
            <span>{totalCount}</span>
          </span>
        </div>
        <p className="text-sm text-[#351E28]/60 mt-1 max-w-2xl font-light">
          {t.orders.pageSubtitle}
        </p>
      </div>
    </div>
  );
}
