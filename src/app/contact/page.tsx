"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/app/sections/Navbar";
import { useLanguage } from "@/app/sections/Navbar/providers/LanguageProvider";
import { translations } from "@/lib/translations";

export default function ContactPage() {
  const router = useRouter();
  const { currentLanguage } = useLanguage();
  const lang = currentLanguage.code;
  const t = translations[lang] || translations.en;
  const c = t.contact;

  const isRtl = lang === "ar";
  const alignClass = isRtl ? "text-right" : "text-left";
  const flexDirClass = isRtl ? "md:flex-row-reverse" : "md:flex-row";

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

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.subject || !formData.message.trim()) {
      return;
    }
    
    setStatus("sending");

    // Map internal key to English DB subject value exactly as requested:
    // Order Inquiry, Product Question, Return/Exchange, Other
    let dbSubject = "Other";
    if (formData.subject === "order") dbSubject = "Order Inquiry";
    else if (formData.subject === "product") dbSubject = "Product Question";
    else if (formData.subject === "return") dbSubject = "Return/Exchange";

    try {
      const { supabase } = await import("@/lib/supabase");
      const { error } = await supabase.from("contact_messages").insert([
        {
          name: formData.name.trim(),
          email: formData.email.trim(),
          subject: dbSubject,
          message: formData.message.trim(),
          status: "new",
        },
      ]);

      if (error) {
        console.error("Supabase Error submitting contact message:", error);
        setStatus("error");
      } else {
        setStatus("success");
        setFormData({ name: "", email: "", phone: "", subject: "", message: "" });
      }
    } catch (err) {
      console.error("Error submitting contact message:", err);
      setStatus("error");
    }
  };

  return (
    <>
      <Navbar />
      <main className="bg-white min-h-screen pt-32 pb-24 text-[#351E28]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          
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

          {/* Page Title */}
          <h1 className="font-serif text-[40px] font-normal tracking-wide mb-16 text-center">
            {c.pageTitle}
          </h1>

          {/* Two-Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
            
            {/* Left Column: Contact Information (7 cols on desktop) */}
            <div className={`lg:col-span-7 space-y-10 ${alignClass}`}>
              <div>
                <h2 className="font-serif text-[32px] font-normal mb-6 tracking-wide">
                  {c.infoHeading}
                </h2>
                <div className="space-y-4 text-[15px] font-light text-gray-700">
                  <p>
                    <span className="font-semibold text-[#351E28] block sm:inline mr-2">
                      {c.emailLabel}:
                    </span>
                    <a href="mailto:Revabrandtr@gmail.com" className="hover:text-[#c9b8b0] underline transition-colors">
                      Revabrandtr@gmail.com
                    </a>
                  </p>
                  <p>
                    <span className="font-semibold text-[#351E28] block sm:inline mr-2">
                      {c.whatsappLabel}:
                    </span>
                    <a href="https://wa.me/905010919655" target="_blank" rel="noopener noreferrer" className="hover:text-[#c9b8b0] underline transition-colors">
                      +90 501 091 96 55
                    </a>
                  </p>
                  <p>
                    <span className="font-semibold text-[#351E28] block sm:inline mr-2">
                      {c.basedInLabel}:
                    </span>
                    {c.basedInValue}
                  </p>
                </div>
              </div>

              {/* Support Hours */}
              <div>
                <h3 className="text-[14px] font-semibold uppercase tracking-[0.1em] text-[#351E28] mb-4">
                  {c.supportHoursLabel}
                </h3>
                <ul className="space-y-2 text-[15px] font-light text-gray-600">
                  <li>{c.supportHoursWeekdays}</li>
                  <li>{c.supportHoursWeekends}</li>
                  <li className="text-[14px] italic text-[#c9b8b0] mt-3">{c.respondGuarantee}</li>
                </ul>
              </div>

              {/* Order Support Guidelines */}
              <div>
                <h3 className="text-[14px] font-semibold uppercase tracking-[0.1em] text-[#351E28] mb-4">
                  {c.orderSupportLabel}
                </h3>
                <p className="text-[15px] leading-relaxed text-gray-600 font-light">
                  {c.orderSupportText}
                </p>
              </div>

              {/* How to Reach Us */}
              <div>
                <h3 className="text-[14px] font-semibold uppercase tracking-[0.1em] text-[#351E28] mb-4">
                  {c.reachUsLabel}
                </h3>
                <p className="text-[15px] leading-relaxed text-gray-600 font-light">
                  {c.reachUsText}
                </p>
              </div>

              {/* Important Info */}
              <div className="bg-[#fafafa] p-6 border-l-2 border-[#351E28]">
                <h3 className="text-[14px] font-semibold uppercase tracking-[0.1em] text-[#351E28] mb-3">
                  {c.importantInfoLabel}
                </h3>
                <p className="text-[14px] leading-relaxed text-gray-600 font-light">
                  {c.importantInfoText}
                </p>
              </div>
            </div>

            {/* Right Column: Contact Form (5 cols on desktop) */}
            <div className="lg:col-span-5 bg-[#fafafa] p-8 sm:p-10 border border-gray-100 rounded-sm">
              <h2 className={`font-serif text-[28px] font-normal mb-8 tracking-wide ${alignClass}`}>
                {c.formHeading}
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* Name */}
                <div className="flex flex-col">
                  <input
                    type="text"
                    required
                    placeholder={c.namePlaceholder}
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={`bg-transparent border-b border-gray-300 py-3 px-1 text-[15px] font-light text-gray-800 focus:outline-none focus:border-[#351E28] transition-colors placeholder-gray-400 ${alignClass}`}
                  />
                </div>

                {/* Email */}
                <div className="flex flex-col">
                  <input
                    type="email"
                    required
                    placeholder={c.emailPlaceholder}
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className={`bg-transparent border-b border-gray-300 py-3 px-1 text-[15px] font-light text-gray-800 focus:outline-none focus:border-[#351E28] transition-colors placeholder-gray-400 ${alignClass}`}
                  />
                </div>

                {/* Phone */}
                <div className="flex flex-col">
                  <input
                    type="tel"
                    placeholder={c.phonePlaceholder}
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className={`bg-transparent border-b border-gray-300 py-3 px-1 text-[15px] font-light text-gray-800 focus:outline-none focus:border-[#351E28] transition-colors placeholder-gray-400 ${alignClass}`}
                  />
                </div>

                {/* Subject Dropdown */}
                <div className="flex flex-col">
                  <label className={`text-[12px] uppercase tracking-[0.05em] text-gray-400 mb-1 font-semibold ${alignClass}`}>
                    {c.subjectLabel}
                  </label>
                  <select
                    required
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className={`bg-transparent border-b border-gray-300 py-3 px-1 text-[15px] font-light text-gray-800 focus:outline-none focus:border-[#351E28] transition-colors cursor-pointer ${alignClass}`}
                  >
                    <option value="" disabled className="text-gray-400">
                      {c.subjectPlaceholder}
                    </option>
                    <option value="order">{c.subjectOrder}</option>
                    <option value="product">{c.subjectProduct}</option>
                    <option value="return">{c.subjectReturn}</option>
                    <option value="other">{c.subjectOther}</option>
                  </select>
                </div>

                {/* Message Textarea */}
                <div className="flex flex-col">
                  <textarea
                    required
                    rows={4}
                    placeholder={c.messagePlaceholder}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className={`bg-transparent border border-gray-300 p-4 text-[15px] font-light text-gray-800 focus:outline-none focus:border-[#351E28] transition-colors placeholder-gray-400 rounded-none resize-none ${alignClass}`}
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="w-full bg-[#351E28] hover:bg-[#4a2e3b] text-white text-[13px] uppercase font-semibold tracking-[0.1em] py-4 transition-all duration-300 active:scale-95 disabled:bg-gray-400 cursor-pointer"
                >
                  {status === "sending" ? t.common.loading : c.submitBtn}
                </button>

                {/* Status Messages */}
                {status === "success" && (
                  <p className="text-[14px] text-green-600 font-light mt-3 animate-fade-in text-center">
                    {c.successMsg}
                  </p>
                )}
                {status === "error" && (
                  <p className="text-[14px] text-red-600 font-light mt-3 animate-fade-in text-center">
                    {c.errorMsg}
                  </p>
                )}

              </form>
            </div>

          </div>

        </div>
      </main>
    </>
  );
}
