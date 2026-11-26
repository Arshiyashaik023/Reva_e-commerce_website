"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/app/sections/Navbar";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/app/sections/Navbar/providers/LanguageProvider";
import { translations } from "@/lib/translations";
import { getCategoryDisplayName, resolveCategoryImage, NEUTRAL_CATEGORY_PLACEHOLDER } from "@/lib/categoryUtils";

interface Category {
  id: number;
  name_en: string;
  name_tr: string;
  name_ar: string;
  slug: string;
  display_order: number;
  image_url?: string | null;
  image: string;
}

export default function CategoriesPage() {
  const { currentLanguage } = useLanguage();
  const isAr = currentLanguage.code === "ar";
  const t = translations[currentLanguage.code as keyof typeof translations] || translations.en;

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadCategories() {
      try {
        setLoading(true);

        // 1. Fetch all active categories from Supabase (with image_url)
        let catData: any[] | null = null;
        let catError: any = null;

        const queryWithImage = await supabase
          .from("categories")
          .select("id, name_en, name_tr, name_ar, slug, display_order, is_active, image_url")
          .eq("is_active", true)
          .order("display_order", { ascending: true })
          .order("id", { ascending: true });

        if (queryWithImage.error && queryWithImage.error.message?.includes("image_url")) {
          // Fallback if migration not yet applied
          const fallbackQuery = await supabase
            .from("categories")
            .select("id, name_en, name_tr, name_ar, slug, display_order, is_active")
            .eq("is_active", true)
            .order("display_order", { ascending: true })
            .order("id", { ascending: true });

          catData = (fallbackQuery.data || []).map((c) => ({ ...c, image_url: null }));
          catError = fallbackQuery.error;
        } else {
          catData = queryWithImage.data;
          catError = queryWithImage.error;
        }

        if (catError) throw catError;

        // 2. Map category images using strict Phase 6.2 priority:
        // Priority 1: categories.image_url (database takes precedence)
        // Priority 2: Curated legacy static mapping for seed categories
        // Priority 3: Neutral generic luxury placeholder
        const mappedCategories: Category[] = (catData || []).map((cat) => ({
          ...cat,
          image: resolveCategoryImage(cat),
        }));

        setCategories(mappedCategories);
      } catch (err: any) {
        console.error("Error loading categories:", err);
        setError(err.message || "Failed to load categories");
      } finally {
        setLoading(false);
      }
    }

    loadCategories();
  }, []);

  const getCategoryName = (cat: Category) => {
    return getCategoryDisplayName(cat, currentLanguage.code, cat.slug);
  };

  const shopNowText = isAr ? "تسوق الآن" : currentLanguage.code === "tr" ? "ŞİMDİ İNCELE" : "SHOP NOW";
  const titleTracking = isAr ? "tracking-normal" : "tracking-[0.07em]";
  const shopTracking = isAr
    ? "tracking-normal group-hover/shop:tracking-[0.02em]"
    : "tracking-[0.2em] group-hover/shop:tracking-[0.25em]";

  const pageTitle = t.nav.categories || "Categories";

  return (
    <>
      <Navbar />
      <main className="bg-white min-h-screen text-[#351E28] font-sans selection:bg-[#c9b8b0]/30 pt-24 lg:pt-32 pb-20" dir={isAr ? "rtl" : "ltr"}>
        <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 xl:px-16">

          {/* Breadcrumb / Title */}
          <div className="mb-12 sm:mb-16 text-center">
            <h1 className="text-2xl sm:text-4xl lg:text-[46px] text-[#351E28] font-serif font-extralight uppercase tracking-widest leading-tight">
              {loading ? "..." : pageTitle}
            </h1>
            {!loading && (
              <div className="h-[1px] w-16 bg-[#B99558] mx-auto mt-4" />
            )}
          </div>

          {/* Loading State */}
          {loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="animate-pulse aspect-square bg-neutral-100" />
              ))}
            </div>
          )}

          {/* Error State */}
          {!loading && error && (
            <div className="text-center py-20">
              <p className="text-lg text-neutral-500 mb-6">{error}</p>
              <Link
                href="/"
                className="inline-block border border-[#351E28] px-8 py-3 text-xs tracking-[0.2em] uppercase hover:bg-[#351E28] hover:text-[#FFFFF4] transition-all duration-300"
              >
                {t.common.backToHome}
              </Link>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && categories.length === 0 && (
            <div className="text-center py-20">
              <p className="text-lg text-neutral-500 mb-6">
                {isAr ? "لم يتم العثور على فئات." : currentLanguage.code === "tr" ? "Kategori bulunamadı." : "No categories found."}
              </p>
              <Link
                href="/"
                className="inline-block border border-[#351E28] px-8 py-3 text-xs tracking-[0.2em] uppercase hover:bg-[#351E28] hover:text-[#FFFFF4] transition-all duration-300"
              >
                {t.common.backToHome}
              </Link>
            </div>
          )}

          {/* Categories Grid */}
          {!loading && !error && categories.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="block w-full outline-none focus-visible:ring-2 focus-visible:ring-[#B99558]"
                >
                  <div className="relative overflow-hidden group cursor-pointer w-full bg-neutral-100 select-none aspect-square">
                    <Image
                      src={cat.image || NEUTRAL_CATEGORY_PLACEHOLDER}
                      alt={getCategoryName(cat)}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-all duration-[850ms] ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-[1.08] group-hover:brightness-[0.88] group-hover:contrast-[1.08]"
                    />

                    {/* Dark gradient overlay on hover */}
                    <div className="absolute inset-0 bg-[#351E28]/15 group-hover:bg-[#351E28]/25 transition-colors duration-[850ms] ease-out z-10" />

                    {/* Content */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 z-20">
                      <h2
                        className={`text-xl sm:text-2xl text-[#FFFFF4] font-serif uppercase ${titleTracking} font-extralight mb-4 transition-transform duration-700 ease-out`}
                      >
                        {getCategoryName(cat)}
                      </h2>

                      <span
                        className={`relative py-1 group/shop text-xs text-[#FFFFF4] ${shopTracking} font-light uppercase transition-all duration-500 ease-out`}
                      >
                        {shopNowText}
                        <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[1px] bg-[#FFFFF4] transition-all duration-500 ease-out group-hover/shop:w-full" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

        </div>
      </main>
    </>
  );
}
