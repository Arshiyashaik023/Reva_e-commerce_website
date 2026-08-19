"use client";

import React from "react";
import Navbar from "@/app/sections/Navbar";
import PolicyLayout from "@/components/PolicyLayout";
import { useLanguage } from "@/app/sections/Navbar/providers/LanguageProvider";
import { translations } from "@/lib/translations";

export default function PrivacyPolicyPage() {
  const { currentLanguage } = useLanguage();
  const lang = currentLanguage.code;
  const t = translations[lang] || translations.en;
  const p = t.privacy;

  return (
    <>
      <Navbar />
      <PolicyLayout title={p.title}>
        <p className="text-[17px] font-medium mb-8">
          {p.introBody}
        </p>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {p.collectTitle}
          </h2>
          <p>{p.collectBody}</p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {p.useTitle}
          </h2>
          <p>{p.useBody}</p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {p.cookiesTitle}
          </h2>
          <p>{p.cookiesBody}</p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {p.sharingTitle}
          </h2>
          <p>{p.sharingBody}</p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {p.rightsTitle}
          </h2>
          <p>{p.rightsBody}</p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {p.contactTitle}
          </h2>
          <p>{p.contactBody}</p>
        </section>
      </PolicyLayout>
    </>
  );
}
