"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Menu,
  ShieldCheck,
  User,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { useAdminLanguage } from "./AdminLanguageContext";

interface AdminHeaderProps {
  adminEmail: string | null;
  onOpenMobileNav: () => void;
  onLogout: () => void;
  loggingOut: boolean;
}

export default function AdminHeader({
  adminEmail,
  onOpenMobileNav,
  onLogout,
  loggingOut,
}: AdminHeaderProps) {
  const pathname = usePathname();
  const { language, setLanguage, t } = useAdminLanguage();

  // Determine current active section title for breadcrumb
  const getSectionTitle = () => {
    if (pathname === "/admin") return t.navigation.dashboard;
    if (pathname.startsWith("/admin/orders")) return t.navigation.orders;
    if (pathname.startsWith("/admin/products")) return t.navigation.products;
    if (pathname.startsWith("/admin/categories")) return t.navigation.categories;
    if (pathname === "/admin/content/hero") return t.navigation.heroSlides;
    if (pathname === "/admin/content/reviews") return t.navigation.reviews;
    if (pathname === "/admin/content/reels") return t.navigation.instagramReels;
    if (pathname.startsWith("/admin/content")) return t.navigation.content;
    if (pathname.startsWith("/admin/messages")) return t.navigation.messages;
    if (pathname.startsWith("/admin/subscribers")) return t.navigation.newsletter;
    if (pathname.startsWith("/admin/customers")) return t.navigation.customers;
    if (pathname.startsWith("/admin/settings")) return t.navigation.settings;
    return t.navigation.dashboard;
  };

  return (
    <header className="sticky top-0 z-30 w-full bg-white/80 backdrop-blur-md border-b border-[#351E28]/10">
      <div className="px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
        {/* Left side (LTR): Mobile Menu Button + Breadcrumb */}
        <div className="flex items-center gap-3">
          {/* Mobile Menu Toggle (lg:hidden) */}
          <button
            type="button"
            onClick={onOpenMobileNav}
            className="lg:hidden p-2 rounded-xl text-[#351E28]/70 hover:text-[#351E28] hover:bg-[#351E28]/5 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B99558]"
            aria-label={t.header.menuOpen}
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Mobile Brand Logo with Cassis badge to match official logo canvas */}
          <Link
            href="/admin"
            className="lg:hidden flex items-center px-2 py-1 rounded-md bg-[#351E28]"
          >
            <div className="relative w-[90px] h-[18px]">
              <Image
                src="/images/reva-logo-crop.png"
                alt="REVA Logo"
                fill
                sizes="90px"
                className="object-contain rounded-none bg-transparent"
                quality={95}
              />
            </div>
          </Link>

          {/* Desktop Section Header Indicator */}
          <div className="hidden lg:flex items-center gap-2.5">
            <span className="font-serif text-base font-semibold tracking-wide text-[#351E28]">
              {getSectionTitle()}
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full font-medium border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
              <span>Phase 2 Shell</span>
            </span>
          </div>
        </div>

        {/* Right side (LTR): EN/AR Language Switcher + Admin Email + Logout */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Language Switcher Pill */}
          <div
            role="group"
            aria-label={t.header.languageToggle}
            className="flex items-center bg-[#351E28]/5 rounded-full p-1 border border-[#351E28]/10 text-xs"
          >
            <button
              type="button"
              onClick={() => setLanguage("en")}
              className={`px-3 py-1 rounded-full text-xs transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B99558] ${
                language === "en"
                  ? "bg-[#351E28] text-[#FFFFF4] font-medium shadow-xs"
                  : "text-[#351E28]/70 hover:text-[#351E28]"
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage("ar")}
              className={`px-3 py-1 rounded-full text-xs font-arabic transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B99558] ${
                language === "ar"
                  ? "bg-[#351E28] text-[#FFFFF4] font-medium shadow-xs"
                  : "text-[#351E28]/70 hover:text-[#351E28]"
              }`}
            >
              العربية
            </button>
          </div>

          {/* Desktop Admin Identity Pill */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FFFFF4] border border-[#351E28]/15 text-xs text-[#351E28]">
            <div className="w-5 h-5 rounded-full bg-[#351E28] text-[#FFFFF4] flex items-center justify-center">
              <User className="w-3 h-3" />
            </div>
            <span className="font-mono text-[11px] font-medium text-[#351E28]/90 max-w-[150px] truncate">
              {adminEmail || "admin@reva.com"}
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-medium border border-emerald-200">
              <ShieldCheck className="w-3 h-3" />
              <span>{t.header.verifiedBadge}</span>
            </span>
          </div>

          {/* Storefront Link (desktop) */}
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            title={t.header.viewStorefront}
            className="hidden sm:flex items-center gap-1.5 text-xs text-[#351E28]/70 hover:text-[#351E28] px-2.5 py-1.5 rounded-xl hover:bg-[#351E28]/5 transition-colors"
          >
            <span className="hidden xl:inline">{t.header.viewStorefront}</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#351E28]/50" />
          </Link>

          {/* Logout Action */}
          <button
            type="button"
            onClick={onLogout}
            disabled={loggingOut}
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl bg-[#351E28]/5 hover:bg-red-50 text-[#351E28] hover:text-red-700 border border-[#351E28]/10 hover:border-red-200 transition-colors disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-red-400"
            title={t.header.logout}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {loggingOut ? t.header.loggingOut : t.header.logout}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
