"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/app/sections/Navbar";
import { CATEGORIES_TRANSLATIONS } from "./CategoriesTranslations";
import { supabase } from "@/lib/supabase";
import { getCategoryDisplayName, resolveCategoryImage, NEUTRAL_CATEGORY_PLACEHOLDER } from "@/lib/categoryUtils";

interface StoreCategory {
  id: number;
  name_en: string;
  name_ar: string | null;
  name_tr: string | null;
  slug: string;
  display_order: number;
  is_active: boolean;
  image_url?: string | null;
  image: string;
}

const LIFESTYLE_SLUGS = new Set(["shoes", "bags", "perfumes", "accessories"]);

interface CardProps {
  name: string;
  image: string;
  isFeatured: boolean;
  shopNowText: string;
  isAr: boolean;
  slug: string;
}

function CategoryCard({ name, image, isFeatured, shopNowText, isAr, slug }: CardProps) {
  const titleTracking = isAr ? "tracking-normal" : "tracking-[0.07em]";
  const shopTracking = isAr
    ? "tracking-normal group-hover/shop:tracking-[0.02em]"
    : "tracking-[0.2em] group-hover/shop:tracking-[0.25em]";

  return (
    <Link href={`/category/${slug}`} className="block w-full outline-none focus-visible:ring-2 focus-visible:ring-[#B99558]">
      <div className="relative overflow-hidden group cursor-pointer w-full bg-neutral-100 select-none aspect-square">
        <Image
          src={image}
          alt={name}
          fill
          sizes={isFeatured ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 25vw"}
          className="object-cover transition-all duration-[850ms] ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-[1.08] group-hover:brightness-[0.88] group-hover:contrast-[1.08]"
        />

        <div className="absolute inset-0 bg-[#351E28]/15 group-hover:bg-[#351E28]/25 transition-colors duration-[850ms] ease-out z-10" />

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 z-20">
          <h3
            className={`text-2xl sm:text-[26px] md:text-[28px] xl:text-[26px] text-[#FFFFF4] font-serif uppercase ${titleTracking} font-extralight mb-4 transition-transform duration-700 ease-out`}
          >
            {name}
          </h3>

          <span
            className={`relative py-1 group/shop text-[15px] md:text-xs text-[#FFFFF4] ${shopTracking} font-light uppercase transition-all duration-500 ease-out`}
          >
            {shopNowText}
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[1px] bg-[#FFFFF4] transition-all duration-500 ease-out group-hover/shop:w-full" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function Categories() {
  const { currentLanguage } = useLanguage();
  const t = CATEGORIES_TRANSLATIONS[currentLanguage.code] || CATEGORIES_TRANSLATIONS.en;
  const isAr = currentLanguage.code === "ar";

  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadCategories() {
      try {
        setLoading(true);

        // Fetch active categories sorted strictly by display_order ASC, id ASC
        let catData: any[] | null = null;
        let catError: any = null;

        const queryWithImage = await supabase
          .from("categories")
          .select("id, name_en, name_ar, name_tr, slug, display_order, is_active, image_url")
          .eq("is_active", true)
          .order("display_order", { ascending: true })
          .order("id", { ascending: true });

        if (queryWithImage.error && queryWithImage.error.message?.includes("image_url")) {
          // Graceful fallback if migration not yet applied in Supabase
          const fallbackQuery = await supabase
            .from("categories")
            .select("id, name_en, name_ar, name_tr, slug, display_order, is_active")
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

        if (!catData || catData.length === 0) {
          if (isMounted) {
            setCategories([]);
            setLoading(false);
          }
          return;
        }

        // Map category images using strict Phase 6.2 priority:
        // 1. categories.image_url (database takes precedence)
        // 2. Curated legacy static mapping for seed categories
        // 3. Neutral generic placeholder
        const mapped: StoreCategory[] = catData.map((c) => ({
          ...c,
          image: resolveCategoryImage(c),
        }));

        if (isMounted) {
          setCategories(mapped);
          setLoading(false);
        }
      } catch (err) {
        console.error("Error loading categories on homepage:", err);
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  // Split into Section 1 (Garments/Apparel) and Section 2 (Lifestyle)
  const section1Categories = categories.filter((c) => !LIFESTYLE_SLUGS.has(c.slug));
  const section2Categories = categories.filter((c) => LIFESTYLE_SLUGS.has(c.slug));

  const getCatTitle = (cat: StoreCategory) => {
    return getCategoryDisplayName(cat, currentLanguage.code, cat.slug);
  };

  if (loading) {
    return (
      <section className="bg-white pt-[40px] md:pt-[55px] xl:pt-[75px] pb-[10px] md:pb-[15px] xl:pb-[20px] w-full flex flex-col overflow-hidden">
        <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 xl:px-16 flex flex-col">
          <div className="text-center mb-8 sm:mb-12 md:mb-14 max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] text-[#351E28] font-serif font-extralight leading-tight">
              {t.sections.section1.heading}
            </h2>
            <p className="text-sm md:text-[15px] text-[#351E28]/60 tracking-wider font-light mt-3 sm:mt-4">
              {t.sections.section1.subheading}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-[14px] md:gap-[18px] xl:gap-[14px]">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="aspect-square bg-neutral-100 animate-pulse" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  // If no active categories exist at all
  if (categories.length === 0) {
    return null;
  }

  return (
    <section className="bg-white pt-[40px] md:pt-[55px] xl:pt-[75px] pb-[10px] md:pb-[15px] xl:pb-[20px] w-full flex flex-col overflow-hidden" dir={isAr ? "rtl" : "ltr"}>
      {/* SECTION 1: Garments / Main Collections */}
      {section1Categories.length > 0 && (
        <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 xl:px-16 flex flex-col">
          <div className="text-center mb-8 sm:mb-12 md:mb-14 max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] text-[#351E28] font-serif font-extralight leading-tight">
              {t.sections.section1.heading}
            </h2>
            <p className="text-sm md:text-[15px] text-[#351E28]/60 tracking-wider font-light mt-3 sm:mt-4">
              {t.sections.section1.subheading}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-[14px] md:gap-[18px] xl:gap-[14px]">
            {section1Categories.length >= 2 ? (
              <>
                {/* Mobile & Tablet: First 2 cards as normal items (same size as rest) */}
                <div className="col-span-1 xl:hidden">
                  <CategoryCard
                    name={getCatTitle(section1Categories[0])}
                    image={section1Categories[0].image || NEUTRAL_CATEGORY_PLACEHOLDER}
                    isFeatured={true}
                    shopNowText={t.shopNow}
                    isAr={isAr}
                    slug={section1Categories[0].slug}
                  />
                </div>
                <div className="col-span-1 xl:hidden">
                  <CategoryCard
                    name={getCatTitle(section1Categories[1])}
                    image={section1Categories[1].image || NEUTRAL_CATEGORY_PLACEHOLDER}
                    isFeatured={true}
                    shopNowText={t.shopNow}
                    isAr={isAr}
                    slug={section1Categories[1].slug}
                  />
                </div>

                {/* Desktop only: First 2 cards in a centered, slightly smaller row */}
                <div className="hidden xl:block xl:col-span-4">
                  <div className="grid grid-cols-2 gap-[14px] max-w-[88%] mx-auto">
                    <CategoryCard
                      name={getCatTitle(section1Categories[0])}
                      image={section1Categories[0].image || NEUTRAL_CATEGORY_PLACEHOLDER}
                      isFeatured={true}
                      shopNowText={t.shopNow}
                      isAr={isAr}
                      slug={section1Categories[0].slug}
                    />
                    <CategoryCard
                      name={getCatTitle(section1Categories[1])}
                      image={section1Categories[1].image || NEUTRAL_CATEGORY_PLACEHOLDER}
                      isFeatured={true}
                      shopNowText={t.shopNow}
                      isAr={isAr}
                      slug={section1Categories[1].slug}
                    />
                  </div>
                </div>

                {/* Remaining Section 1 cards (all breakpoints) */}
                {section1Categories.slice(2).map((cat) => (
                  <div key={cat.id} className="col-span-1">
                    <CategoryCard
                      name={getCatTitle(cat)}
                      image={cat.image || NEUTRAL_CATEGORY_PLACEHOLDER}
                      isFeatured={false}
                      shopNowText={t.shopNow}
                      isAr={isAr}
                      slug={cat.slug}
                    />
                  </div>
                ))}
              </>
            ) : (
              // If only 1 category in Section 1
              section1Categories.map((cat) => (
                <div key={cat.id} className="col-span-1 md:col-span-2 xl:col-span-4 max-w-md mx-auto w-full">
                  <CategoryCard
                    name={getCatTitle(cat)}
                    image={cat.image || NEUTRAL_CATEGORY_PLACEHOLDER}
                    isFeatured={true}
                    shopNowText={t.shopNow}
                    isAr={isAr}
                    slug={cat.slug}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SECTION 2: Lifestyle Collection */}
      {section2Categories.length > 0 && (
        <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 xl:px-16 flex flex-col mt-[50px] md:mt-[70px] xl:mt-[90px]">
          <div className="text-center mb-8 sm:mb-12 md:mb-14 max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] text-[#351E28] font-serif font-extralight leading-tight">
              {t.sections.section2.heading}
            </h2>
            <p className="text-sm md:text-[15px] text-[#351E28]/60 tracking-wider font-light mt-3 sm:mt-4">
              {t.sections.section2.subheading}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-[14px] md:gap-[18px] xl:gap-[14px]">
            {section2Categories.map((cat) => (
              <div key={cat.id} className="col-span-1">
                <CategoryCard
                  name={getCatTitle(cat)}
                  image={cat.image || NEUTRAL_CATEGORY_PLACEHOLDER}
                  isFeatured={false}
                  shopNowText={t.shopNow}
                  isAr={isAr}
                  slug={cat.slug}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
