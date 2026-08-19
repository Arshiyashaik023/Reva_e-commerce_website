"use client";

import React, { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { useLanguage } from "@/app/sections/Navbar/providers/LanguageProvider";
import { translations } from "@/lib/translations";

export default function FloatingElements() {
  const { currentLanguage } = useLanguage();
  const lang = currentLanguage.code;
  const t = translations[lang] || translations.en;

  const [isVisible, setIsVisible] = useState(false);

  // Show Back-to-Top button if user scrolls >300px
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Determine positions based on RTL
  const positionClass = lang === "ar" ? "left-6" : "right-6";

  return (
    <div className={`fixed bottom-6 z-50 flex flex-col items-center gap-4 ${positionClass}`}>
      
      {/* Back to Top Button */}
      <button
        onClick={scrollToTop}
        className={`w-12 h-12 bg-[#351e28] text-white rounded-full flex items-center justify-center shadow-lg transition-all duration-300 transform hover:scale-105 active:scale-95 cursor-pointer border border-[#f5f5f5]/10 ${
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
        }`}
        aria-label="Back to top"
      >
        <ArrowUp className="w-5 h-5" strokeWidth={2} />
      </button>

      {/* WhatsApp Button */}
      <div className="relative group">
        <a
          href="https://wa.me/905010919655"
          target="_blank"
          rel="noopener noreferrer"
          className="w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-xl hover:scale-105 transition-all duration-300 group cursor-pointer border border-gray-100 relative"
          aria-label="Chat on WhatsApp"
        >
          {/* Green Pulse Ring */}
          <span className="absolute inset-0 rounded-full bg-[#25D366]/20 animate-ping opacity-75"></span>
          
          <svg
            className="w-8 h-8 text-[#25D366] fill-[#25D366] transition-transform duration-300 group-hover:rotate-12"
            viewBox="0 0 24 24"
            fill="currentColor"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.965C16.528 1.977 14.07 1.95 11.453 1.95c-5.438 0-9.863 4.373-9.866 9.802-.001 1.762.485 3.478 1.405 5.014L1.95 22.17l5.697-1.488c-.96.536-1 .59-.59-.59zM17.47 15.34c-.32-.16-1.89-.93-2.18-1.04-.3-.1-.52-.16-.74.16-.22.32-.86 1.09-1.05 1.3-.2.22-.4.25-.72.09-1.09-.54-1.87-.99-2.62-1.63-.53-.45-.88-.99-.98-1.16-.1-.32-.01-.5.08-.66.15-.22.3-.35.45-.53.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.54-.07-.16-.62-1.5-.85-2.05-.22-.54-.45-.47-.62-.48l-.53-.01c-.2 0-.52.07-.79.37-.27.3-1.04 1.01-1.04 2.47 0 1.46 1.06 2.87 1.21 3.07.15.2 2.09 3.2 5.07 4.49.7.3 1.26.48 1.69.62.71.22 1.35.19 1.86.11.57-.08 1.89-.77 2.15-1.52.26-.75.26-1.4 1.86-1.52zm.48-.48-.09-.16z" />
          </svg>
        </a>

        {/* Localized Tooltip */}
        <span
          className={`absolute bottom-4 whitespace-nowrap bg-black text-white text-[11px] font-light px-3 py-1.5 tracking-wider uppercase transition-opacity duration-300 opacity-0 group-hover:opacity-100 pointer-events-none shadow-md ${
            lang === "ar" ? "right-full mr-3" : "left-full ml-3"
          }`}
        >
          {t.common.whatsappTooltip}
        </span>
      </div>

    </div>
  );
}
