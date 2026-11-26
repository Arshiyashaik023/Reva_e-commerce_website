"use client";

import React from "react";
import Link from "next/link";
import {
  Image as ImageIcon,
  Star,
  Video,
  ArrowRight,
  ArrowLeft,
  Sliders,
  CheckCircle2,
  Layers,
} from "lucide-react";
import { useAdminLanguage } from "@/components/admin/AdminLanguageContext";
import type { ContentHubStats } from "@/types/adminContent";

interface ContentHubClientProps {
  stats: ContentHubStats;
}

export default function ContentHubClient({ stats }: ContentHubClientProps) {
  const { t, isRtl } = useAdminLanguage();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const cards = [
    {
      title: t.content.hub.heroCardTitle,
      description: t.content.hub.heroCardDesc,
      href: "/admin/content/hero-slides",
      icon: ImageIcon,
      stats: stats.heroSlides,
      tag: "Hero Carousel",
      accent: "from-[#B99558]/10 to-[#B99558]/5",
      iconBg: "bg-[#B99558]/15 text-[#B99558]",
    },
    {
      title: t.content.hub.reviewsCardTitle,
      description: t.content.hub.reviewsCardDesc,
      href: "/admin/content/reviews",
      icon: Star,
      stats: stats.reviews,
      tag: "Social Proof",
      accent: "from-[#D8EFFD]/40 to-[#D8EFFD]/10",
      iconBg: "bg-[#351E28]/10 text-[#351E28]",
    },
    {
      title: t.content.hub.reelsCardTitle,
      description: t.content.hub.reelsCardDesc,
      href: "/admin/content/reels",
      icon: Video,
      stats: stats.reels,
      tag: "Video Showcase",
      accent: "from-[#351E28]/10 to-[#351E28]/5",
      iconBg: "bg-[#351E28]/15 text-[#351E28]",
    },
  ];

  return (
    <div className="space-y-8" dir={isRtl ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#351E28]/10 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif text-[#351E28] tracking-wide">
            {t.content.hub.pageTitle}
          </h1>
          <p className="mt-1 text-sm text-[#351E28]/70 max-w-2xl">
            {t.content.hub.pageSubtitle}
          </p>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.href}
              className="bg-white rounded-xl border border-[#351E28]/10 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between overflow-hidden group"
            >
              {/* Card top banner */}
              <div className={`p-6 bg-gradient-to-br ${card.accent} border-b border-[#351E28]/5`}>
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.iconBg}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs uppercase tracking-wider font-medium text-[#351E28]/60 px-2.5 py-1 bg-white/70 rounded-full border border-[#351E28]/10">
                    {card.tag}
                  </span>
                </div>
                <h3 className="text-lg font-serif font-medium text-[#351E28] tracking-wide group-hover:text-[#B99558] transition-colors">
                  {card.title}
                </h3>
                <p className="mt-2 text-xs text-[#351E28]/70 leading-relaxed min-h-[40px]">
                  {card.description}
                </p>
              </div>

              {/* Card bottom details */}
              <div className="p-6 bg-white space-y-4">
                <div className="flex items-center justify-between text-xs text-[#351E28]/70 bg-[#FFFFF4] p-3 rounded-lg border border-[#351E28]/5">
                  <div className="flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[#B99558]" />
                    <span>{t.content.hub.totalCount}:</span>
                    <strong className="text-[#351E28]">{card.stats.total}</strong>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{t.content.hub.activeCount}:</span>
                    <strong className="text-emerald-700">{card.stats.active}</strong>
                  </div>
                </div>

                <Link
                  href={card.href}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#351E28] text-white hover:bg-[#B99558] text-xs font-medium tracking-wide transition-colors duration-200"
                >
                  <span>{t.content.hub.manageButton}</span>
                  <ArrowIcon className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
