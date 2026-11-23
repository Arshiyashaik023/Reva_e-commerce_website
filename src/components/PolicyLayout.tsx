"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/app/sections/Navbar/providers/LanguageProvider";
import { translations } from "@/lib/translations";

interface PolicyLayoutProps {
  title: string;
  children: React.ReactNode;
}

export default function PolicyLayout({ title, children }: PolicyLayoutProps) {
  const router = useRouter();
  const { currentLanguage } = useLanguage();
  const lang = currentLanguage.code;
  const t = translations[lang] || translations.en;

  const isRtl = lang === "ar";
  const alignClass = isRtl ? "text-right" : "text-left";

  const handleBack = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      typeof window !== "undefined" &&
      window.history.length > 1 &&
      document.referrer &&
      document.referrer.includes(window.location.host)
    ) {
      e.preventDefault();
      router.back();
    }
  };

  return (
    <main className="bg-white min-h-screen pt-32 pb-24 text-[#351E28]">
      <div className={`max-w-[800px] mx-auto px-4 sm:px-6 lg:px-8 ${alignClass}`}>
        
        {/* Back Link */}
        <div className="mb-10">
          <Link
            href="/#footer"
            onClick={handleBack}
            className="text-[14px] font-medium tracking-wide text-[#351E28] hover:text-[#c9b8b0] transition-colors duration-300 inline-block cursor-pointer"
          >
            {t.common.backToReva || t.common.backToHome}
          </Link>
        </div>

        {/* Page Title */}
        <h1 className="font-serif text-[36px] sm:text-[44px] leading-tight font-normal mb-10 tracking-wide">
          {title}
        </h1>

        {/* Content Area */}
        <div className="space-y-10 text-[16px] leading-[1.8] text-[#444] font-light">
          {children}
        </div>
        
      </div>
    </main>
  );
}
