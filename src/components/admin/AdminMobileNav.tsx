"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, ShieldCheck, ExternalLink, LogOut } from "lucide-react";
import AdminNavLinks from "./AdminNavLinks";
import { useAdminLanguage } from "./AdminLanguageContext";

interface AdminMobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  adminEmail: string | null;
  onLogout: () => void;
  loggingOut: boolean;
}

export default function AdminMobileNav({
  isOpen,
  onClose,
  adminEmail,
  onLogout,
  loggingOut,
}: AdminMobileNavProps) {
  const { t, isRtl } = useAdminLanguage();

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mobile Navigation Menu"
      className="fixed inset-0 z-50 lg:hidden flex"
    >
      {/* Dimmed backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#351E28]/40 backdrop-blur-xs transition-opacity"
        aria-hidden="true"
      />

      {/* Drawer slide-in panel */}
      <div
        className={`relative w-80 max-w-[85vw] bg-[#FFFFF4] h-full flex flex-col shadow-2xl z-10 transition-transform ${
          isRtl ? "mr-auto" : "ml-auto"
        }`}
      >
        {/* Header with Brand & Close Button — matching official logo color seamlessly */}
        <div className="p-5 border-b border-[#351E28]/15 bg-[#351E28] text-[#FFFFF4] flex items-center justify-between">
          <Link
            href="/admin"
            onClick={onClose}
            className="flex items-center gap-3 focus-visible:outline-none"
          >
            <div className="relative w-[110px] h-[22px]">
              <Image
                src="/images/reva-logo-crop.png"
                alt="REVA Logo"
                fill
                sizes="110px"
                className="object-contain rounded-none bg-transparent"
                quality={95}
              />
            </div>
            <span className="text-[9px] tracking-widest uppercase px-1.5 py-0.5 rounded bg-[#B99558]/20 text-[#B99558] font-semibold border border-[#B99558]/30">
              {t.brand.portalTag}
            </span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#FFFFF4]/70 hover:text-[#FFFFF4] hover:bg-[#FFFFF4]/10 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#B99558]"
            aria-label={t.header.menuClose}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Navigation Links */}
        <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
          <AdminNavLinks onNavigate={onClose} />
        </div>

        {/* Footer Area with Identity & Actions */}
        <div className="p-4 border-t border-[#351E28]/10 space-y-3 bg-white/60">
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

          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="flex items-center justify-center gap-1.5 py-2 px-2 text-xs text-[#351E28]/70 hover:text-[#351E28] hover:bg-[#351E28]/5 rounded-xl border border-[#351E28]/10 transition-colors"
            >
              <span className="truncate">{t.header.viewStorefront}</span>
              <ExternalLink className="w-3 h-3 text-[#351E28]/50 shrink-0" />
            </Link>

            <button
              type="button"
              onClick={onLogout}
              disabled={loggingOut}
              className="flex items-center justify-center gap-1.5 py-2 px-2 text-xs text-red-700 bg-red-50/60 hover:bg-red-100/60 rounded-xl border border-red-200/50 transition-colors disabled:opacity-50"
            >
              <LogOut className="w-3 h-3 shrink-0" />
              <span className="truncate">
                {loggingOut ? t.header.loggingOut : t.header.logout}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
