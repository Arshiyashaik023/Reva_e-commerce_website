"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Minus, Trash2, ArrowLeft } from "lucide-react";
import Navbar from "@/app/sections/Navbar";
import { useCart } from "@/app/sections/Navbar/providers/CartProvider";
import { useCountryCurrency } from "@/app/sections/Navbar/providers/CountryCurrencyProvider";
import { useLanguage } from "@/app/sections/Navbar/providers/LanguageProvider";
import { useShippingRate } from "@/hooks/useShippingRate";
import { translations } from "@/lib/translations";

export default function CartPage() {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    cartSubtotalTry,
    cartOriginalSubtotalTry,
    cartDiscountTotalTry,
    cartCount,
  } = useCart();
  const { currentCountry, convertPrice, formatPrice } = useCountryCurrency();
  const { currentLanguage } = useLanguage();

  // Flat-rate shipping based on navbar-selected country
  const {
    shippingPriceConverted,
    isShippingAvailable,
  } = useShippingRate();

  const isAr = currentLanguage.code === "ar";
  const t = translations[currentLanguage.code as keyof typeof translations] || translations.en;

  const productSubtotalConverted = convertPrice(cartSubtotalTry, "TRY");
  const originalSubtotalConverted = convertPrice(cartOriginalSubtotalTry, "TRY");
  const discountTotalConverted = convertPrice(cartDiscountTotalTry, "TRY");
  const finalTotalConverted = productSubtotalConverted + (isShippingAvailable ? shippingPriceConverted : 0);

  const getItemName = (item: any) => {
    if (currentLanguage.code === "ar") return item.nameAr;
    if (currentLanguage.code === "tr") return item.nameTr;
    return item.nameEn;
  };

  return (
    <>
      <Navbar />
      <main className="bg-white min-h-screen text-[#351E28] font-sans selection:bg-[#c9b8b0]/30 pt-24 lg:pt-32 pb-16" dir={isAr ? "rtl" : "ltr"}>
        <div className="w-full max-w-[1200px] mx-auto px-6 md:px-12">
          
          {/* Header */}
          <div className="border-b border-neutral-100 pb-6 mb-8 flex flex-col md:flex-row md:items-baseline md:justify-between gap-4">
            <h1 className="text-2xl lg:text-3xl font-serif font-extralight uppercase tracking-wider text-[#351E28]">
              {t.cart.title}
            </h1>
            <span className="text-xs font-light text-neutral-400 uppercase tracking-widest">
              {cartCount} {cartCount === 1 ? (isAr ? "قطعة" : "item") : (isAr ? "قطع" : "items")}
            </span>
          </div>

          {cartItems.length === 0 ? (
            <div className="text-center py-20 flex flex-col items-center justify-center gap-6">
              <p className="text-sm font-light text-neutral-400 italic tracking-wider uppercase">
                {t.cart.empty}
              </p>
              <Link
                href="/"
                className="border border-[#351E28] px-8 py-3.5 text-[10px] tracking-[0.2em] uppercase hover:bg-[#351E28] hover:text-[#FFFFF4] transition-all duration-300 font-light"
              >
                {t.cart.continueShopping || "Continue Shopping"}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              {/* Items List */}
              <div className="lg:col-span-8 flex flex-col gap-6">
                <div className="hidden md:grid grid-cols-12 text-[10px] font-normal tracking-[0.2em] uppercase text-neutral-400 pb-3 border-b border-neutral-100">
                  <div className="col-span-6">{t.cart.item}</div>
                  <div className="col-span-2 text-center">{t.cart.price}</div>
                  <div className="col-span-2 text-center">{t.cart.quantity}</div>
                  <div className="col-span-2 text-right">{t.cart.total}</div>
                </div>

                {cartItems.map((item) => {
                  const unitPriceConverted = convertPrice(item.priceTry, "TRY");
                  const lineTotalConverted = convertPrice(item.priceTry * item.quantity, "TRY");

                  return (
                    <div
                      key={item.variantId}
                      className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center border-b border-neutral-100 pb-6 last:border-b-0"
                    >
                      {/* Product Detail */}
                      <div className="col-span-6 flex gap-4">
                        <div className="relative aspect-[3/4] w-20 md:w-24 bg-neutral-50 border border-neutral-100 flex-shrink-0">
                          {item.imageUrl ? (
                            <Image
                              src={item.imageUrl}
                              alt={getItemName(item)}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="absolute inset-0 flex items-center justify-center text-[10px] text-neutral-300">
                              NO IMAGE
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col justify-between py-1">
                          <div>
                            <Link href={`/products/${item.slug}`} className="text-xs sm:text-sm font-light uppercase hover:text-[#B99558] transition-colors leading-relaxed">
                              {getItemName(item)}
                            </Link>
                            <p className="text-[10px] text-neutral-400 tracking-wider uppercase mt-1">
                              {t.cart.color}: {item.colorName} / {t.cart.size}: {item.sizeName}
                            </p>
                          </div>
                          
                          {/* Mobile Action Controls */}
                          <div className="flex items-center gap-4 md:hidden mt-3">
                            <div className="flex items-center border border-neutral-200">
                              <button
                                onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                                className="px-2 py-1 hover:text-[#B99558] transition-colors cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="px-3 text-xs font-light">{item.quantity}</span>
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
                              className="text-neutral-400 hover:text-red-500 p-1 cursor-pointer transition-colors"
                              aria-label="Remove item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Desktop Price */}
                      <div className="hidden md:flex col-span-2 flex-col items-center justify-center text-xs font-light">
                        <span>{formatPrice(unitPriceConverted)}</span>
                        {item.originalPriceTry && item.originalPriceTry > item.priceTry && (
                          <div className="flex items-center gap-1 mt-0.5">
                            <span className="text-[10px] text-neutral-400 line-through">
                              {formatPrice(convertPrice(item.originalPriceTry, "TRY"))}
                            </span>
                            {item.discountLabel && (
                              <span className="text-[8px] uppercase tracking-wider text-[#B99558] border border-[#B99558]/30 px-1 rounded-[1px]">
                                {item.discountLabel}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Desktop Qty */}
                      <div className="hidden md:flex col-span-2 justify-center">
                        <div className="flex items-center border border-neutral-200 bg-white">
                          <button
                            onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                            className="px-2 py-1.5 hover:text-[#B99558] transition-colors cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-3 text-xs font-light">{item.quantity}</span>
                          <button
                            onClick={() => {
                              const res = updateQuantity(item.variantId, item.quantity + 1);
                              if (!res.success) {
                                alert(res.message);
                              }
                            }}
                            className="px-2 py-1.5 hover:text-[#B99558] transition-colors cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Desktop Total and Remove */}
                      <div className="hidden md:flex col-span-2 flex-col items-end gap-2 py-1">
                        <span className="text-xs font-medium text-[#351E28]">
                          {formatPrice(lineTotalConverted)}
                        </span>
                        <button
                          onClick={() => removeFromCart(item.variantId)}
                          className="text-neutral-400 hover:text-red-500 p-1 cursor-pointer transition-colors"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Mobile Pricing Details */}
                      <div className="flex justify-between items-baseline md:hidden mt-2 border-t border-neutral-50 pt-2 text-xs">
                        <div className="flex items-baseline gap-2">
                          <span className="text-neutral-400 font-light">{t.cart.price}: {formatPrice(unitPriceConverted)}</span>
                          {item.originalPriceTry && item.originalPriceTry > item.priceTry && (
                            <span className="text-[10px] text-neutral-400 line-through">
                              {formatPrice(convertPrice(item.originalPriceTry, "TRY"))}
                            </span>
                          )}
                        </div>
                        <span className="font-semibold text-[#351E28]">{t.cart.total}: {formatPrice(lineTotalConverted)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Order Summary Side Card */}
              <div className="lg:col-span-4 bg-neutral-50/50 border border-neutral-100 p-6 md:p-8 flex flex-col gap-6 rounded-[2px]">
                <h2 className="text-xs font-normal tracking-[0.2em] uppercase text-[#351E28] border-b border-neutral-100 pb-3">
                  {t.checkout.orderSummary}
                </h2>
                
                {/* Summary Lines */}
                <div className="flex flex-col gap-3 text-xs tracking-wider">
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-500 font-light uppercase">{t.cart.subtotal}</span>
                    <span className={`font-light ${discountTotalConverted > 0 ? "line-through text-neutral-400" : ""}`}>
                      {formatPrice(discountTotalConverted > 0 ? originalSubtotalConverted : productSubtotalConverted)}
                    </span>
                  </div>

                  {discountTotalConverted > 0 && (
                    <div className="flex justify-between items-center text-emerald-600">
                      <span className="font-light uppercase">
                        {currentLanguage.code === "ar" ? "الخصم" : currentLanguage.code === "tr" ? "İndirim" : "Discount"}
                      </span>
                      <span className="font-light">-{formatPrice(discountTotalConverted)}</span>
                    </div>
                  )}

                  {discountTotalConverted > 0 && (
                    <div className="flex justify-between items-center">
                      <span className="text-neutral-600 font-light uppercase">
                        {currentLanguage.code === "ar" ? "المجموع بعد الخصم" : currentLanguage.code === "tr" ? "İndirimli Ara Toplam" : "Discounted Subtotal"}
                      </span>
                      <span className="font-medium text-[#351E28]">{formatPrice(productSubtotalConverted)}</span>
                    </div>
                  )}

                  <div className="flex justify-between items-center">
                    <span className="text-neutral-500 font-light uppercase">{t.checkout.shipping}</span>
                    <span className="font-light">
                      {!currentCountry.id ? (
                        <span className="text-neutral-400 italic text-[10px]">
                          {currentLanguage.code === "ar" ? "اختر البلد أولاً" : currentLanguage.code === "tr" ? "Önce ülke seçin" : "Select country first"}
                        </span>
                      ) : isShippingAvailable ? (
                        formatPrice(shippingPriceConverted)
                      ) : (
                        <span className="text-red-500 text-[10px] font-medium">
                          {t.checkout.shippingUnavailable}
                        </span>
                      )}
                    </span>
                  </div>
                </div>

                <div className="h-[1px] bg-neutral-100" />

                {/* Final Total */}
                <div className="flex justify-between items-baseline text-xs tracking-wider">
                  <span className="text-neutral-500 font-normal uppercase">{t.checkout.finalTotal}</span>
                  <span className="text-base font-medium text-[#B99558]">
                    {isShippingAvailable ? formatPrice(finalTotalConverted) : "—"}
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  <Link
                    href={isShippingAvailable ? "/checkout" : "#"}
                    onClick={(e) => {
                      if (!isShippingAvailable) {
                        e.preventDefault();
                        alert(t.checkout.shippingUnavailable);
                      }
                    }}
                    className={`w-full text-center py-4 text-[10px] tracking-[0.2em] uppercase font-light transition-all duration-500 rounded-[2px] ${
                      !isShippingAvailable
                        ? "bg-neutral-100 text-neutral-400 cursor-not-allowed"
                        : "bg-[#351E28] hover:bg-[#B99558] text-[#FFFFF4]"
                    }`}
                  >
                    {t.cart.checkout}
                  </Link>
                  <Link
                    href="/"
                    className="w-full text-center py-4 border border-neutral-200 hover:border-[#351E28] hover:text-[#351E28] text-[10px] tracking-[0.2em] uppercase font-light text-neutral-400 transition-all duration-300 rounded-[2px] flex items-center justify-center gap-2"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    {t.cart.continueShopping || "Continue Shopping"}
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
