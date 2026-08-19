"use client";

import React from "react";
import Navbar from "@/app/sections/Navbar";
import PolicyLayout from "@/components/PolicyLayout";
import { useLanguage } from "@/app/sections/Navbar/providers/LanguageProvider";
import { translations } from "@/lib/translations";

export default function TermsConditionsPage() {
  const { currentLanguage } = useLanguage();
  const lang = currentLanguage.code;
  const t = translations[lang] || translations.en;
  const tc = t.terms;

  return (
    <>
      <Navbar />
      <PolicyLayout title={tc.title}>
        <p className="text-[17px] font-medium mb-8 text-gray-600">
          {tc.introBody}
        </p>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {tc.pricingTitle}
          </h2>
          <p>{tc.pricingBody}</p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {tc.currencyTitle}
          </h2>
          <p>{tc.currencyBody}</p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {tc.availabilityTitle}
          </h2>
          <p>{tc.availabilityBody}</p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {tc.imagesTitle}
          </h2>
          <p>{tc.imagesBody}</p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {tc.ipTitle}
          </h2>
          <p>{tc.ipBody}</p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {tc.accountsTitle}
          </h2>
          <p>{tc.accountsBody}</p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {tc.changesTitle}
          </h2>
          <p>{tc.changesBody}</p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {tc.governingTitle}
          </h2>
          <p>{tc.governingBody}</p>
        </section>
      </PolicyLayout>
    </>
  );
}
