"use client";

import Link from "next/link";
import React, { useState, useRef, useEffect } from "react";
import { useLanguage } from "../providers/LanguageProvider";
import { translations } from "@/lib/translations";
import { useStorefrontCategories } from "@/hooks/useStorefrontCategories";
import { getCategoryDisplayName } from "@/lib/categoryUtils";
import { ChevronDown } from "lucide-react";

export function NavLinks() {
  const { currentLanguage } = useLanguage();
  const t = translations[currentLanguage.code as keyof typeof translations] || translations.en;
  const isAr = currentLanguage.code === "ar";

  const { categories, loading } = useStorefrontCategories();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsDropdownOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsDropdownOpen(false);
    }, 150);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleHomeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (window.location.pathname === "/") {
      e.preventDefault();
      const heroSection = document.getElementById("hero");
      if (heroSection) {
        heroSection.scrollIntoView({ behavior: "smooth" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  };

  const allCategoriesText = isAr
    ? "جميع الفئات ←"
    : currentLanguage.code === "tr"
      ? "Tüm Kategoriler →"
      : "View All Categories →";

  return (
    <nav className="hidden lg:flex items-center gap-8 xl:gap-12" aria-label="Primary Navigation">
      <Link
        href="/"
        onClick={handleHomeClick}
        className="relative text-[11px] xl:text-[12px] font-light tracking-[0.25em] text-[#FFFFF4] uppercase transition-colors duration-300 hover:text-[#FFFFF4]/90 outline-none focus-visible:ring-1 focus-visible:ring-[#B99558]/50 p-1
          after:absolute after:bottom-[-2px] after:left-0 after:w-full after:h-[1px] after:bg-[#FFFFF4] after:origin-center after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-400 after:ease-[cubic-bezier(0.4,0,0.2,1)]"
      >
        {t.nav.home}
      </Link>
      <Link
        href="/products"
        className="relative text-[11px] xl:text-[12px] font-light tracking-[0.25em] text-[#FFFFF4] uppercase transition-colors duration-300 hover:text-[#FFFFF4]/90 outline-none focus-visible:ring-1 focus-visible:ring-[#B99558]/50 p-1
          after:absolute after:bottom-[-2px] after:left-0 after:w-full after:h-[1px] after:bg-[#FFFFF4] after:origin-center after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-400 after:ease-[cubic-bezier(0.4,0,0.2,1)]"
      >
        {t.nav.shopAll || "Shop All"}
      </Link>

      {/* Categories with luxury dropdown */}
      <div
        ref={dropdownRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="relative"
      >
        <Link
          href="/categories"
          className="relative inline-flex items-center gap-1 text-[11px] xl:text-[12px] font-light tracking-[0.25em] text-[#FFFFF4] uppercase transition-colors duration-300 hover:text-[#FFFFF4]/90 outline-none focus-visible:ring-1 focus-visible:ring-[#B99558]/50 p-1
            after:absolute after:bottom-[-2px] after:left-0 after:w-full after:h-[1px] after:bg-[#FFFFF4] after:origin-center after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-400 after:ease-[cubic-bezier(0.4,0,0.2,1)]"
          aria-expanded={isDropdownOpen}
        >
          <span>{t.nav.categories || "Categories"}</span>
          <ChevronDown
            className={`w-3 h-3 text-[#FFFFF4]/70 transition-transform duration-200 ${
              isDropdownOpen ? "rotate-180" : ""
            }`}
          />
        </Link>

        {/* Dropdown Menu */}
        {isDropdownOpen && categories.length > 0 && (
          <div
            className={`absolute top-full ${
              isAr ? "right-0" : "left-0"
            } mt-2 w-[440px] bg-[#351E28] border border-[#B99558]/30 shadow-2xl rounded-[2px] p-4 z-50 animate-in fade-in slide-in-from-top-1 duration-200`}
            dir={isAr ? "rtl" : "ltr"}
          >
            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 max-h-[60vh] overflow-y-auto custom-scrollbar p-1">
              {categories.map((cat) => {
                const displayName = getCategoryDisplayName(cat, currentLanguage.code, cat.slug);
                return (
                  <Link
                    key={cat.id}
                    href={`/category/${cat.slug}`}
                    onClick={() => setIsDropdownOpen(false)}
                    className="text-xs font-light text-[#FFFFF4]/90 hover:text-[#B99558] hover:bg-[#FFFFF4]/5 px-2.5 py-1.5 rounded-[2px] transition-colors line-clamp-1"
                  >
                    {displayName}
                  </Link>
                );
              })}
            </div>

            <div className="mt-3 pt-3 border-t border-[#FFFFF4]/10 flex items-center justify-between px-2">
              <Link
                href="/categories"
                onClick={() => setIsDropdownOpen(false)}
                className="text-[11px] font-normal tracking-[0.15em] text-[#B99558] hover:text-[#FFFFF4] uppercase transition-colors"
              >
                {allCategoriesText}
              </Link>
              <span className="text-[10px] text-[#FFFFF4]/40 uppercase tracking-widest font-light">
                {categories.length} {isAr ? "فئات" : "Categories"}
              </span>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
