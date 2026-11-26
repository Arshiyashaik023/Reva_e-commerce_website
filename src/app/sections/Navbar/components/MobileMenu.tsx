"use client";

import React, { useRef, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "../providers/LanguageProvider";
import { translations } from "@/lib/translations";
import { useStorefrontCategories } from "@/hooks/useStorefrontCategories";
import { getCategoryDisplayName } from "@/lib/categoryUtils";
import { ChevronRight, ChevronLeft } from "lucide-react";

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MobileMenu({ isOpen, onClose }: MobileMenuProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { currentLanguage } = useLanguage();
  const t = translations[currentLanguage.code as keyof typeof translations] || translations.en;
  const isAr = currentLanguage.code === "ar";

  const { categories, loading } = useStorefrontCategories();

  // Escape key handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node) &&
        isOpen
      ) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose]);

  const ArrowIcon = isAr ? ChevronLeft : ChevronRight;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={containerRef}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          className="absolute top-full left-0 right-0 z-40 bg-[#351E28] border-b border-[#FFFFF4]/10 shadow-2xl flex flex-col overflow-hidden max-h-[80vh]"
          dir={isAr ? "rtl" : "ltr"}
        >
          <div className="overflow-y-auto custom-scrollbar p-6 space-y-6">
            {/* Primary Navigation Links */}
            <nav className="flex flex-col space-y-3 pb-4 border-b border-[#FFFFF4]/10">
              <Link
                href="/"
                onClick={onClose}
                className="text-sm uppercase tracking-[0.2em] font-light text-[#FFFFF4] hover:text-[#B99558] py-1 transition-colors"
              >
                {t.nav.home}
              </Link>
              <Link
                href="/products"
                onClick={onClose}
                className="text-sm uppercase tracking-[0.2em] font-light text-[#FFFFF4] hover:text-[#B99558] py-1 transition-colors"
              >
                {t.nav.shopAll || "Shop All"}
              </Link>
              <Link
                href="/categories"
                onClick={onClose}
                className="text-sm uppercase tracking-[0.2em] font-medium text-[#B99558] hover:text-[#FFFFF4] py-1 transition-colors flex items-center justify-between"
              >
                <span>{t.nav.categories || "Categories"}</span>
                <ArrowIcon className="w-4 h-4 opacity-70" />
              </Link>
            </nav>

            {/* Active Categories Sub-Menu */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] uppercase tracking-widest text-[#FFFFF4]/50 font-light">
                  {isAr ? "تصفح الفئات" : currentLanguage.code === "tr" ? "Kategorilere Göz At" : "Browse Categories"}
                </span>
                <span className="text-[10px] text-[#B99558] font-light">
                  {categories.length} {isAr ? "فئات" : "Categories"}
                </span>
              </div>

              {loading ? (
                <div className="space-y-2 py-2">
                  {[1, 2, 3, 4].map((n) => (
                    <div key={n} className="h-6 bg-[#FFFFF4]/5 animate-pulse rounded" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {categories.map((cat) => {
                    const displayName = getCategoryDisplayName(cat, currentLanguage.code, cat.slug);
                    return (
                      <Link
                        key={cat.id}
                        href={`/category/${cat.slug}`}
                        onClick={onClose}
                        className="text-xs font-light text-[#FFFFF4]/80 hover:text-[#FFFFF4] hover:bg-[#FFFFF4]/5 px-3 py-2 rounded-[2px] transition-colors flex items-center justify-between"
                      >
                        <span className="truncate">{displayName}</span>
                        <ArrowIcon className="w-3 h-3 text-[#B99558]/60" />
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default MobileMenu;
