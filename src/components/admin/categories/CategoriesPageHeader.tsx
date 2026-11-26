"use client";

import React from "react";
import Link from "next/link";
import { Plus, Tag } from "lucide-react";
import { useAdminLanguage } from "@/components/admin/AdminLanguageContext";

interface CategoriesPageHeaderProps {
  totalCount: number;
}

export default function CategoriesPageHeader({
  totalCount,
}: CategoriesPageHeaderProps) {
  const { t } = useAdminLanguage();

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#351E28]/10">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="font-serif text-2xl sm:text-3xl font-normal tracking-wide text-[#351E28]">
            {t.categories.pageTitle}
          </h1>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono font-medium bg-[#351E28]/5 text-[#351E28]/70 border border-[#351E28]/10">
            <Tag className="w-3 h-3 text-[#B99558]" />
            <span>{totalCount}</span>
          </span>
        </div>
        <p className="text-sm text-[#351E28]/60 mt-1 max-w-2xl font-light">
          {t.categories.pageSubtitle}
        </p>
      </div>

      <div className="shrink-0">
        <Link
          href="/admin/categories/new"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#351E28] text-[#FFFFF4] rounded-lg text-xs font-medium tracking-wider uppercase hover:bg-[#351E28]/90 transition-all shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>{t.categories.addCategory}</span>
        </Link>
      </div>
    </div>
  );
}
