"use client";

import { ShoppingBag, X, Plus, Minus, Trash2 } from "lucide-react";
import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "../providers/CartProvider";
import { useCountryCurrency } from "../providers/CountryCurrencyProvider";
import { useLanguage } from "../providers/LanguageProvider";
import { translations } from "@/lib/translations";

export function CartIcon() {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const { 
    cartItems, 
    removeFromCart, 
    updateQuantity, 
    cartCount, 
    cartSubtotalTry, 
    cartOriginalSubtotalTry,
    cartDiscountTotalTry,
    isCartOpen, 
    setIsCartOpen 
  } = useCart();
  const { currentCountry, convertPrice, formatPrice } = useCountryCurrency();
  const { currentLanguage } = useLanguage();

  // Load translations
  const t = translations[currentLanguage.code as keyof typeof translations] || translations.en;

  const handleOpen = () => setIsCartOpen(true);
  const handleClose = () => {
    setIsCartOpen(false);
    setTimeout(() => {
      triggerRef.current?.focus();
    }, 50);
  };

  // Keyboard navigation & scroll lock
  useEffect(() => {
    if (!isCartOpen) return;

    closeRef.current?.focus();
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCartOpen]);

  // Translate helper for item name
  const getItemName = (item: any) => {
    const code = currentLanguage.code;
    if (code === "ar") return item.nameAr;
    if (code === "tr") return item.nameTr;
    return item.nameEn;
  };

  return (
    <>
      <button
        ref={triggerRef}
        onClick={handleOpen}
        aria-label="Shopping cart"
        className="relative text-[#FFFFF4] hover:text-[#B99558] transition-colors duration-200 outline-none focus-visible:ring-1 focus-visible:ring-[#B99558]/50 p-1 flex items-center justify-center cursor-pointer"
      >
        <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
        {cartCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 bg-[#B99558] text-[#351E28] text-[8px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
            {cartCount}
          </span>
        )}
      </button>

      {/* Cart Drawer */}
      <AnimatePresence>
        {isCartOpen && (
          <div className="fixed inset-0 z-[100] flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Cart">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 bg-black/40"
              onClick={handleClose}
            />

            {/* Slide-out Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
              className="relative w-full max-w-md h-full bg-[#351E28] border-l border-[#FFFFF4]/10 p-6 md:p-8 flex flex-col shadow-2xl z-10 text-[#FFFFF4]"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-6 border-b border-[#FFFFF4]/10">
                <h2 className="text-xs font-normal tracking-[0.2em] text-[#FFFFF4] uppercase">
                  {t.cart.title} ({cartCount})
                </h2>
                <button
                  ref={closeRef}
                  onClick={handleClose}
                  aria-label="Close cart drawer"
                  className="text-[#FFFFF4] hover:text-[#B99558] transition-colors duration-200 outline-none focus-visible:ring-1 focus-visible:ring-[#B99558]/50 p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>

              {/* Body */}
              <div className="flex-grow overflow-y-auto py-4 custom-scrollbar">
                {cartItems.length === 0 ? (
                  <div className="py-32 text-center flex flex-col items-center justify-center gap-2">
                    <p className="text-xs font-light text-[#FFFFF4]/40 italic tracking-wider uppercase">
                      {t.cart.empty}
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-6">
                    {cartItems.map((item) => {
                      const convertedPrice = convertPrice(item.priceTry, "TRY");
                      return (
                        <div key={item.variantId} className="flex gap-4 border-b border-[#FFFFF4]/5 pb-4">
                          {/* Image */}
                          <div className="relative aspect-[3/4] w-20 flex-shrink-0 bg-[#FFFFF4]/5 border border-[#FFFFF4]/10">
                            {item.imageUrl ? (
                              <Image
                                src={item.imageUrl}
                                alt={getItemName(item)}
                                fill
                                className="object-cover"
                              />
                            ) : (
                              <div className="absolute inset-0 flex items-center justify-center text-[8px] text-[#FFFFF4]/30">
                                NO IMAGE
                              </div>
                            )}
                          </div>

                          {/* Info */}
                          <div className="flex-grow flex flex-col justify-between">
                            <div>
                              <h3 className="text-xs font-normal tracking-wide uppercase line-clamp-1">
                                {getItemName(item)}
                              </h3>
                              <p className="text-[10px] text-[#FFFFF4]/50 tracking-wider mt-1 uppercase">
                                {t.cart.color}: {item.colorName} / {t.cart.size}: {item.sizeName}
                              </p>
                              <div className="flex items-baseline gap-2 mt-2 flex-wrap">
                                <span className="text-xs font-light text-[#B99558]">
                                  {formatPrice(convertedPrice)}
                                </span>
                                {item.originalPriceTry && item.originalPriceTry > item.priceTry && (
                                  <>
                                    <span className="text-[10px] text-[#FFFFF4]/40 line-through">
                                      {formatPrice(convertPrice(item.originalPriceTry, "TRY"))}
                                    </span>
                                    {item.discountLabel && (
                                      <span className="text-[8px] uppercase tracking-wider text-[#B99558] border border-[#B99558]/30 px-1 py-0.2 rounded-[1px]">
                                        {item.discountLabel}
                                      </span>
                                    )}
                                  </>
                                )}
                              </div>
                            </div>

                            {/* Qty and Remove */}
                            <div className="flex items-center justify-between mt-2">
                              <div className="flex items-center border border-[#FFFFF4]/20">
                                <button
                                  onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                                  className="px-2 py-1 hover:text-[#B99558] transition-colors cursor-pointer"
                                  aria-label="Decrease quantity"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="px-2 text-xs font-light">{item.quantity}</span>
                                <button
                                  onClick={() => {
                                    const res = updateQuantity(item.variantId, item.quantity + 1);
                                    if (!res.success) {
                                      alert(res.message);
                                    }
                                  }}
                                  className="px-2 py-1 hover:text-[#B99558] transition-colors cursor-pointer"
                                  aria-label="Increase quantity"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              <button
                                onClick={() => removeFromCart(item.variantId)}
                                className="text-[#FFFFF4]/40 hover:text-red-400 p-1 cursor-pointer transition-colors"
                                aria-label="Remove item"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Footer (Subtotal and buttons) */}
              {cartItems.length > 0 && (
                <div className="pt-6 border-t border-[#FFFFF4]/10 flex flex-col gap-3">
                  {cartDiscountTotalTry > 0 && (
                    <div className="flex items-center justify-between text-xs tracking-wider">
                      <span className="uppercase font-light text-[#FFFFF4]/60">{t.cart.subtotal}</span>
                      <span className="font-light text-[#FFFFF4]/50 line-through">
                        {formatPrice(convertPrice(cartOriginalSubtotalTry, "TRY"))}
                      </span>
                    </div>
                  )}

                  {cartDiscountTotalTry > 0 && (
                    <div className="flex items-center justify-between text-xs tracking-wider text-emerald-400">
                      <span className="uppercase font-light">
                        {currentLanguage.code === "ar" ? "الخصم" : currentLanguage.code === "tr" ? "İndirim" : "Discount"}
                      </span>
                      <span className="font-light">
                        -{formatPrice(convertPrice(cartDiscountTotalTry, "TRY"))}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs tracking-wider">
                    <span className="uppercase font-light text-[#FFFFF4]/80">
                      {cartDiscountTotalTry > 0 ? (currentLanguage.code === "ar" ? "المجموع بعد الخصم" : currentLanguage.code === "tr" ? "İndirimli Ara Toplam" : "Total Subtotal") : t.cart.subtotal}
                    </span>
                    <span className="font-normal text-[#B99558]">
                      {formatPrice(convertPrice(cartSubtotalTry, "TRY"))}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2 mt-2">
                    <Link
                      href="/cart"
                      onClick={handleClose}
                      className="w-full text-center py-3 border border-[#FFFFF4]/20 hover:border-[#B99558] text-[10px] tracking-[0.2em] uppercase font-light transition-all duration-300 hover:text-[#B99558]"
                    >
                      {t.cart.title}
                    </Link>
                    <Link
                      href="/checkout"
                      onClick={handleClose}
                      className="w-full text-center py-3 bg-[#B99558] hover:bg-[#a38048] text-[#351E28] text-[10px] tracking-[0.2em] uppercase font-medium transition-all duration-300"
                    >
                      {t.cart.checkout}
                    </Link>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
export default CartIcon;
