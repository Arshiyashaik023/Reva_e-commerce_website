"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/app/sections/Navbar";
import { useLanguage } from "@/app/sections/Navbar/providers/LanguageProvider";
import { translations } from "@/lib/translations";

const measurements = [
  { size: "S", shoulder: 36, sleeve: 58, chest: 100, length: 138 },
  { size: "M", shoulder: 38, sleeve: 59, chest: 105, length: 140 },
  { size: "L", shoulder: 40, sleeve: 60, chest: 110, length: 143 },
  { size: "XL", shoulder: 42, sleeve: 61, chest: 115, length: 145 },
];

export default function SizeGuidePage() {
  const router = useRouter();
  const { currentLanguage } = useLanguage();
  const lang = currentLanguage.code;
  const t = translations[lang] || translations.en;
  const sg = t.sizeGuide;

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
    <>
      <Navbar />
      <main className="bg-white min-h-screen pt-32 pb-24 text-[#351E28]">
        <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Back Link */}
          <div className={`mb-8 ${alignClass}`}>
            <Link
              href="/#footer"
              onClick={handleBack}
              className="text-[14px] font-medium tracking-wide text-[#351E28] hover:text-[#c9b8b0] transition-colors duration-300 inline-block cursor-pointer"
            >
              {t.common.backToReva || t.common.backToHome}
            </Link>
          </div>

          <div className="text-center">
            {/* Page Title */}
            <h1 className="font-serif text-[40px] leading-tight font-normal mb-2 tracking-wide">
              {sg.pageTitle}
            </h1>

            {/* Subtitle */}
            <p className="text-[18px] uppercase tracking-[0.1em] text-gray-500 mb-12 font-medium">
              {sg.tableTitle}
            </p>
          </div>

          {/* Size Chart Table Container with overflow-x-auto for mobile */}
          <div className="w-full overflow-x-auto shadow-sm border border-gray-100 rounded-sm no-scrollbar">
            <table className="w-full border-collapse min-w-[600px] text-center">
              <thead>
                <tr className="bg-[#351e28] text-white">
                  <th className="py-4 px-5 text-[14px] font-semibold uppercase tracking-[0.05em]">
                    {sg.size}
                  </th>
                  <th className="py-4 px-5 text-[14px] font-semibold uppercase tracking-[0.05em]">
                    {sg.shoulder}
                  </th>
                  <th className="py-4 px-5 text-[14px] font-semibold uppercase tracking-[0.05em]">
                    {sg.sleeve}
                  </th>
                  <th className="py-4 px-5 text-[14px] font-semibold uppercase tracking-[0.05em]">
                    {sg.chest}
                  </th>
                  <th className="py-4 px-5 text-[14px] font-semibold uppercase tracking-[0.05em]">
                    {sg.length}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-[15px] font-light text-gray-700">
                {measurements.map((row, index) => (
                  <tr
                    key={row.size}
                    className={index % 2 === 0 ? "bg-white" : "bg-[#fafafa]"}
                  >
                    <td className="py-4 px-5 font-medium text-[#351E28]">{row.size}</td>
                    <td className="py-4 px-5">{row.shoulder}</td>
                    <td className="py-4 px-5">{row.sleeve}</td>
                    <td className="py-4 px-5">{row.chest}</td>
                    <td className="py-4 px-5">{row.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Table Footer / Unit Notes */}
          <p className={`mt-6 text-[14px] text-gray-500 italic ${isRtl ? "text-right" : "text-left"}`}>
            {sg.unit}
          </p>

        </div>
      </main>
    </>
  );
}
