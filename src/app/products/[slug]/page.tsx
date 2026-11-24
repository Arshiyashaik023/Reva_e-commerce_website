"use client";

import React, { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import Navbar from "@/app/sections/Navbar";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/app/sections/Navbar/providers/LanguageProvider";
import { useCountryCurrency } from "@/app/sections/Navbar/providers/CountryCurrencyProvider";
import { useCart } from "@/app/sections/Navbar";
import { calculateProductDiscount } from "@/lib/discountUtils";

interface Product {
  id: number;
  name_en: string;
  name_tr: string;
  name_ar: string;
  slug: string;
  description_en: string;
  description_tr: string;
  description_ar: string;
  price: number;
  category_id: number;
  discount_price?: number | null;
  discount_active?: boolean | null;
  discount_label?: string | null;
  discount_start_at?: string | null;
  discount_end_at?: string | null;
}

interface ProductImage {
  id: string;
  image_url: string;
  display_order: number;
}

interface ProductColor {
  id: string;
  name: string;
  hex_code: string;
}

interface ProductSize {
  id: string;
  name: string;
  display_order: number;
}

interface ProductVariant {
  id: string;
  color_id: string;
  size_id: string;
  stock_quantity: number;
}

const DETAIL_TRANSLATIONS = {
  en: {
    color: "Color",
    size: "Size",
    sizeChart: "Size Chart",
    addToBag: "Add to Bag",
    buyNow: "Buy Now",
    outOfStock: "Out of Stock",
    youMayAlsoLike: "You May Also Like",
    loading: "Loading product details...",
    notFound: "Product not found",
    backHome: "Back to Home",
    stockLeft: (qty: number) => `Stock: ${qty} pieces left`,
    selectSize: "Select size to check stock",
    addedToBag: "Added to bag!",
    combinationUnavailable: "Selected combination is unavailable"
  },
  tr: {
    color: "Renk",
    size: "Beden",
    sizeChart: "Beden Tablosu",
    addToBag: "Sepete Ekle",
    buyNow: "Hemen Satın Al",
    outOfStock: "Stokta Yok",
    youMayAlsoLike: "Bunlar da Hoşunuza Gidebilir",
    loading: "Ürün detayları yükleniyor...",
    notFound: "Ürün bulunamadı",
    backHome: "Ana Sayfaya Dön",
    stockLeft: (qty: number) => `Stok: ${qty} adet kaldı`,
    selectSize: "Stoku kontrol etmek için beden seçin",
    addedToBag: "Sepete eklendi!",
    combinationUnavailable: "Seçilen kombinasyon mevcut değil"
  },
  ar: {
    color: "اللون",
    size: "المقاس",
    sizeChart: "دليل المقاسات",
    addToBag: "إضافة إلى الحقيبة",
    buyNow: "شراء الآن",
    outOfStock: "نفد من المخزن",
    youMayAlsoLike: "قد يعجبك أيضاً",
    loading: "جاري تحميل تفاصيل المنتج...",
    notFound: "المنتج غير موجود",
    backHome: "العودة إلى الرئيسية",
    stockLeft: (qty: number) => `المخزون: ${qty} قطع متبقية`,
    selectSize: "اختر المقاس للتحقق من المخزون",
    addedToBag: "تم الإضافة إلى الحقيبة!",
    combinationUnavailable: "الخيار المحدد غير متوفر"
  },
};

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const { currentLanguage } = useLanguage();
  const { currentCountry, convertPrice, formatPrice } = useCountryCurrency();
  const { addToCart, setIsCartOpen } = useCart();
  const router = useRouter();
  const isAr = currentLanguage.code === "ar";
  const t = DETAIL_TRANSLATIONS[currentLanguage.code as keyof typeof DETAIL_TRANSLATIONS] || DETAIL_TRANSLATIONS.en;

  const [product, setProduct] = useState<Product | null>(null);
  const [images, setImages] = useState<ProductImage[]>([]);
  const [colors, setColors] = useState<ProductColor[]>([]);
  const [sizes, setSizes] = useState<ProductSize[]>([]);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<(Product & { image_url?: string })[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Gallery States
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(0);

  // Desktop Hover Zoom States
  const [zoomStyle, setZoomStyle] = useState<React.CSSProperties>({});
  const imageContainerRef = useRef<HTMLDivElement>(null);

  // Options Selection States
  const [selectedColor, setSelectedColor] = useState<ProductColor | null>(null);
  const [selectedSize, setSelectedSize] = useState<ProductSize | null>(null);

  // Fetch product data and details
  useEffect(() => {
    if (!slug) return;

    async function loadProductData() {
      try {
        setLoading(true);
        // 1. Fetch Product
        const { data: prodData, error: prodError } = await supabase
          .from("products")
          .select("*")
          .eq("slug", slug)
          .eq("active", true)
          .maybeSingle();

        if (prodError) throw prodError;
        if (!prodData) {
          setError("Product not found");
          setLoading(false);
          return;
        }

        setProduct(prodData);

        // 2. Fetch Images, Colors, Sizes, Variants in Parallel
        const [imagesRes, colorsRes, sizesRes, variantsRes] = await Promise.all([
          supabase
            .from("product_images")
            .select("id, image_url, display_order")
            .eq("product_id", prodData.id)
            .order("display_order", { ascending: true }),
          supabase
            .from("product_colors")
            .select("id, name, hex_code")
            .eq("product_id", prodData.id)
            .order("display_order", { ascending: true }),
          supabase
            .from("product_sizes")
            .select("id, name, display_order")
            .eq("product_id", prodData.id)
            .order("display_order", { ascending: true }),
          supabase
            .from("product_variants")
            .select("id, color_id, size_id, stock_quantity")
            .eq("product_id", prodData.id),
        ]);

        if (imagesRes.error) throw imagesRes.error;
        if (colorsRes.error) throw colorsRes.error;
        if (sizesRes.error) throw sizesRes.error;
        if (variantsRes.error) throw variantsRes.error;

        setImages(imagesRes.data || []);
        setColors(colorsRes.data || []);

        // Sort sizes by display_order
        const sortedSizes = (sizesRes.data || []).sort((a, b) => a.display_order - b.display_order);
        setSizes(sortedSizes);

        setVariants(variantsRes.data || []);

        // Set defaults
        if (colorsRes.data && colorsRes.data.length > 0) {
          setSelectedColor(colorsRes.data[0]);
        }

        // 3. Fetch Related Products (same category, active, limit 4)
        const { data: relData, error: relError } = await supabase
          .from("products")
          .select("id, name_en, name_tr, name_ar, description_en, description_tr, description_ar, slug, price, category_id, discount_price, discount_active, discount_label, discount_start_at, discount_end_at")
          .eq("category_id", prodData.category_id)
          .neq("id", prodData.id)
          .eq("active", true)
          .limit(4);

        if (relError) throw relError;

        if (relData && relData.length > 0) {
          const relIds = relData.map((r) => r.id);
          const { data: relImages, error: relImgError } = await supabase
            .from("product_images")
            .select("product_id, image_url")
            .in("product_id", relIds)
            .order("display_order", { ascending: true });

          if (relImgError) throw relImgError;

          const relProductsWithImages = relData.map((rp) => {
            const primaryImg = relImages?.find((img) => img.product_id === rp.id);
            return {
              ...rp,
              image_url: primaryImg?.image_url,
            };
          });

          setRelatedProducts(relProductsWithImages);
        } else {
          setRelatedProducts([]);
        }

      } catch (err: any) {
        console.error("Error loading product detail page:", err);
        setError(err.message || "Failed to load product details");
      } finally {
        setLoading(false);
      }
    }

    loadProductData();
  }, [slug]);

  // Handle Desktop Image Zoom (Cursor tracking - VERY SUBTLE transform: scale(1.04))
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageContainerRef.current) return;
    const { left, top, width, height } = imageContainerRef.current.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomStyle({
      transformOrigin: `${x}% ${y}%`,
      transform: "scale(1.04)",
    });
  };

  const handleMouseLeave = () => {
    setZoomStyle({
      transformOrigin: "center",
      transform: "scale(1)",
    });
  };

  // Get current translation values for fields
  const getProductField = (field: "name" | "description") => {
    if (!product) return "";
    const lang = currentLanguage.code;
    if (field === "name") {
      if (lang === "ar") return product.name_ar || product.name_en;
      if (lang === "tr") return product.name_tr || product.name_en;
      return product.name_en;
    } else {
      if (lang === "ar") return product.description_ar || product.description_en;
      if (lang === "tr") return product.description_tr || product.description_en;
      return product.description_en;
    }
  };

  const getRelatedProductName = (rel: Product) => {
    const lang = currentLanguage.code;
    if (lang === "ar") return rel.name_ar || rel.name_en;
    if (lang === "tr") return rel.name_tr || rel.name_en;
    return rel.name_en;
  };

  // Determine Size Stock Availability based on Selected Color and Variants
  const isSizeAvailable = (sizeId: string) => {
    if (!selectedColor) return true;
    const variant = variants.find(
      (v) => v.color_id === selectedColor.id && v.size_id === sizeId
    );
    return variant ? variant.stock_quantity > 0 : false;
  };

  // Get stock for selected size and color
  const getSelectedVariantStock = () => {
    if (!selectedColor || !selectedSize) return null;
    const variant = variants.find(
      (v) => v.color_id === selectedColor.id && v.size_id === selectedSize.id
    );
    return variant ? variant.stock_quantity : 0;
  };

  // Verify entire product stock
  const isEntireProductOutOfStock = () => {
    if (variants.length === 0) return false;
    return variants.every((v) => v.stock_quantity === 0);
  };

  // Lightbox navigation
  const prevLightbox = (e: React.MouseEvent) => {
    e.stopPropagation();
    setLightboxIdx((prev) => (prev - 1 + images.length) % images.length);
  };

  const nextLightbox = (e: React.MouseEvent) => {
    e.stopPropagation();
    setLightboxIdx((prev) => (prev + 1) % images.length);
  };

  const handleAddToBag = (buyNow: boolean = false) => {
    if (!product || !selectedColor || !selectedSize) return;

    const variant = variants.find(
      (v) => v.color_id === selectedColor.id && v.size_id === selectedSize.id
    );

    if (!variant) {
      alert(t.combinationUnavailable);
      return;
    }

    const discount = calculateProductDiscount(product);

    const item = {
      productId: product.id,
      variantId: variant.id,
      nameEn: product.name_en,
      nameTr: product.name_tr || product.name_en,
      nameAr: product.name_ar || product.name_en,
      slug: product.slug,
      colorName: selectedColor.name,
      sizeName: selectedSize.name,
      quantity: 1,
      priceTry: discount.effectivePrice,
      originalPriceTry: discount.originalPrice,
      discountAmountTry: discount.originalPrice - discount.effectivePrice,
      discountLabel: discount.discountLabel,
      weightKg: (product as any).weight_kg || 0.8,
      imageUrl: images[0]?.image_url || "",
      stock: variant.stock_quantity
    };

    const res = addToCart(item);
    if (!res.success) {
      alert(res.message || "Error adding item to bag");
    } else {
      if (buyNow) {
        router.push("/checkout");
      } else {
        setIsCartOpen(true);
      }
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-white flex items-center justify-center pt-24">
          <p className="text-sm font-light tracking-[0.2em] text-[#351E28] uppercase animate-pulse">
            {t.loading}
          </p>
        </div>
      </>
    );
  }

  if (error || !product) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-white flex flex-col items-center justify-center pt-24 gap-6">
          <p className="text-lg text-neutral-500 font-light">{error || t.notFound}</p>
          <Link
            href="/"
            className="border border-[#351E28] px-8 py-3 text-xs tracking-[0.2em] uppercase hover:bg-[#351E28] hover:text-[#FFFFF4] transition-all duration-300"
          >
            {t.backHome}
          </Link>
        </div>
      </>
    );
  }

  const isOutOfStock = isEntireProductOutOfStock();
  const currentStock = getSelectedVariantStock();
  const discount = product ? calculateProductDiscount(product) : null;

  return (
    <>
      <Navbar />
      <main className="bg-white min-h-screen text-[#351E28] font-sans selection:bg-[#c9b8b0]/30 pt-24 lg:pt-32 pb-16">
        <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 xl:px-16">

          {/* Main Layout: Compact Two-Column Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">

            {/* Left Column: Compact Image & Gallery Section (lg:col-span-7) */}
            <div className="lg:col-span-7 flex flex-col gap-3">

              {/* Main Large Image Display - fit within viewport (max-h-[45vh] on mobile, max-h-[55vh] on desktop) */}
              <div
                ref={imageContainerRef}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                onClick={() => {
                  setLightboxIdx(activeImageIdx);
                  setLightboxOpen(true);
                }}
                className="relative aspect-[3/4] w-full max-h-[45vh] sm:max-h-[50vh] md:max-h-[55vh] overflow-hidden bg-neutral-50 cursor-zoom-in group border border-neutral-100 mx-auto"
              >
                {images.length > 0 ? (
                  <Image
                    src={images[activeImageIdx]?.image_url}
                    alt={getProductField("name")}
                    fill
                    sizes="(max-width: 1024px) 100vw, 55vw"
                    className="object-contain transition-transform duration-200 ease-out"
                    style={zoomStyle}
                    priority
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-xs text-neutral-400 font-light">
                    NO IMAGE AVAILABLE
                  </div>
                )}

                {/* Out of stock tag */}
                {isOutOfStock && (
                  <div className="absolute top-4 left-4 bg-[#351E28] text-[#FFFFF4] text-[10px] tracking-[0.2em] uppercase px-3 py-1.5 z-10 font-light">
                    {t.outOfStock}
                  </div>
                )}

                {/* Discount Badge */}
                {discount?.hasDiscount && (
                  <div className="absolute top-4 right-4 z-10 flex flex-col gap-1 items-end">
                    <span className="bg-[#351E28] text-[#FFFFF4] text-[10px] tracking-[0.2em] uppercase px-3 py-1 font-light shadow-md">
                      -{discount.discountPercentage}%
                    </span>
                    {discount.discountLabel && (
                      <span className="bg-[#B99558] text-[#351E28] text-[9px] tracking-widest uppercase px-2 py-0.5 font-medium shadow-md">
                        {discount.discountLabel}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Thumbnails Grid - kept close below the image to reduce scroll height */}
              {images.length > 1 && (
                <div className="grid grid-cols-5 gap-2 max-w-[450px] mx-auto w-full">
                  {images.map((img, idx) => (
                    <button
                      key={img.id}
                      onClick={() => setActiveImageIdx(idx)}
                      className={`relative aspect-[3/4] w-full overflow-hidden border bg-neutral-50 transition-colors duration-300 ${activeImageIdx === idx ? "border-[#B99558]" : "border-transparent hover:border-[#351E28]/30"
                        }`}
                    >
                      <Image
                        src={img.image_url}
                        alt={`${getProductField("name")} thumbnail ${idx + 1}`}
                        fill
                        sizes="10vw"
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Column: Product Info Section (lg:col-span-5) */}
            <div className={`lg:col-span-5 flex flex-col gap-5 ${isAr ? "text-right" : "text-left"}`} dir={isAr ? "rtl" : "ltr"}>

              {/* Product Title & Price */}
              <div className="flex flex-col gap-2">
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-serif font-extralight uppercase tracking-wider leading-tight text-[#351E28]">
                  {getProductField("name")}
                </h1>
                <div className="flex items-baseline gap-3 flex-wrap">
                  {discount?.hasDiscount ? (
                    <>
                      <span className="text-lg lg:text-xl font-medium text-[#B99558] tracking-widest">
                        {formatPrice(convertPrice(discount.effectivePrice, "TRY"))}
                      </span>
                      <span className="text-sm lg:text-base font-light text-neutral-400 line-through tracking-wider">
                        {formatPrice(convertPrice(discount.originalPrice, "TRY"))}
                      </span>
                      <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-[2px] tracking-wider">
                        -{discount.discountPercentage}%
                      </span>
                      {discount.discountLabel && (
                        <span className="text-[10px] uppercase font-light text-[#B99558] tracking-widest border border-[#B99558]/30 px-2 py-0.5 rounded-[2px]">
                          {discount.discountLabel}
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="text-base lg:text-lg font-light text-[#B99558] tracking-widest">
                      {formatPrice(convertPrice(product.price, "TRY"))}
                    </span>
                  )}
                </div>
              </div>

              <div className="h-[1px] w-full bg-neutral-100" />

              {/* Product Colors */}
              {colors.length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="text-[10px] font-normal tracking-[0.2em] uppercase text-neutral-400">
                    {t.color}: {selectedColor?.name}
                  </span>
                  <div className="flex items-center gap-2.5">
                    {colors.map((col) => (
                      <button
                        key={col.id}
                        onClick={() => {
                          setSelectedColor(col);
                          setSelectedSize(null); // Reset size selection when color changes
                        }}
                        aria-label={`Select color ${col.name}`}
                        className={`w-6 h-6 rounded-full flex items-center justify-center border transition-all duration-300 ${selectedColor?.id === col.id ? "border-[#B99558] scale-110" : "border-transparent hover:scale-105"
                          }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-black/10"
                          style={{ backgroundColor: col.hex_code }}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Product Sizes & Size Chart */}
              {sizes.length > 0 && (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-normal tracking-[0.2em] uppercase text-neutral-400">
                      {t.size}: {selectedSize?.name || ""}
                    </span>
                    <Link
                      href="/size-guide"
                      className="text-[10px] font-light tracking-[0.15em] uppercase text-[#B99558] hover:text-[#351E28] transition-colors duration-300 underline underline-offset-4"
                    >
                      {t.sizeChart}
                    </Link>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {sizes.map((sz) => {
                      const available = isSizeAvailable(sz.id);
                      return (
                        <button
                          key={sz.id}
                          disabled={!available}
                          onClick={() => setSelectedSize(sz)}
                          className={`min-w-[40px] h-[40px] px-2.5 border text-xs tracking-wider flex items-center justify-center transition-all duration-300 relative ${!available
                              ? "border-neutral-100 text-neutral-300 cursor-not-allowed"
                              : selectedSize?.id === sz.id
                                ? "border-[#B99558] bg-[#351E28] text-[#FFFFF4] font-medium"
                                : "border-neutral-200 text-[#351E28] hover:border-[#351E28]/60"
                            }`}
                        >
                          {sz.name}
                          {!available && (
                            <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                              <span className="w-[80%] h-[1px] bg-neutral-300 rotate-45 transform" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Stock display directly below size selections */}
              <div className="text-[11px] font-light tracking-wide text-neutral-400">
                {selectedColor && selectedSize ? (
                  currentStock !== null ? (
                    currentStock > 0 ? (
                      <span className="text-emerald-600 font-medium">{t.stockLeft(currentStock)}</span>
                    ) : (
                      <span className="text-red-500 font-medium">{t.outOfStock}</span>
                    )
                  ) : (
                    <span className="text-red-500 font-medium">{t.outOfStock}</span>
                  )
                ) : (
                  <span>{t.selectSize}</span>
                )}
              </div>

              {/* Action Buttons: Add to Bag & Buy Now */}
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => handleAddToBag(false)}
                  disabled={isOutOfStock || !selectedColor || !selectedSize || (currentStock !== null && currentStock === 0)}
                  className={`w-full py-3.5 text-[11px] tracking-[0.25em] uppercase font-light transition-all duration-500 ${isOutOfStock || !selectedColor || !selectedSize || (currentStock !== null && currentStock === 0)
                      ? "bg-neutral-100 text-neutral-400 cursor-not-allowed"
                      : "bg-[#351E28] text-[#FFFFF4] hover:bg-[#B99558] cursor-pointer"
                    }`}
                >
                  {isOutOfStock || (currentStock !== null && currentStock === 0) ? t.outOfStock : t.addToBag}
                </button>

                <button
                  onClick={() => handleAddToBag(true)}
                  disabled={isOutOfStock || !selectedColor || !selectedSize || (currentStock !== null && currentStock === 0)}
                  className={`w-full py-3.5 text-[11px] tracking-[0.25em] uppercase font-light transition-all duration-500 ${isOutOfStock || !selectedColor || !selectedSize || (currentStock !== null && currentStock === 0)
                      ? "bg-neutral-100 text-neutral-400 cursor-not-allowed"
                      : "border border-[#351E28] text-[#351E28] hover:bg-[#351E28] hover:text-[#FFFFF4] cursor-pointer"
                    }`}
                >
                  {t.buyNow}
                </button>
              </div>

              <div className="h-[1px] w-full bg-neutral-100" />

              {/* Product Description */}
              {getProductField("description") && (
                <div className="flex flex-col gap-2">
                  <p className="text-[13px] leading-relaxed font-light text-neutral-600 whitespace-pre-wrap">
                    {getProductField("description")}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Related Products Section ("You May Also Like") */}
          {relatedProducts.length > 0 && (
            <div className="mt-16 lg:mt-24 border-t border-neutral-100 pt-12">
              <h2 className="text-lg sm:text-xl lg:text-[24px] font-serif font-extralight uppercase tracking-widest text-center mb-8 text-[#351E28]">
                {t.youMayAlsoLike}
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                {relatedProducts.map((rel) => {
                  const relDiscount = calculateProductDiscount(rel);
                  return (
                    <Link
                      key={rel.id}
                      href={`/products/${rel.slug}`}
                      className="group flex flex-col text-center p-1.5 sm:p-2 border border-transparent transition-all duration-300 hover:shadow-[0_0_15px_rgba(185,149,88,0.12)] hover:bg-[#B99558]/3 rounded-[2px] relative"
                    >
                      <div className="relative aspect-[3/4] w-full overflow-hidden bg-neutral-50 mb-3 border border-neutral-100">
                        {rel.image_url ? (
                          <Image
                            src={rel.image_url}
                            alt={getRelatedProductName(rel)}
                            fill
                            sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
                            className="object-cover transition-transform duration-[600ms] ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center text-xs text-neutral-400 font-light">
                            NO IMAGE
                          </div>
                        )}

                        {relDiscount.hasDiscount && (
                          <div className="absolute top-2 left-2 z-10 flex flex-col gap-1 items-start">
                            <span className="bg-[#351E28] text-[#FFFFF4] text-[9px] tracking-wider uppercase px-1.5 py-0.5 font-light">
                              -{relDiscount.discountPercentage}%
                            </span>
                          </div>
                        )}
                      </div>
                      <h3 className="text-xs tracking-widest font-light text-[#351E28] uppercase group-hover:text-[#B99558] transition-colors duration-300 line-clamp-1">
                        {getRelatedProductName(rel)}
                      </h3>
                      <div className="flex items-center justify-center gap-2 mt-1 flex-wrap">
                        {relDiscount.hasDiscount ? (
                          <>
                            <span className="text-[12px] font-medium text-[#B99558]">
                              {formatPrice(convertPrice(relDiscount.effectivePrice, "TRY"))}
                            </span>
                            <span className="text-[11px] font-light text-neutral-400 line-through">
                              {formatPrice(convertPrice(relDiscount.originalPrice, "TRY"))}
                            </span>
                          </>
                        ) : (
                          <span className="text-[12px] font-light text-neutral-400">
                            {formatPrice(convertPrice(rel.price, "TRY"))}
                          </span>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Lightbox / Fullscreen Image Viewer Modal */}
      {lightboxOpen && images.length > 0 && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center p-4 transition-opacity duration-300"
          onClick={() => setLightboxOpen(false)}
        >
          {/* Close Button */}
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-6 right-6 text-white/70 hover:text-white transition-colors duration-300 p-2 cursor-pointer"
            aria-label="Close fullscreen gallery"
          >
            <X className="w-6 h-6" strokeWidth={1.5} />
          </button>

          {/* Navigation Controls */}
          <div
            className="relative w-full max-w-[90vh] aspect-[3/4] max-h-[80vh] flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={images[lightboxIdx]?.image_url}
              alt={`${getProductField("name")} fullscreen view`}
              fill
              className="object-contain"
              priority
            />

            {images.length > 1 && (
              <>
                <button
                  onClick={prevLightbox}
                  className="absolute left-2 text-white/50 hover:text-white transition-colors duration-300 p-3 bg-black/30 backdrop-blur-sm rounded-full cursor-pointer"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
                </button>
                <button
                  onClick={nextLightbox}
                  className="absolute right-2 text-white/50 hover:text-white transition-colors duration-300 p-3 bg-black/30 backdrop-blur-sm rounded-full cursor-pointer"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
                </button>
              </>
            )}
          </div>

          {/* Lightbox Thumbnails */}
          {images.length > 1 && (
            <div
              className="mt-6 flex items-center gap-2 overflow-x-auto max-w-full px-4 py-2"
              onClick={(e) => e.stopPropagation()}
            >
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  onClick={() => setLightboxIdx(idx)}
                  className={`relative w-12 h-16 overflow-hidden flex-shrink-0 border transition-all duration-300 ${lightboxIdx === idx ? "border-[#B99558] scale-105" : "border-neutral-700 opacity-60 hover:opacity-100"
                    }`}
                >
                  <Image
                    src={img.image_url}
                    alt=""
                    fill
                    sizes="50px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
