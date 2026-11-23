"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/app/sections/Navbar";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/app/sections/Navbar/providers/LanguageProvider";
import { translations } from "@/lib/translations";
import { getCategoryDisplayName } from "@/lib/categoryUtils";

interface Category {
  id: number;
  name_en: string;
  name_tr: string;
  name_ar: string;
  slug: string;
  display_order: number;
  image?: string;
}

const CATEGORY_IMAGES: Record<string, string> = {
  "black-abayas": "/images/collection1/black abayas.png",
  "bride-abayas": "/images/collection1/Bridal abayas.png",
  "colorful-abayas": "/images/collection1/colourful abayas.png",
  "blazer-abayas": "/images/collection1/Blazer abayas.jpg",
  "summer-abayas": "/images/collection1/Summer abayas.jpg",
  "winter-abayas": "/images/collection1/winter abayas.jpg",
  "traditional-abayas": "/images/collection1/Traditional abayas.jpg",
  "dresses": "/images/collection1/Dresses.jpg",
  "suits": "/images/collection1/Suits.png",
  "sports-suits": "/images/collection1/sports suits.jpg",
  "couple-suits": "/images/collection1/couple suits.jpg",
  "shoes": "/images/collection2/shoes.jpg",
  "bags": "/images/collection2/Bags.jpg",
  "perfumes": "/images/collection2/perfumes.jpg",
  "accessories": "/images/collection2/Acsessories.jpg",
};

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
        // 1. Fetch all active categories from Supabase
        const { data: catData, error: catError } = await supabase
          .from("categories")
          .select("id, name_en, name_tr, name_ar, slug, display_order, is_active")
          .eq("is_active", true)
          .order("display_order", { ascending: true });

        if (catError) throw catError;

        // 2. Fetch one primary product image per category as potential fallback
        const { data: prodData } = await supabase
          .from("products")
          .select("id, category_id")
          .eq("active", true);

        let fallbackImages: Record<number, string> = {};
        if (prodData && prodData.length > 0) {
          const productIds = prodData.map((p) => p.id);
          const { data: imgData } = await supabase
            .from("product_images")
            .select("product_id, image_url")
            .in("product_id", productIds)
            .order("display_order", { ascending: true });

          (prodData || []).forEach((prod) => {
            if (!fallbackImages[prod.category_id]) {
              const matchedImg = imgData?.find((img) => img.product_id === prod.id);
              if (matchedImg) {
                fallbackImages[prod.category_id] = matchedImg.image_url;
              }
            }
          });
        }

        const mappedCategories: Category[] = (catData || []).map((cat) => ({
          ...cat,
          image: CATEGORY_IMAGES[cat.slug] || fallbackImages[cat.id] || "/images/collection1/black abayas.png",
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

          {/* Categories Grid */}
          {!loading && !error && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-[14px] md:gap-[18px] xl:gap-[16px]">
              {categories.map((cat) => {
                const name = getCategoryName(cat);
                return (
                  <Link
                    key={cat.id}
                    href={`/category/${cat.slug}`}
                    className="block w-full outline-none focus-visible:ring-2 focus-visible:ring-[#B99558]"
                  >
                    <div className="relative overflow-hidden group cursor-pointer w-full bg-neutral-100 select-none aspect-square">
                      <Image
                        src={cat.image || "/images/collection1/black abayas.png"}
                        alt={name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition-all duration-[850ms] ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-[1.08] group-hover:brightness-[0.88] group-hover:contrast-[1.08]"
                      />

                      <div className="absolute inset-0 bg-[#351E28]/20 group-hover:bg-[#351E28]/30 transition-colors duration-[850ms] ease-out z-10" />

                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 z-20">
                        <h2
                          className={`text-xl sm:text-[22px] md:text-[24px] text-[#FFFFF4] font-serif uppercase ${titleTracking} font-extralight mb-3 transition-transform duration-700 ease-out`}
                        >
                          {name}
                        </h2>

                        <span
                          className={`relative py-1 group/shop text-xs sm:text-xs text-[#FFFFF4] ${shopTracking} font-light uppercase transition-all duration-500 ease-out`}
                        >
                          {shopNowText}
                          <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[1px] bg-[#FFFFF4] transition-all duration-500 ease-out group-hover/shop:w-full" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

        </div>
      </main>
    </>
  );
}

