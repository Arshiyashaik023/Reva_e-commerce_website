"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ShieldCheck, Clock, Layers } from "lucide-react";
import { useAdminLanguage } from "./AdminLanguageContext";
import type { NavItemTranslation } from "@/lib/adminTranslations";

interface AdminSectionPlaceholderProps {
  sectionKey: keyof ReturnType<typeof useAdminLanguage>["t"]["placeholders"]["sections"];
  targetPhase: string;
}

export default function AdminSectionPlaceholder({
  sectionKey,
  targetPhase,
}: AdminSectionPlaceholderProps) {
  const { t, isRtl } = useAdminLanguage();

  const sectionInfo: NavItemTranslation = t.placeholders.sections[sectionKey];
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Breadcrumb / Back button */}
      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-xs text-[#351E28]/60 hover:text-[#B99558] transition-colors font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B99558] rounded-md px-1 py-0.5"
        >
          <BackArrow className="w-3.5 h-3.5" />
          <span>{t.placeholders.backToDashboard}</span>
        </Link>
      </div>

      {/* Main Placeholder Card */}
      <div className="bg-white border border-[#351E28]/10 rounded-2xl p-8 sm:p-10 shadow-xs relative overflow-hidden">
        {/* Subtle decorative background blur */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#B99558]/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

        <div className="relative z-10 max-w-3xl space-y-6">
          {/* Header & Badges */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#B99558]/15 text-[#B99558] text-[10px] font-semibold tracking-wider uppercase border border-[#B99558]/30">
                <Clock className="w-3 h-3" />
                <span>{targetPhase}</span>
              </span>

              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-semibold tracking-wider uppercase border border-emerald-200">
                <ShieldCheck className="w-3 h-3" />
                <span>{t.placeholders.statusBadge}</span>
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#351E28] tracking-wide">
              {sectionInfo.title}
            </h1>
          </div>

          {/* Description */}
          <p className="text-sm sm:text-base text-[#351E28]/80 leading-relaxed font-light">
            {sectionInfo.description}
          </p>

          {/* Architecture Status Box */}
          <div className="p-5 rounded-xl bg-[#FFFFF4] border border-[#351E28]/10 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#351E28] uppercase tracking-wider">
              <Layers className="w-4 h-4 text-[#B99558]" />
              <span>{t.placeholders.readyTitle}</span>
            </div>
            <p className="text-xs text-[#351E28]/70 leading-relaxed">
              {t.placeholders.architectureNote}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
