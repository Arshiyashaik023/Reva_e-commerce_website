"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/app/sections/Navbar";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/app/sections/Navbar/providers/LanguageProvider";
import { useCountryCurrency } from "@/app/sections/Navbar/providers/CountryCurrencyProvider";
import { translations } from "@/lib/translations";
import { calculateProductDiscount } from "@/lib/discountUtils";
import { useStorefrontCategories } from "@/hooks/useStorefrontCategories";
import { getCategoryDisplayName } from "@/lib/categoryUtils";

interface Product {
  id: number;
  name_en: string;
  name_tr: string;
  name_ar: string;
  slug: string;
  price: number;
  category_id: number;
  discount_price?: number | null;
  discount_active?: boolean | null;
  discount_label?: string | null;
  discount_start_at?: string | null;
  discount_end_at?: string | null;
  image_url?: string;
}

export default function AllProductsPage() {
  const { currentLanguage } = useLanguage();
  const { convertPrice, formatPrice } = useCountryCurrency();
  const isAr = currentLanguage.code === "ar";
  const t = translations[currentLanguage.code as keyof typeof translations] || translations.en;

  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | "all">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { categories: activeCategories } = useStorefrontCategories();

  const displayedProducts =
    selectedCategory === "all"
      ? products
      : products.filter((p) => p.category_id === selectedCategory);

  useEffect(() => {
    async function loadAllProducts() {
      try {
        setLoading(true);
        // 1. Fetch all active products
        const { data: prodData, error: prodError } = await supabase
          .from("products")
          .select("id, name_en, name_tr, name_ar, slug, price, category_id, discount_price, discount_active, discount_label, discount_start_at, discount_end_at")
          .eq("active", true)
          .order("display_order", { ascending: true });

        if (prodError) throw prodError;

        if (prodData && prodData.length > 0) {
          // 2. Fetch primary images
          const productIds = prodData.map((p) => p.id);
          const { data: imgData, error: imgError } = await supabase
            .from("product_images")
            .select("product_id, image_url")
            .in("product_id", productIds)
            .order("display_order", { ascending: true });

          if (imgError) {
            console.error("Error loading product images:", imgError);
          }

          const imageMap: Record<number, string> = {};
          (imgData || []).forEach((img) => {
            if (!imageMap[img.product_id]) {
              imageMap[img.product_id] = img.image_url;
            }
          });

          const productsWithImages = prodData.map((prod) => ({
            ...prod,
            image_url: imageMap[prod.id],
          }));

          setProducts(productsWithImages);
        } else {
          setProducts([]);
        }
      } catch (err: any) {
        console.error("Error loading products:", err);
        setError(err.message || "Failed to load products");
      } finally {
        setLoading(false);
      }
    }

    loadAllProducts();
  }, []);

  const getProductName = (prod: Product) => {
    const lang = currentLanguage.code;
    if (lang === "ar") return prod.name_ar || prod.name_en;
    if (lang === "tr") return prod.name_tr || prod.name_en;
    return prod.name_en;
  };

  const pageTitle = t.nav.products || "All Products";

  return (
    <>
      <Navbar />
      <main className="bg-white min-h-screen text-[#351E28] font-sans selection:bg-[#c9b8b0]/30 pt-24 lg:pt-32 pb-16" dir={isAr ? "rtl" : "ltr"}>
        <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 xl:px-16">

          {/* Breadcrumb / Title */}
          <div className="mb-12 text-center">
            <h1 className="text-2xl sm:text-4xl lg:text-[46px] text-[#351E28] font-serif font-extralight uppercase tracking-widest leading-tight">
              {loading ? "..." : pageTitle}
            </h1>
            {!loading && (
              <div className="h-[1px] w-16 bg-[#B99558] mx-auto mt-4" />
            )}
          </div>

          {/* Category Filter Pills */}
          {!loading && activeCategories.length > 0 && (
            <div className="flex items-center justify-center gap-2 flex-wrap mb-10 px-2" role="tablist" aria-label="Category Filters">
              <button
                onClick={() => setSelectedCategory("all")}
                className={`px-4 py-1.5 text-[11px] sm:text-xs uppercase tracking-widest transition-all rounded-full border cursor-pointer ${
                  selectedCategory === "all"
                    ? "bg-[#351E28] text-[#FFFFF4] border-[#351E28]"
                    : "bg-transparent text-[#351E28]/70 border-[#351E28]/20 hover:border-[#351E28] hover:text-[#351E28]"
                }`}
              >
                {isAr ? "الكل" : currentLanguage.code === "tr" ? "TÜMÜ" : "ALL"}
              </button>
              {activeCategories.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                const name = getCategoryDisplayName(cat, currentLanguage.code, cat.slug);
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-4 py-1.5 text-[11px] sm:text-xs uppercase tracking-widest transition-all rounded-full border cursor-pointer ${
                      isSelected
                        ? "bg-[#351E28] text-[#FFFFF4] border-[#351E28]"
                        : "bg-transparent text-[#351E28]/70 border-[#351E28]/20 hover:border-[#351E28] hover:text-[#351E28]"
                    }`}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="animate-pulse flex flex-col gap-4">
                  <div className="aspect-[3/4] bg-neutral-100 w-full" />
                  <div className="h-4 bg-neutral-100 w-2/3 mx-auto" />
                  <div className="h-4 bg-neutral-100 w-1/3 mx-auto" />
                </div>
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
          {!loading && !error && displayedProducts.length === 0 && (
            <div className="text-center py-20">
              <p className="text-lg text-neutral-500 mb-6">
                {currentLanguage.code === "ar"
                  ? "لم يتم العثور على منتجات."
                  : currentLanguage.code === "tr"
                    ? "Ürün bulunamadı."
                    : "No products found."}
              </p>
              {selectedCategory !== "all" ? (
                <button
                  onClick={() => setSelectedCategory("all")}
                  className="inline-block border border-[#351E28] px-8 py-3 text-xs tracking-[0.2em] uppercase hover:bg-[#351E28] hover:text-[#FFFFF4] transition-all duration-300 cursor-pointer"
                >
                  {isAr ? "عرض جميع المنتجات" : currentLanguage.code === "tr" ? "TÜM ÜRÜNLERİ GÖSTER" : "VIEW ALL PRODUCTS"}
                </button>
              ) : (
                <Link
                  href="/"
                  className="inline-block border border-[#351E28] px-8 py-3 text-xs tracking-[0.2em] uppercase hover:bg-[#351E28] hover:text-[#FFFFF4] transition-all duration-300"
                >
                  {t.common.backToHome}
                </Link>
              )}
            </div>
          )}

          {/* Products Grid */}
          {!loading && !error && displayedProducts.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 md:gap-x-6 md:gap-y-12">
              {displayedProducts.map((prod, index) => {
                const discount = calculateProductDiscount(prod);
                return (
                  <Link
                    key={prod.id}
                    href={`/products/${prod.slug}`}
                    className="group flex flex-col focus-visible:outline-none p-1.5 sm:p-2 border border-transparent transition-all duration-300 hover:shadow-[0_0_15px_rgba(185,149,88,0.12)] hover:bg-[#B99558]/3 rounded-[2px] relative"
                  >
                    {/* Image Container with Zoom effect */}
                    <div className="relative aspect-[3/4] w-full overflow-hidden bg-neutral-50 mb-3 sm:mb-4">
                      {prod.image_url ? (
                        <Image
                          src={prod.image_url}
                          alt={getProductName(prod)}
                          fill
                          sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
                          className="object-cover transition-transform duration-[600ms] ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-[1.03]"
                          priority={index < 4}
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-xs text-neutral-400 font-light">
                          NO IMAGE
                        </div>
                      )}

                      {/* Discount Badges */}
                      {discount.hasDiscount && (
                        <div className="absolute top-2 left-2 z-10 flex flex-col gap-1 items-start">
                          <span className="bg-[#351E28] text-[#FFFFF4] text-[9px] sm:text-[10px] tracking-wider uppercase px-2 py-0.5 font-light shadow-sm">
                            -{discount.discountPercentage}%
                          </span>
                          {discount.discountLabel && (
                            <span className="bg-[#B99558] text-[#351E28] text-[8px] sm:text-[9px] tracking-widest uppercase px-1.5 py-0.5 font-medium shadow-sm">
                              {discount.discountLabel}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    {/* Product Metadata */}
                    <div className="text-center flex flex-col gap-1 px-1">
                      <h2 className="text-[12px] sm:text-sm font-light tracking-widest text-[#351E28] uppercase group-hover:text-[#B99558] transition-colors duration-300 line-clamp-1">
                        {getProductName(prod)}
                      </h2>
                      <div className="flex items-center justify-center gap-2 flex-wrap">
                        {discount.hasDiscount ? (
                          <>
                            <span className="text-[11px] sm:text-[13px] font-medium text-[#B99558] tracking-wider">
                              {formatPrice(convertPrice(discount.effectivePrice, "TRY"))}
                            </span>
                            <span className="text-[10px] sm:text-[11px] font-light text-neutral-400 line-through tracking-wider">
                              {formatPrice(convertPrice(discount.originalPrice, "TRY"))}
                            </span>
                          </>
                        ) : (
                          <span className="text-[11px] sm:text-[13px] font-light text-[#351E28]/70 tracking-wider">
                            {formatPrice(convertPrice(prod.price, "TRY"))}
                          </span>
                        )}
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

