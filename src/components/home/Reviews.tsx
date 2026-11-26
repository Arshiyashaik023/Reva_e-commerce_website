"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/app/sections/Navbar";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Review {
  id: string | number;
  created_at?: string;
  review_image: string;
  display_order: number;
  is_active: boolean;
}

const TRANSLATIONS = {
  en: {
    heading: "Loved by Our Customers",
    subheading: "Real reviews shared by our customers.",
    loading: "Loading reviews...",
    error: "Failed to load reviews.",
    empty: "No customer reviews to show right now.",
  },
  tr: {
    heading: "Müşterilerimiz Tarafından Sevilenler",
    subheading: "Müşterilerimiz tarafından paylaşılan gerçek yorumlar.",
    loading: "Yorumlar yükleniyor...",
    error: "Yorumlar yüklenemedi.",
    empty: "Şu anda gösterilecek müşteri yorumu yok.",
  },
  ar: {
    heading: "نال إعجاب عملائنا",
    subheading: "آراء حقيقية شاركها عملاؤنا.",
    loading: "جاري تحميل الآراء...",
    error: "فشل في تحميل الآراء.",
    empty: "لا توجد آراء للعملاء لعرضها الآن.",
  },
};

export default function Reviews() {
  const { currentLanguage } = useLanguage();
  const t = TRANSLATIONS[currentLanguage.code as keyof typeof TRANSLATIONS] || TRANSLATIONS.en;
  const isAr = currentLanguage.code === "ar";

  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Touch Swipe State
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  // Fetch reviews from Supabase
  useEffect(() => {
    async function fetchReviews() {
      try {
        setIsLoading(true);
        const { data, error: fetchError } = await supabase
          .from("reviews")
          .select("id, created_at, review_image, display_order, is_active")
          .eq("is_active", true)
          .order("display_order", { ascending: true })
          .order("id", { ascending: true });

        if (fetchError) {
          throw fetchError;
        }

        setReviews(data || []);
      } catch (err: unknown) {
        console.error("Error loading reviews:", err);
        setError(err instanceof Error ? err.message : "Database fetch failed");
      } finally {
        setIsLoading(false);
      }
    }

    fetchReviews();
  }, []);

  const nextSlide = useCallback(() => {
    if (reviews.length === 0) return;
    setActiveIndex((prev) => (prev + 1) % reviews.length);
  }, [reviews.length]);

  const prevSlide = useCallback(() => {
    if (reviews.length === 0) return;
    setActiveIndex((prev) => (prev - 1 + reviews.length) % reviews.length);
  }, [reviews.length]);

  // Autoplay Effect (6 seconds)
  useEffect(() => {
    if (reviews.length <= 1 || isPaused) return;

    const timer = setInterval(() => {
      nextSlide();
    }, 4000);

    return () => clearInterval(timer);
  }, [nextSlide, reviews.length, isPaused]);

  // Swipe handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const minSwipeDistance = 50;

    // Swipe left (advance slide)
    if (distance > minSwipeDistance) {
      if (isAr) {
        prevSlide();
      } else {
        nextSlide();
      }
    }
    // Swipe right (previous slide)
    else if (distance < -minSwipeDistance) {
      if (isAr) {
        nextSlide();
      } else {
        prevSlide();
      }
    }
  };

  if (isLoading) {
    return (
      <section className="bg-white py-[60px] md:py-[80px] xl:py-[100px] w-full flex flex-col overflow-hidden">
        <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 xl:px-16 flex flex-col items-center justify-center">
          <div className="text-center mb-8 max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] text-[#351E28] font-serif font-extralight leading-tight animate-pulse">
              {t.heading}
            </h2>
            <p className="text-sm md:text-[15px] text-[#351E28]/60 tracking-wider font-light mt-3 sm:mt-4">
              {t.loading}
            </p>
          </div>
          <div className="w-full max-w-[460px] aspect-[3/4.2] rounded-[24px] bg-neutral-100 animate-pulse shadow-md relative overflow-hidden" />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="bg-white py-[60px] md:py-[80px] xl:py-[100px] w-full flex flex-col overflow-hidden">
        <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 xl:px-16 flex flex-col items-center justify-center text-center">
          <h2 className="text-3xl text-[#351E28] font-serif font-extralight mb-4">
            {t.heading}
          </h2>
          <p className="text-sm text-[#351E28]/60 mb-6 font-light">{t.error}</p>
          <div className="text-xs text-red-500 bg-red-50 px-4 py-2 rounded-md font-mono">
            {error}
          </div>
        </div>
      </section>
    );
  }

  if (reviews.length === 0) {
    return (
      <section className="bg-white py-[60px] md:py-[80px] xl:py-[100px] w-full flex flex-col overflow-hidden">
        <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 xl:px-16 flex flex-col items-center justify-center text-center">
          <h2 className="text-3xl text-[#351E28] font-serif font-extralight mb-4">
            {t.heading}
          </h2>
          <p className="text-sm text-[#351E28]/60 font-light">{t.empty}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-white mt-6 md:mt-8 pb-[30px] md:pb-[50px] xl:pb-[70px] w-full flex flex-col">
      <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 xl:px-16 flex flex-col items-center">
        {/* Section Header */}
        <div className="text-center mb-5 md:mb-6 max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl lg:text-[34px] text-[#351E28] font-serif font-extralight leading-tight">
            {t.heading}
          </h2>
        </div>

        {/* Carousel & Arrows Container */}
        <div className="relative w-full max-w-[290px] sm:max-w-[340px] md:max-w-[380px] lg:max-w-[400px] px-2 sm:px-0">

          {/* Carousel Viewport (Card) */}
          <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className="w-full overflow-hidden rounded-[20px] md:rounded-[24px] bg-white shadow-[0_8px_30px_rgba(53,30,40,1)] border border-neutral-100/70 hover:shadow-[0_16px_40px_rgba(53,30,40,0.08)] hover:-translate-y-1 transition-all duration-[600ms] ease-out cursor-pointer relative"
          >
            <div
              className="flex transition-transform ease-in-out duration-[700ms]"
              style={{
                transform: `translate3d(-${activeIndex * 100}%, 0, 0)`,
              }}
            >
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="w-full flex-shrink-0 relative h-[310px] sm:h-[360px] md:h-[410px] lg:h-[440px] xl:h-[460px] bg-white flex items-center justify-center p-1"
                >
                  <div className="relative w-full h-full rounded-[14px] overflow-hidden">
                    <Image
                      src={review.review_image}
                      alt={`Customer Review ${review.id}`}
                      fill
                      loading="lazy"
                      unoptimized
                      className="object-cover rounded-[14px] select-none pointer-events-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Left Arrow Button */}
          {reviews.length > 1 && (
            <button
              onClick={isAr ? nextSlide : prevSlide}
              className="absolute top-1/2 -translate-y-1/2 -left-4 md:-left-12 z-10 w-9.5 h-9.5 flex items-center justify-center rounded-full border border-neutral-200/80 bg-white/95 text-[#351E28] hover:bg-[#B99558] hover:text-white hover:border-[#B99558] transition-all duration-300 shadow-[0_3px_10px_rgba(0,0,0,0.03)] cursor-pointer"
              aria-label="Previous review"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
            </button>
          )}

          {/* Right Arrow Button */}
          {reviews.length > 1 && (
            <button
              onClick={isAr ? prevSlide : nextSlide}
              className="absolute top-1/2 -translate-y-1/2 -right-4 md:-right-12 z-10 w-9.5 h-9.5 flex items-center justify-center rounded-full border border-neutral-200/80 bg-white/95 text-[#351E28] hover:bg-[#B99558] hover:text-white hover:border-[#B99558] transition-all duration-300 shadow-[0_3px_10px_rgba(0,0,0,0.03)] cursor-pointer"
              aria-label="Next review"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          )}
        </div>

        {/* Pagination Dots */}
        {reviews.length > 1 && (
          <div className="flex justify-center gap-2 mt-4.5">
            {reviews.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveIndex(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${idx === activeIndex
                  ? "bg-[#B99558] w-4.5"
                  : "bg-[#351E28]/15 w-1.5 hover:bg-[#351E28]/35"
                  }`}
                aria-label={`Go to review ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
