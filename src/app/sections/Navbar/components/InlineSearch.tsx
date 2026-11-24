"use client";

import { Search, X, Loader2 } from "lucide-react";
import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { useProductSearch, SearchProduct } from "@/hooks/useProductSearch";
import { useLanguage } from "../providers/LanguageProvider";
import { useCountryCurrency } from "../providers/CountryCurrencyProvider";
import { translations } from "@/lib/translations";
import { calculateProductDiscount } from "@/lib/discountUtils";

interface InlineSearchProps {
  onClose: () => void;
}

export function InlineSearch({ onClose }: InlineSearchProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const { query, setQuery, results, loading, error, hasSearched, clearSearch } = useProductSearch();
  const { currentLanguage } = useLanguage();
  const { convertPrice, formatPrice } = useCountryCurrency();
  const isAr = currentLanguage.code === "ar";
  const t = translations[currentLanguage.code as keyof typeof translations] || translations.en;

  useEffect(() => {
    // Focus input on mount
    inputRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);

  const getProductName = (prod: SearchProduct) => {
    const lang = currentLanguage.code;
    if (lang === "ar") return prod.name_ar || prod.name_en;
    if (lang === "tr") return prod.name_tr || prod.name_en;
    return prod.name_en;
  };

  const handleClose = () => {
    clearSearch();
    onClose();
  };

  return (
    <div ref={containerRef} className="relative">
      <motion.div
        initial={{ width: 40, opacity: 0 }}
        animate={{ width: 280, opacity: 1 }}
        exit={{ width: 40, opacity: 0 }}
        transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
        className="relative flex items-center h-8 bg-transparent border border-[#FFFFF4]/20 focus-within:border-[#FFFFF4]/50 px-2.5 transition-colors duration-300 rounded-none w-[280px]"
      >
        {/* Left Search / Loading Icon */}
        {loading ? (
          <Loader2 className="w-3.5 h-3.5 text-[#B99558] mr-2 flex-shrink-0 animate-spin" strokeWidth={1.5} />
        ) : (
          <Search className="w-3.5 h-3.5 text-[#FFFFF4]/60 mr-2 flex-shrink-0" strokeWidth={1.5} />
        )}

        {/* Search Input */}
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.search?.placeholder || "SEARCH..."}
          className="w-full text-[10px] bg-transparent border-none outline-none text-[#FFFFF4] placeholder:text-[#FFFFF4]/40 font-light tracking-[0.15em] uppercase"
          dir={isAr ? "rtl" : "ltr"}
        />

        {/* Right X Close Icon */}
        <button
          onClick={handleClose}
          aria-label="Close search"
          className="text-[#FFFFF4]/60 hover:text-[#FFFFF4] transition-colors duration-200 ml-2 flex-shrink-0 cursor-pointer outline-none p-0.5"
        >
          <X className="w-3.5 h-3.5" strokeWidth={1.5} />
        </button>
      </motion.div>

      {/* Results Dropdown Panel */}
      <AnimatePresence>
        {query.trim().length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className={`absolute top-full ${isAr ? "left-0" : "right-0"} mt-2 w-[320px] sm:w-[360px] bg-[#351E28] border border-[#FFFFF4]/15 shadow-2xl z-50 overflow-hidden`}
            dir={isAr ? "rtl" : "ltr"}
          >
            {/* Loading Indicator */}
            {loading && (
              <div className="p-5 text-center text-[11px] text-[#FFFFF4]/60 tracking-wider uppercase font-light animate-pulse flex items-center justify-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#B99558]" />
                <span>{t.search?.searching || "Searching..."}</span>
              </div>
            )}

            {/* Error Message */}
            {!loading && error && (
              <div className="p-4 text-center text-xs text-red-400 font-light">
                {error}
              </div>
            )}

            {/* Empty State */}
            {!loading && !error && hasSearched && results.length === 0 && (
              <div className="p-5 text-center text-[11px] text-[#FFFFF4]/60 tracking-wider uppercase font-light">
                {t.search?.noResults || "No products found."}
              </div>
            )}

            {/* Results List */}
            {!loading && results.length > 0 && (
              <div className="max-h-[380px] overflow-y-auto custom-scrollbar divide-y divide-[#FFFFF4]/10">
                {results.map((prod) => {
                  const discount = calculateProductDiscount(prod);
                  return (
                    <Link
                      key={prod.id}
                      href={`/products/${prod.slug}`}
                      onClick={handleClose}
                      className="flex items-center gap-3.5 p-3 hover:bg-[#FFFFF4]/5 transition-colors duration-200 group cursor-pointer"
                    >
                      <div className="relative aspect-[3/4] w-12 bg-neutral-900 border border-[#FFFFF4]/10 flex-shrink-0 overflow-hidden">
                        {prod.image_url ? (
                          <Image
                            src={prod.image_url}
                            alt={getProductName(prod)}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="text-[7px] text-[#FFFFF4]/30 flex items-center justify-center h-full">
                            NO IMAGE
                          </div>
                        )}
                        {discount.hasDiscount && (
                          <span className="absolute top-1 left-1 bg-[#351E28] text-[#FFFFF4] text-[8px] px-1 py-0.2 font-light">
                            -{discount.discountPercentage}%
                          </span>
                        )}
                      </div>
                      <div className="flex-grow min-w-0 flex flex-col gap-0.5">
                        <h4 className="text-xs font-light text-[#FFFFF4] uppercase tracking-wider truncate group-hover:text-[#B99558] transition-colors leading-tight">
                          {getProductName(prod)}
                        </h4>
                        <div className="flex items-center gap-2 flex-wrap">
                          {discount.hasDiscount ? (
                            <>
                              <span className="text-[11px] text-[#B99558] font-medium">
                                {formatPrice(convertPrice(discount.effectivePrice, "TRY"))}
                              </span>
                              <span className="text-[10px] text-[#FFFFF4]/40 line-through">
                                {formatPrice(convertPrice(discount.originalPrice, "TRY"))}
                              </span>
                            </>
                          ) : (
                            <span className="text-[11px] text-[#B99558] font-light">
                              {formatPrice(convertPrice(prod.price, "TRY"))}
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
export default InlineSearch;
