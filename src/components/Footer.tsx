"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useLanguage } from "@/app/sections/Navbar/providers/LanguageProvider";
import { translations } from "@/lib/translations";

export default function Footer() {
  const { currentLanguage } = useLanguage();
  const lang = currentLanguage.code;
  const t = translations[lang] || translations.en;

  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "subscribing" | "success" | "error" | "duplicate">("idle");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail) return;

    setStatus("subscribing");

    try {
      const { supabase } = await import("@/lib/supabase");
      const { error } = await supabase.from("newsletter_subscribers").insert([
        {
          email: cleanEmail,
        },
      ]);

      if (error) {
        console.error("Supabase error subscribing to newsletter:", error);
        if (error.code === "23505") { // Unique constraint violation code
          setStatus("duplicate");
        } else {
          setStatus("error");
        }
      } else {
        setStatus("success");
        setEmail("");
        setTimeout(() => setStatus("idle"), 5000);
      }
    } catch (err) {
      console.error("Error subscribing to newsletter:", err);
      setStatus("error");
    }
  };

  return (
    <footer className="bg-[#351e28] text-[#f5f5f5] py-16 lg:py-20 border-t border-[#f5f5f5]/5">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Desktop: 4 columns | Tablet: Stacked with link cols side-by-side | Mobile: Single column */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8">

          {/* Column 1: Brand Identity (~30% width: 4 out of 12 cols on desktop) */}
          <div className="lg:col-span-4 flex flex-col items-start">
            <Link href="/" className="inline-block mb-6">
              <Image
                src="/images/reva-logo-crop.png"
                alt="REVA Logo"
                width={180}
                height={50}
                className="object-contain max-h-[50px] w-auto"
                priority
              />
            </Link>
            <p className="text-[14px] leading-relaxed text-[#c9b8b0] max-w-[320px]">
              {t.footer.brandDesc}
            </p>
          </div>

          {/* Column 2: Our Company (~20% width: 2 out of 12 cols on desktop) */}
          <div className="lg:col-span-2 md:col-span-1">
            <h4 className="text-[14px] font-semibold uppercase tracking-[0.1em] text-[#f5f5f5] mb-6">
              {t.footer.ourCompany}
            </h4>
            <ul className="space-y-4">
              <li>
                <Link
                  href="/"
                  scroll={true}
                  onClick={(e) => {
                    if (window.location.pathname === "/") {
                      e.preventDefault();
                      window.scrollTo({
                        top: 0,
                        behavior: "smooth",
                      });
                    }
                  }}
                  className="inline-block text-[15px] text-[#f5f5f5] hover:text-[#c9b8b0] transition-all duration-300 transform hover:translate-x-1 cursor-pointer"
                >
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link
                  href="/products"
                  className="inline-block text-[15px] text-[#f5f5f5] hover:text-[#c9b8b0] transition-all duration-300 transform hover:translate-x-1 duration-300 cursor-pointer"
                >
                  {t.nav.products}
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="inline-block text-[15px] text-[#f5f5f5] hover:text-[#c9b8b0] transition-all duration-300 transform hover:translate-x-1 duration-300 cursor-pointer"
                >
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="inline-block text-[15px] text-[#f5f5f5] hover:text-[#c9b8b0] transition-all duration-300 transform hover:translate-x-1 duration-300 cursor-pointer"
                >
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Customer Service (~25% width: 3 out of 12 cols on desktop) */}
          <div className="lg:col-span-3 md:col-span-1">
            <h4 className="text-[14px] font-semibold uppercase tracking-[0.1em] text-[#f5f5f5] mb-6">
              {t.footer.customerService}
            </h4>
            <ul className="space-y-4">
              <li>
                <Link
                  href="/shipping-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-[15px] text-[#f5f5f5] hover:text-[#c9b8b0] transition-all duration-300 transform hover:translate-x-1 duration-300 cursor-pointer"
                >
                  {t.shipping.title}
                </Link>
              </li>
              <li>
                <Link
                  href="/return-exchange-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-[15px] text-[#f5f5f5] hover:text-[#c9b8b0] transition-all duration-300 transform hover:translate-x-1 duration-300 cursor-pointer"
                >
                  {t.returns.title}
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-[15px] text-[#f5f5f5] hover:text-[#c9b8b0] transition-all duration-300 transform hover:translate-x-1 duration-300 cursor-pointer"
                >
                  {t.privacy.title}
                </Link>
              </li>
              <li>
                <Link
                  href="/terms-conditions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-[15px] text-[#f5f5f5] hover:text-[#c9b8b0] transition-all duration-300 transform hover:translate-x-1 duration-300 cursor-pointer"
                >
                  {t.terms.title}
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="inline-block text-[15px] text-[#f5f5f5] hover:text-[#c9b8b0] transition-all duration-300 transform hover:translate-x-1 duration-300 cursor-pointer"
                >
                  {t.nav.contact}
                </Link>
              </li>
              <li>
                <Link
                  href="/size-guide"
                  className="inline-block text-[15px] text-[#f5f5f5] hover:text-[#c9b8b0] transition-all duration-300 transform hover:translate-x-1 duration-300 cursor-pointer"
                >
                  {t.sizeGuide.pageTitle}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Subscribe (~25% width: 3 out of 12 cols on desktop) */}
          <div className="lg:col-span-3 flex flex-col">
            <h4 className="text-[14px] font-semibold uppercase tracking-[0.1em] text-[#f5f5f5] mb-6">
              {t.footer.subscribeTitle}
            </h4>
            <p className="text-[14px] text-[#c9b8b0] mb-6 leading-relaxed">
              {t.footer.subscribeDesc}
            </p>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-0 w-full">
              <input
                type="email"
                required
                placeholder={t.footer.emailPlaceholder}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-12 bg-white text-[#1a1a1a] px-4 outline-none flex-grow min-w-0 border border-gray-300 sm:rounded-l-none sm:rounded-r-none text-[14px]"
              />
              <button
                type="submit"
                disabled={status === "subscribing"}
                className="h-12 w-full sm:w-[120px] bg-[#1a1a1a] hover:bg-[#333333] text-white text-[12px] uppercase font-medium tracking-[0.05em] transition-all duration-300 hover:scale-[1.02] active:scale-95 flex-shrink-0 cursor-pointer disabled:bg-gray-700"
              >
                {status === "subscribing" ? t.common.loading : t.footer.subscribeBtn}
              </button>
            </form>
            {status === "success" && (
              <p className="text-[13px] text-green-400 mt-3 font-light animate-fade-in">
                {t.contact.successMsg}
              </p>
            )}
            {status === "duplicate" && (
              <p className="text-[13px] text-[#c9b8b0] mt-3 font-light animate-fade-in">
                {t.contact.errorMsgAlreadySubscribed}
              </p>
            )}
            {status === "error" && (
              <p className="text-[13px] text-red-400 mt-3 font-light animate-fade-in">
                {t.contact.errorMsg}
              </p>
            )}
          </div>

        </div>

        {/* Bottom copyright row */}
        <div className="mt-16 pt-8 border-t border-[#f5f5f5]/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[12px] text-[#c9b8b0] font-light">
            © {new Date().getFullYear()} REVA. All rights reserved.
          </p>
          <div className="text-[12px] text-[#c9b8b0] font-light flex gap-6">
            <span>Türkiye</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
