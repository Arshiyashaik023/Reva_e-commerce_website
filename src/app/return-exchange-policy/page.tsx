"use client";

import React from "react";
import Navbar from "@/app/sections/Navbar";
import PolicyLayout from "@/components/PolicyLayout";
import { useLanguage } from "@/app/sections/Navbar/providers/LanguageProvider";
import { translations } from "@/lib/translations";

export default function ReturnExchangePolicyPage() {
  const { currentLanguage } = useLanguage();
  const lang = currentLanguage.code;
  const t = translations[lang] || translations.en;
  const r = t.returns;

  return (
    <>
      <Navbar />
      <PolicyLayout title={r.title}>
        <p className="text-[17px] font-medium italic mb-8 border-l-2 border-[#351E28] pl-4">
          {r.introBody}
        </p>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {r.eligibilityTitle}
          </h2>
          <p>{r.eligibilityBody}</p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {r.reasonsTitle}
          </h2>
          <p>{r.reasonsBody}</p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {r.shippingTitle}
          </h2>
          <p>{r.shippingBody}</p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {r.nonExchangeTitle}
          </h2>
          <p>{r.nonExchangeBody}</p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {r.damagedTitle}
          </h2>
          <p>{r.damagedBody}</p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {r.cancelTitle}
          </h2>
          <p>{r.cancelBody}</p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {r.refusedTitle}
          </h2>
          <p>{r.refusedBody}</p>
        </section>
      </PolicyLayout>
    </>
  );
}
