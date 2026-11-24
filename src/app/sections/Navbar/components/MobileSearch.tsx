"use client";

import React, { useRef, useEffect } from "react";
import { Search, X, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { useProductSearch, SearchProduct } from "@/hooks/useProductSearch";
import { useLanguage } from "../providers/LanguageProvider";
import { useCountryCurrency } from "../providers/CountryCurrencyProvider";
import { translations } from "@/lib/translations";
import { calculateProductDiscount } from "@/lib/discountUtils";

interface MobileSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MobileSearch({ isOpen, onClose }: MobileSearchProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { query, setQuery, results, loading, error, hasSearched, clearSearch } = useProductSearch();
  const { currentLanguage } = useLanguage();
  const { convertPrice, formatPrice } = useCountryCurrency();
  const isAr = currentLanguage.code === "ar";
  const t = translations[currentLanguage.code as keyof typeof translations] || translations.en;

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    } else {
      clearSearch();
    }
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node) &&
        isOpen
      ) {
        handleClose();
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const handleClose = () => {
    clearSearch();
    onClose();
  };

  const getProductName = (prod: SearchProduct) => {
    const lang = currentLanguage.code;
    if (lang === "ar") return prod.name_ar || prod.name_en;
    if (lang === "tr") return prod.name_tr || prod.name_en;
    return prod.name_en;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={containerRef}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          className="absolute top-full left-0 right-0 z-40 bg-[#351E28] border-b border-[#FFFFF4]/10 shadow-2xl flex flex-col overflow-hidden"
          dir={isAr ? "rtl" : "ltr"}
        >
          {/* Input Bar */}
          <div className="px-4 py-3 border-b border-[#FFFFF4]/5">
            <div className="relative flex items-center w-full h-10 border border-[#FFFFF4]/20 focus-within:border-[#FFFFF4]/50 px-3 transition-colors duration-300">
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 text-[#B99558] mr-2 flex-shrink-0 animate-spin" strokeWidth={1.5} />
              ) : (
                <Search className="w-3.5 h-3.5 text-[#FFFFF4]/60 mr-2 flex-shrink-0" strokeWidth={1.5} />
              )}
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.search?.placeholder || "SEARCH..."}
                className="w-full text-xs bg-transparent border-none outline-none text-[#FFFFF4] placeholder:text-[#FFFFF4]/40 font-light tracking-[0.15em] uppercase"
              />
              <button
                onClick={handleClose}
                aria-label="Close search"
                className="text-[#FFFFF4]/60 hover:text-[#FFFFF4] p-1 ml-2 flex-shrink-0 cursor-pointer outline-none"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {/* Results Area */}
          {query.trim().length > 0 && (
            <div className="max-h-[60vh] overflow-y-auto custom-scrollbar">
              {/* Loading State */}
              {loading && (
                <div className="p-6 text-center text-xs text-[#FFFFF4]/60 tracking-wider uppercase font-light animate-pulse flex items-center justify-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#B99558]" />
                  <span>{t.search?.searching || "Searching products..."}</span>
                </div>
              )}

              {/* Error State */}
              {!loading && error && (
                <div className="p-4 text-center text-xs text-red-400 font-light">
                  {error}
                </div>
              )}

              {/* Empty Results */}
              {!loading && !error && hasSearched && results.length === 0 && (
                <div className="p-6 text-center text-xs text-[#FFFFF4]/60 tracking-wider uppercase font-light">
                  {t.search?.noResults || "No products found."}
                </div>
              )}

              {/* Results List */}
              {!loading && results.length > 0 && (
                <div className="divide-y divide-[#FFFFF4]/10 p-2">
                  {results.map((prod) => {
                    const discount = calculateProductDiscount(prod);
                    return (
                      <Link
                        key={prod.id}
                        href={`/products/${prod.slug}`}
                        onClick={handleClose}
                        className="flex items-center gap-3.5 p-2.5 hover:bg-[#FFFFF4]/5 transition-colors duration-200 group cursor-pointer"
                      >
                        <div className="relative aspect-[3/4] w-12 bg-neutral-900 border border-[#FFFFF4]/10 flex-shrink-0 overflow-hidden">
                          {prod.image_url ? (
                            <Image
                              src={prod.image_url}
                              alt={getProductName(prod)}
                              fill
                              className="object-cover"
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
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
export default MobileSearch;

