"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Check } from "lucide-react";
import Navbar from "@/app/sections/Navbar";
import { useCart } from "@/app/sections/Navbar/providers/CartProvider";
import { useCountryCurrency } from "@/app/sections/Navbar/providers/CountryCurrencyProvider";
import { useLanguage } from "@/app/sections/Navbar/providers/LanguageProvider";
import { useShippingRate } from "@/hooks/useShippingRate";
import { translations } from "@/lib/translations";

export default function CheckoutPage() {
  const {
    cartItems,
    cartSubtotalTry,
    cartOriginalSubtotalTry,
    cartDiscountTotalTry,
    cartCount,
    clearCart,
  } = useCart();

  // Dynamic countries, currency converter, rates and loading are loaded directly from CountryCurrencyProvider
  const {
    currentCountry,
    countries,
    convertPrice,
    formatPrice,
    loadingRates
  } = useCountryCurrency();
  const { currentLanguage } = useLanguage();

  // Flat-rate shipping based on navbar-selected country
  const {
    shippingPrice,
    shippingCurrency,
    shippingPriceConverted,
    isShippingAvailable,
  } = useShippingRate();

  const isAr = currentLanguage.code === "ar";
  const t = translations[currentLanguage.code as keyof typeof translations] || translations.en;

  // Form Fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [addressCountryId, setAddressCountryId] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [stateProv, setStateProv] = useState("");
  const [postalCode, setPostalCode] = useState("");

  // Initialize checkout address country with current navbar country if not set
  useEffect(() => {
    if (!addressCountryId && currentCountry.id) {
      setAddressCountryId(currentCountry.id);
    }
  }, [currentCountry.id, addressCountryId]);

  // Statuses
  const [submitting, setSubmitting] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placedOrderNumber, setPlacedOrderNumber] = useState<string | null>(null);

  // Calculations
  const productSubtotalConverted = convertPrice(cartSubtotalTry, "TRY");
  const originalSubtotalConverted = convertPrice(cartOriginalSubtotalTry, "TRY");
  const discountTotalConverted = convertPrice(cartDiscountTotalTry, "TRY");
  const finalTotalConverted = productSubtotalConverted + (isShippingAvailable ? shippingPriceConverted : 0);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;
    if (!isShippingAvailable) {
      alert(t.checkout.shippingUnavailable);
      return;
    }

    setSubmitting(true);
    try {
      // Connect and save via secure server-side API route
      const selectedAddressCountry = countries.find((c) => c.id === addressCountryId)?.country || currentCountry.country;

      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fullName,
          email: email,
          phone: phone,
          country: selectedAddressCountry,
          address: address,
          city: city,
          state: stateProv || null,
          postalCode: postalCode,
          items: cartItems.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            quantity: item.quantity,
          })),
        }),
      });

      const responseData = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(responseData.error || "Failed to place order");
      }

      setPlacedOrderNumber(responseData.orderNumber || null);
      setOrderPlaced(true);
      clearCart();
    } catch (err: any) {
      console.error("Error saving customer checkout information to Supabase:", err);
      alert(currentLanguage.code === "ar"
        ? "فشل تقديم الطلب. يرجى التحقق من تفاصيل الإدخال والمحاولة مرة أخرى."
        : currentLanguage.code === "tr"
          ? "Sipariş verilemedi. Lütfen girdilerinizi kontrol edip tekrar deneyin."
          : err?.message || "Failed to place order. Please check your inputs and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const getItemName = (item: any) => {
    if (currentLanguage.code === "ar") return item.nameAr;
    if (currentLanguage.code === "tr") return item.nameTr;
    return item.nameEn;
  };

  if (orderPlaced) {
    return (
      <>
        <Navbar />
        <main className="bg-white min-h-screen text-[#351E28] font-sans pt-24 lg:pt-32 pb-16 flex items-center justify-center">
          <div className="max-w-md w-full px-6 text-center flex flex-col items-center gap-6">
            <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 mb-2">
              <Check className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-serif uppercase tracking-wider">
              {currentLanguage.code === "ar" ? "تم استلام طلبكِ!" : currentLanguage.code === "tr" ? "Siparişiniz Alındı!" : "Order Received!"}
            </h1>
            {placedOrderNumber && (
              <div className="bg-neutral-50 border border-neutral-200 px-5 py-3 rounded-[2px] flex flex-col items-center gap-1">
                <span className="text-[10px] uppercase tracking-widest text-neutral-400">
                  {currentLanguage.code === "ar" ? "رقم الطلب" : currentLanguage.code === "tr" ? "Sipariş Numarası" : "Order Number"}
                </span>
                <span className="font-mono text-sm sm:text-base font-semibold text-[#B99558] tracking-widest">
                  {placedOrderNumber}
                </span>
              </div>
            )}
            <p className="text-sm font-light text-neutral-500 leading-relaxed">
              {currentLanguage.code === "ar"
                ? "شكراً لتسوقكِ مع ريفا. تم استلام طلبكِ بنجاح وسوف نقوم بالتواصل معكِ قريباً."
                : currentLanguage.code === "tr"
                  ? "REVA'dan alışveriş yaptığınız için teşekkür ederiz. Siparişiniz başarıyla alındı ve yakında sizinle iletişime geçilecektir."
                  : "Thank you for shopping with REVA. Your order has been placed successfully and we will contact you shortly."}
            </p>
            <Link
              href="/"
              className="mt-4 border border-[#351E28] px-8 py-3.5 text-[10px] tracking-[0.2em] uppercase hover:bg-[#351E28] hover:text-[#FFFFF4] transition-all duration-300 font-light rounded-[2px]"
            >
              {t.common.backToHome}
            </Link>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="bg-white min-h-screen text-[#351E28] font-sans selection:bg-[#c9b8b0]/30 pt-24 lg:pt-32 pb-16" dir={isAr ? "rtl" : "ltr"}>
        <div className="w-full max-w-[1200px] mx-auto px-6 md:px-12">

          {/* Header */}
          <div className="border-b border-neutral-100 pb-6 mb-8">
            <h1 className="text-2xl lg:text-3xl font-serif font-extralight uppercase tracking-wider text-[#351E28]">
              {t.checkout.title}
            </h1>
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
                {t.common.backToHome}
              </Link>
            </div>
          ) : (
            <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">

              {/* Form Side (Customer & Address info) */}
              <div className="lg:col-span-7 flex flex-col gap-8">

                {/* Section 1: Customer Details */}
                <div className="flex flex-col gap-4">
                  <h2 className="text-xs font-normal tracking-[0.2em] uppercase text-neutral-400 border-b border-neutral-100 pb-2 mb-2">
                    {t.checkout.customerInfo}
                  </h2>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="fullName" className="text-[10px] uppercase tracking-wider text-neutral-500 font-light">
                      {t.checkout.fullName} *
                    </label>
                    <input
                      type="text"
                      id="fullName"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={t.checkout.fullName}
                      className="border border-neutral-200 focus:border-[#351E28] outline-none p-3 text-xs font-light tracking-wide rounded-[2px]"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="email" className="text-[10px] uppercase tracking-wider text-neutral-500 font-light">
                        {t.checkout.email} *
                      </label>
                      <input
                        type="email"
                        id="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="email@example.com"
                        className="border border-neutral-200 focus:border-[#351E28] outline-none p-3 text-xs font-light tracking-wide rounded-[2px]"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="phone" className="text-[10px] uppercase tracking-wider text-neutral-500 font-light">
                        {t.checkout.phone} *
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+90 555 123 4567"
                        className="border border-neutral-200 focus:border-[#351E28] outline-none p-3 text-xs font-light tracking-wide rounded-[2px]"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: Shipping Address */}
                <div className="flex flex-col gap-4">
                  <h2 className="text-xs font-normal tracking-[0.2em] uppercase text-neutral-400 border-b border-neutral-100 pb-2 mb-2">
                    {t.checkout.shippingAddress}
                  </h2>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="country" className="text-[10px] uppercase tracking-wider text-neutral-500 font-light">
                      {t.checkout.country} *
                    </label>
                    <select
                      id="country"
                      required
                      value={addressCountryId}
                      onChange={(e) => setAddressCountryId(e.target.value)}
                      className="border border-neutral-200 focus:border-[#351E28] outline-none p-3 text-xs font-light tracking-wide rounded-[2px] bg-white text-[#351E28]"
                    >
                      <option value="">{t.checkout.selectCountry}</option>
                      {loadingRates ? (
                        <option disabled>Loading...</option>
                      ) : (
                        countries.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.flag} {c.country}
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="address" className="text-[10px] uppercase tracking-wider text-neutral-500 font-light">
                      {t.checkout.address} *
                    </label>
                    <input
                      type="text"
                      id="address"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Street address, building number, apartment"
                      className="border border-neutral-200 focus:border-[#351E28] outline-none p-3 text-xs font-light tracking-wide rounded-[2px]"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="city" className="text-[10px] uppercase tracking-wider text-neutral-500 font-light">
                        {t.checkout.city} *
                      </label>
                      <input
                        type="text"
                        id="city"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="City"
                        className="border border-neutral-200 focus:border-[#351E28] outline-none p-3 text-xs font-light tracking-wide rounded-[2px]"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="state" className="text-[10px] uppercase tracking-wider text-neutral-500 font-light">
                        {t.checkout.state}
                      </label>
                      <input
                        type="text"
                        id="state"
                        value={stateProv}
                        onChange={(e) => setStateProv(e.target.value)}
                        placeholder="State / Province"
                        className="border border-neutral-200 focus:border-[#351E28] outline-none p-3 text-xs font-light tracking-wide rounded-[2px]"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="postal" className="text-[10px] uppercase tracking-wider text-neutral-500 font-light">
                        {t.checkout.postalCode} *
                      </label>
                      <input
                        type="text"
                        id="postal"
                        required
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        placeholder="Postal Code"
                        className="border border-neutral-200 focus:border-[#351E28] outline-none p-3 text-xs font-light tracking-wide rounded-[2px]"
                      />
                    </div>
                  </div>
                </div>

              </div>

              {/* Order Summary Card Side */}
              <div className="lg:col-span-5 bg-neutral-50/50 border border-neutral-100 p-6 md:p-8 flex flex-col gap-6 rounded-[2px]">
                <h2 className="text-xs font-normal tracking-[0.2em] uppercase text-[#351E28] border-b border-neutral-100 pb-3">
                  {t.checkout.orderSummary}
                </h2>

                {/* Items List */}
                <div className="flex flex-col gap-5 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                  {cartItems.map((item) => {
                    const priceConverted = convertPrice(item.priceTry, "TRY");
                    return (
                      <div key={item.variantId} className="flex gap-4 items-start border-b border-neutral-100/50 pb-4 last:border-b-0">
                        <div className="relative aspect-[3/4] w-14 bg-neutral-50 border border-neutral-100 flex-shrink-0">
                          {item.imageUrl && (
                            <Image
                              src={item.imageUrl}
                              alt={getItemName(item)}
                              fill
                              className="object-cover"
                            />
                          )}
                        </div>
                        <div className="flex-grow min-w-0 flex flex-col gap-0.5">
                          <h4 className="text-[11px] font-normal uppercase truncate leading-tight text-[#351E28]">
                            {getItemName(item)}
                          </h4>
                          <p className="text-[9px] text-neutral-400 uppercase">
                            {t.cart.color}: {item.colorName} / {t.cart.size}: {item.sizeName}
                          </p>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-[#351E28]/70 mt-1">
                              {t.cart.quantity}: {item.quantity}
                            </span>
                            {item.discountLabel && (
                              <span className="text-[8px] uppercase tracking-wider text-[#B99558] border border-[#B99558]/30 px-1 rounded-[1px] mt-1">
                                {item.discountLabel}
                              </span>
                            )}
                          </div>
                          <div className="flex items-baseline gap-1.5 mt-0.5">
                            <span className="text-[9px] text-neutral-400 italic">
                              {formatPrice(priceConverted)} {currentLanguage.code === "ar" ? "لكل قطعة" : currentLanguage.code === "tr" ? "adet" : "each"}
                            </span>
                            {item.originalPriceTry && item.originalPriceTry > item.priceTry && (
                              <span className="text-[9px] text-neutral-400 line-through">
                                {formatPrice(convertPrice(item.originalPriceTry, "TRY"))}
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="text-xs font-medium whitespace-nowrap text-[#351E28]">
                          {formatPrice(priceConverted * item.quantity)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="h-[1px] bg-neutral-100" />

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

                {/* Internal Original Currency Details for Revalidation */}
                {isShippingAvailable && (
                  <div className="text-[9px] font-light text-neutral-400 leading-tight bg-neutral-100/50 p-3 rounded-[2px] border border-neutral-100 flex flex-col gap-1">
                    <span className="font-normal uppercase tracking-wider text-[8px] mb-1">
                      {currentLanguage.code === "ar" ? "تفاصيل الطلب الأصلية" : currentLanguage.code === "tr" ? "Orijinal Sipariş Detayları" : "Original Order Details"}
                    </span>
                    <span>Subtotal: {cartSubtotalTry} TRY</span>
                    {cartDiscountTotalTry > 0 && (
                      <span>Discount: {cartDiscountTotalTry} TRY</span>
                    )}
                    <span>Shipping Amount: {shippingPrice} {shippingCurrency}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || cartItems.length === 0 || !isShippingAvailable}
                  className={`w-full py-4 text-[10px] tracking-[0.2em] uppercase font-light transition-all duration-500 rounded-[2px] ${submitting || cartItems.length === 0 || !isShippingAvailable
                    ? "bg-neutral-100 text-neutral-400 cursor-not-allowed"
                    : "bg-[#351E28] text-[#FFFFF4] hover:bg-[#B99558] cursor-pointer"
                    }`}
                >
                  {submitting ? t.common.loading : t.checkout.placeOrder}
                </button>
              </div>

            </form>
          )}
        </div>
      </main>
    </>
  );
}
