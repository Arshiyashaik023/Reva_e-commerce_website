"use client";

import React from "react";
import Image from "next/image";
import Navbar from "@/app/sections/Navbar";
import { useLanguage } from "@/app/sections/Navbar/providers/LanguageProvider";
import { translations } from "@/lib/translations";

export default function AboutPage() {
  const { currentLanguage } = useLanguage();
  const lang = currentLanguage.code;
  const t = translations[lang] || translations.en;
  const a = t.about;

  const isRtl = lang === "ar";
  const alignClass = isRtl ? "text-right" : "text-left";
  const alignCenterClass = isRtl ? "text-center md:text-right" : "text-center md:text-left";

  return (
    <>
      <Navbar />
      <main className="bg-white min-h-screen text-[#351E28] font-sans selection:bg-[#c9b8b0]/30 overflow-hidden">

        {/* Section 1: Hero */}
        <section className="relative h-[80vh] w-full flex items-end justify-start bg-gray-100 overflow-hidden">
          {/* Background Editorial Image */}
          <div className="absolute inset-0 z-0">
            <Image
              src="/images/image.png"
              alt="Editorial luxury modest wear"
              fill
              className="object-cover object-center transform scale-105 animate-subtle-zoom"
              priority
            />
            {/* Dark gradient overlay for text readability */}
            <div className={`absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black/50 via-black/25 to-transparent z-10`} />
          </div>

          {/* Hero text overlay */}
          <div className={`relative z-20 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pb-16 md:pb-24 lg:pl-16 ${alignClass}`}>
            <h1 className="font-serif text-[44px] sm:text-[60px] lg:text-[72px] leading-tight text-white font-light tracking-wide mb-4">
              {a.heroTitle}
            </h1>
            <p className="text-[16px] sm:text-[19px] text-[#f5f5f5]/90 max-w-[600px] leading-relaxed font-light">
              {a.heroSubtitle}
            </p>
          </div>
        </section>

        {/* Section 2: Our Philosophy */}
        <section className="bg-[#fafafa] py-20 sm:py-28">
          <div className="max-w-[800px] mx-auto px-6 text-center">
            <h2 className="font-serif text-[32px] sm:text-[40px] font-normal mb-8 tracking-wide">
              {a.philosophyTitle}
            </h2>
            <p className="text-[17px] sm:text-[19px] leading-[1.85] text-gray-700 font-light max-w-[720px] mx-auto">
              {a.philosophyBody}
            </p>
          </div>
        </section>

        {/* Section 3: Craftsmanship */}
        <section className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-32">
          {/* Grid Layout: Desktop: side-by-side, Mobile/Tablet: Stacked */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Left image column */}
            <div className={`relative h-[400px] sm:h-[500px] lg:h-[600px] w-full bg-gray-50 ${isRtl ? "lg:order-2" : ""}`}>
              <Image
                src="/images/about.png"
                alt="Luxury abaya fabric detail and tailoring craftsmanship"
                fill
                className="object-cover"
              />
            </div>

            {/* Right text column */}
            <div className={`flex flex-col justify-center py-6 lg:p-12 ${alignClass}`}>
              <h2 className="font-serif text-[32px] sm:text-[40px] font-normal mb-6 tracking-wide">
                {a.craftsmanshipTitle}
              </h2>
              <p className="text-[16px] sm:text-[18px] leading-[1.8] text-gray-600 font-light">
                {a.craftsmanshipBody}
              </p>
            </div>
          </div>
        </section>

        {/* Section 4: Designed For Her */}
        <section className="relative py-24 sm:py-36 bg-[#351E28] text-white overflow-hidden">
          {/* Subtle background overlay */}
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#c9b8b0_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

          <div className="relative z-10 max-w-[800px] mx-auto px-6 text-center">
            <span className="text-[12px] uppercase tracking-[0.2em] text-[#c9b8b0] mb-6 block font-semibold">
              REVA Manifesto
            </span>
            <h2 className="font-serif text-[32px] sm:text-[42px] font-light mb-8 tracking-wide leading-tight">
              {a.designedForHerTitle}
            </h2>
            <p className="text-[18px] sm:text-[21px] leading-[1.8] text-[#c9b8b0]/90 font-light italic max-w-[680px] mx-auto">
              "{a.designedForHerBody}"
            </p>
          </div>
        </section>

        {/* Section 5: Looking Ahead */}
        <section className="bg-white py-24 sm:py-32">
          <div className="max-w-[700px] mx-auto px-6 text-center">
            <h2 className="font-serif text-[32px] sm:text-[40px] font-normal mb-8 tracking-wide">
              {a.lookingAheadTitle}
            </h2>
            <p className="text-[17px] sm:text-[19px] leading-[1.85] text-gray-600 font-light mb-10">
              {a.lookingAheadBody}
            </p>
            <p className="font-serif text-[20px] sm:text-[22px] italic text-[#351E28] font-medium tracking-wide">
              {a.teamSignature}
            </p>
          </div>
        </section>

      </main>
    </>
  );
}
