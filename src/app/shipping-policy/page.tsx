"use client";

import React from "react";
import Navbar from "@/app/sections/Navbar";
import PolicyLayout from "@/components/PolicyLayout";
import { useLanguage } from "@/app/sections/Navbar/providers/LanguageProvider";
import { translations } from "@/lib/translations";

export default function ShippingPolicyPage() {
  const { currentLanguage } = useLanguage();
  const lang = currentLanguage.code;
  const t = translations[lang] || translations.en;
  const s = t.shipping;

  return (
    <>
      <Navbar />
      <PolicyLayout title={s.title}>
        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {s.originTitle}
          </h2>
          <p>{s.originBody}</p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {s.destTitle}
          </h2>
          <p>{s.destBody}</p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {s.processingTitle}
          </h2>
          <p>{s.processingBody}</p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {s.deliveryTitle}
          </h2>
          <ul className="list-disc list-inside space-y-1 mt-2 pl-4">
            <li>{s.deliveryTr}</li>
            <li>{s.deliveryIntl}</li>
          </ul>
          <p className="mt-3 text-[15px] italic text-gray-500">
            {s.deliveryNote}
          </p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {s.partnersTitle}
          </h2>
          <p>{s.partnersBody}</p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {s.feesTitle}
          </h2>
          <p>{s.feesBody}</p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {s.freeTitle}
          </h2>
          <p>{s.freeBody}</p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {s.customsTitle}
          </h2>
          <p>{s.customsBody}</p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {s.addressTitle}
          </h2>
          <p>{s.addressBody}</p>
        </section>

        <section>
          <h2 className="text-[18px] font-semibold uppercase tracking-[0.05em] text-[#351E28] mb-3 mt-8">
            {s.failedTitle}
          </h2>
          <p>{s.failedBody}</p>
        </section>
      </PolicyLayout>
    </>
  );
}
