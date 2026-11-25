"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, ExternalLink } from "lucide-react";
import AdminNavLinks from "./AdminNavLinks";
import { useAdminLanguage } from "./AdminLanguageContext";

interface AdminSidebarProps {
  adminEmail: string | null;
}

export default function AdminSidebar({ adminEmail }: AdminSidebarProps) {
  const { t, isRtl } = useAdminLanguage();

  return (
    <aside
      aria-label="Desktop Navigation Sidebar"
      className={`hidden lg:flex flex-col w-64 shrink-0 h-screen sticky top-0 bg-[#FFFFF4] z-20 ${
        isRtl
          ? "border-l border-[#351E28]/10"
          : "border-r border-[#351E28]/10"
      }`}
    >
      {/* Brand Header — cass background matches the official logo's native color seamlessly */}
      <div className="p-6 border-b border-[#351E28]/15 bg-[#351E28] text-[#FFFFF4]">
        <Link
          href="/admin"
          className="block group focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B99558] rounded-lg"
        >
          <div className="flex items-center justify-between mb-2">
            {/* Logo container preserving native 5.344:1 aspect ratio with object-contain */}
            <div className="relative w-[130px] h-[25px]">
              <Image
                src="/images/reva-logo-crop.png"
                alt="REVA Logo"
                fill
                priority
                sizes="130px"
                className="object-contain rounded-none bg-transparent"
                quality={95}
              />
            </div>
            <span className="text-[9px] tracking-widest uppercase px-2 py-0.5 rounded-full bg-[#B99558]/20 text-[#B99558] font-semibold border border-[#B99558]/30">
              {t.brand.portalTag}
            </span>
          </div>
          <p className="text-[10px] text-[#FFFFF4]/60 uppercase tracking-[0.18em] font-medium font-serif">
            {t.brand.tagline}
          </p>
        </Link>
      </div>

      {/* Navigation Links Scrollable Area */}
      <div className="flex-1 overflow-y-auto px-4 py-6 scrollbar-thin scrollbar-thumb-[#351E28]/10">
        <AdminNavLinks />
      </div>

      {/* Bottom Footer Info & Storefront Link */}
      <div className="p-4 border-t border-[#351E28]/10 space-y-3 bg-white/40">
        {/* Admin profile pill */}
        <div className="flex items-center gap-2.5 p-2 rounded-xl bg-[#351E28]/5 border border-[#351E28]/10">
          <div className="w-7 h-7 rounded-lg bg-[#351E28] text-[#FFFFF4] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4 text-[#B99558]" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium text-[#351E28] truncate font-mono">
              {adminEmail || "admin@reva.com"}
            </p>
            <p className="text-[9px] text-[#351E28]/50 uppercase tracking-wider font-semibold">
              {t.header.verifiedBadge}
            </p>
          </div>
        </div>

        {/* View Storefront Link */}
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full py-2 px-3 text-xs text-[#351E28]/70 hover:text-[#351E28] hover:bg-[#351E28]/5 rounded-xl border border-transparent hover:border-[#351E28]/10 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B99558]"
        >
          <span>{t.header.viewStorefront}</span>
          <ExternalLink className="w-3 h-3 text-[#351E28]/50" />
        </Link>
      </div>
    </aside>
  );
}
