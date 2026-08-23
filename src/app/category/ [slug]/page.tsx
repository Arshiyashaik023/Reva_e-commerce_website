"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import Navbar from "@/app/sections/Navbar";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/app/sections/Navbar/providers/LanguageProvider";
import { useCountryCurrency } from "@/app/sections/Navbar/providers/CountryCurrencyProvider";
import { CATEGORIES_TRANSLATIONS } from "@/components/home/CategoriesTranslations";

interface Category {
  id: number;
  name: string;
  slug: string;
}

interface Product {
  id: number;
  name: string;
  slug: string;
  price: number;
  image_url?: string;
}

const LOCAL_TRANSLATIONS = {
  en: {
    noProducts: "No products found in this category.",
    backHome: "Back to Home",
  },
  tr: {
    noProducts: "Bu kategoride ürün bulunamadı.",
    backHome: "Ana Sayfaya Dön",
  },
  ar: {
    noProducts: "لم يتم العثور على منتجات في هذه الفئة.",
    backHome: "العودة إلى الرئيسية",
  },
};

// Convert DB slug back to translation key
const getTranslationKeyFromSlug = (slug: string) => {
  if (slug === "dress") return "dresses";
  return slug.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
};

export default function CategoryPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const { currentLanguage } = useLanguage();
  const { currentCountry, convertPrice, formatPrice } = useCountryCurrency();
  const isAr = currentLanguage.code === "ar";

  const [category, setCategory] = useState<Category | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const t = LOCAL_TRANSLATIONS[currentLanguage.code as keyof typeof LOCAL_TRANSLATIONS] || LOCAL_TRANSLATIONS.en;
  const categoriesT = CATEGORIES_TRANSLATIONS[currentLanguage.code] || CATEGORIES_TRANSLATIONS.en;

  useEffect(() => {
    if (!slug) return;

    async function loadCategoryAndProducts() {
      try {
        setLoading(true);
        // 1. Fetch Category
        const { data: catData, error: catError } = await supabase
          .from("categories")
          .select("id, name, slug")
          .eq("slug", slug)
          .eq("is_active", true)
          .maybeSingle();

        if (catError) throw catError;
        if (!catData) {
          setError("Category not found");
          setLoading(false);
          return;
        }

        setCategory(catData);

        // 2. Fetch Products in Category
        const { data: prodData, error: prodError } = await supabase
          .from("products")
          .select("id, name, slug, price")
          .eq("category_id", catData.id)
          .eq("active", true)
          .order("display_order", { ascending: true });

        if (prodError) throw prodError;

        // 3. Fetch primary images for these products
        if (prodData && prodData.length > 0) {
          const productIds = prodData.map((p) => p.id);
          const { data: imgData, error: imgError } = await supabase
            .from("product_images")
            .select("product_id, image_url")
            .in("product_id", productIds)
            .order("display_order", { ascending: true });

          if (imgError) throw imgError;

          // Map first image to each product
          const productsWithImages = prodData.map((prod) => {
            const firstImg = imgData?.find((img) => img.product_id === prod.id);
            return {
              ...prod,
              image_url: firstImg?.image_url,
            };
          });

          setProducts(productsWithImages);
        } else {
          setProducts([]);
        }
      } catch (err: any) {
        console.error("Error loading category data:", err);
        setError(err.message || "Failed to load products");
      } finally {
        setLoading(false);
      }
    }

    loadCategoryAndProducts();
  }, [slug]);

  // Determine Translated Category Title
  const getCategoryTitle = () => {
    if (!category) return "";
    const key = getTranslationKeyFromSlug(category.slug);
    const translatedName =
      categoriesT.sections.section1.categories[key as keyof typeof categoriesT.sections.section1.categories] ||
      categoriesT.sections.section2.categories[key as keyof typeof categoriesT.sections.section2.categories];
    return translatedName || category.name;
  };

  const pageTitle = getCategoryTitle();

  return (
    <>
      <Navbar />
      <main className="bg-white min-h-screen text-[#351E28] font-sans selection:bg-[#c9b8b0]/30 pt-24 lg:pt-32 pb-16">
        <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 xl:px-16">

          {/* Breadcrumb / Title */}
          <div className={`mb-12 text-center ${isAr ? "rtl" : ""}`}>
            <h1 className="text-3xl sm:text-4xl lg:text-[46px] text-[#351E28] font-serif font-extralight uppercase tracking-widest leading-tight">
              {loading ? "..." : pageTitle}
            </h1>
            {!loading && (
              <div className="h-[1px] w-16 bg-[#B99558] mx-auto mt-4" />
            )}
          </div>

          {/* Loading State */}
          {loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="animate-pulse flex flex-col gap-4">
                  <div className="aspect-[3/4] bg-neutral-100 w-full" />
                  <div className="h-4 bg-neutral-100 w-2/3 mx-auto" />
                  <div className="h-4 bg-neutral-100 w-1/3 mx-auto" />
                </div>
              ))}
            </div>
          )}

          {/* Error / Empty State */}
          {!loading && (error || !category) && (
            <div className="text-center py-20">
              <p className="text-lg text-neutral-500 mb-6">{error || "Category not found"}</p>
              <Link
                href="/"
                className="inline-block border border-[#351E28] px-8 py-3 text-xs tracking-[0.2em] uppercase hover:bg-[#351E28] hover:text-[#FFFFF4] transition-all duration-300"
              >
                {t.backHome}
              </Link>
            </div>
          )}

          {/* Products Grid */}
          {!loading && category && !error && (
            products.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-lg text-neutral-500 mb-6">{t.noProducts}</p>
                <Link
                  href="/"
                  className="inline-block border border-[#351E28] px-8 py-3 text-xs tracking-[0.2em] uppercase hover:bg-[#351E28] hover:text-[#FFFFF4] transition-all duration-300"
                >
                  {t.backHome}
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-[16px] gap-y-[32px] md:gap-x-[24px] md:gap-y-[48px]">
                {products.map((prod) => (
                  <Link
                    key={prod.id}
                    href={`/products/${prod.slug}`}
                    //className="group flex flex-col focus-visible:outline-none"
                    className="group flex flex-col focus-visible:outline-none transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_15px_40px_rgba(53,30,40,0.18)]"
                  >
                    {/* Image Container with Zoom effect */}
                    <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#351E28]  mb-4">

                      {prod.image_url ? (
                        <Image
                          src={prod.image_url}
                          alt={prod.name}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                          //className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                          className="object-cover hover:opacity-30 transition-opacity duration-500"
                          priority={products.indexOf(prod) < 4}
                        />

                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-xs text-neutral-400 font-light">
                          NO IMAGE
                        </div>
                      )}
                      <div className="absolute inset-0 bg-[#351E28] opacity-0 group-hover:opacity-50 transition-opacity duration-500 pointer-events-none" />

                    </div>
                    {/* Product Metadata */}
                    <div className="text-center flex flex-col gap-1 px-2">
                      <h2 className="text-sm font-light tracking-widest text-[#351E28] uppercase group-hover:text-[#B99558] transition-colors duration-300 line-clamp-1">
                        {prod.name}
                      </h2>
                      <span className="text-[13px] font-light text-[#351E28]/70 tracking-wider">
                        {formatPrice(convertPrice(prod.price, "TRY"))}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )
          )}

        </div>
      </main>
    </>
  );
}
