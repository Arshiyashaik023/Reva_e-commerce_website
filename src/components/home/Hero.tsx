"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/app/sections/Navbar";
import { HERO_TRANSLATIONS } from "./HeroTranslations";

interface HeroSlideData {
  id: string | number;
  desktopImage: string;
  mobileImage: string;
  alt: string;
  title?: string | null;
  subtitle?: string | null;
}

const DEFAULT_SLIDES: HeroSlideData[] = [
  {
    id: "default-1",
    desktopImage: "/images/slide 1.png",
    mobileImage: "/images/mobile 1.png",
    alt: "Essential Minimalism Collection",
  },
  {
    id: "default-2",
    desktopImage: "/images/slide 2.png",
    mobileImage: "/images/mobile 2.png",
    alt: "The Art of Tailoring",
  },
  {
    id: "default-3",
    desktopImage: "/images/slide 3.png",
    mobileImage: "/images/mobile 3.png",
    alt: "Summer Edit",
  },
];

export default function Hero() {
  const { currentLanguage } = useLanguage();
  const [slides, setSlides] = useState<HeroSlideData[]>(DEFAULT_SLIDES);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Fetch live active hero slides from Supabase
  useEffect(() => {
    async function fetchHeroSlides() {
      try {
        const { data, error } = await supabase
          .from("hero_slides")
          .select("id, title, subtitle, image_url, displsyorder, is_active")
          .eq("is_active", true)
          .order("displsyorder", { ascending: true })
          .order("id", { ascending: true });

        if (!error && data && data.length > 0) {
          const dynamicSlides: HeroSlideData[] = data.map((s) => ({
            id: s.id,
            desktopImage: s.image_url,
            mobileImage: s.image_url,
            alt: s.title || "REVA Luxury Haute Couture",
            title: s.title,
            subtitle: s.subtitle,
          }));
          setSlides(dynamicSlides);
        } else {
          // If no slides in database or query error, maintain elegant fallback
          setSlides(DEFAULT_SLIDES);
        }
      } catch (err) {
        console.warn("Hero slides Supabase fetch warning, using fallback:", err);
        setSlides(DEFAULT_SLIDES);
      }
    }

    fetchHeroSlides();
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  }, [slides.length]);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  }, [slides.length]);

  const goToSlide = useCallback((index: number) => {
    setCurrentIndex(index);
  }, []);

  // Autoplay Logic (3.5 seconds)
  useEffect(() => {
    if (isPaused || slides.length <= 1) return;
    const timer = setInterval(() => {
      nextSlide();
    }, 3500);
    return () => clearInterval(timer);
  }, [nextSlide, isPaused, slides.length]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      const isInput =
        activeEl &&
        (activeEl.tagName === "INPUT" ||
          activeEl.tagName === "TEXTAREA" ||
          activeEl.hasAttribute("contenteditable"));
      if (isInput) return;

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        prevSlide();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        nextSlide();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [prevSlide, nextSlide]);

  // Drag/Pan Gesture Handler
  const handlePanEnd = (_event: unknown, info: { offset: { x: number; y: number } }) => {
    const swipeThreshold = 50;
    if (Math.abs(info.offset.y) < Math.abs(info.offset.x)) {
      if (info.offset.x < -swipeThreshold) {
        nextSlide();
      } else if (info.offset.x > swipeThreshold) {
        prevSlide();
      }
    }
  };

  const defaultTranslation =
    HERO_TRANSLATIONS[currentLanguage.code] || HERO_TRANSLATIONS.en;

  const currentSlide = slides[currentIndex] || slides[0] || DEFAULT_SLIDES[0];
  const hasCustomTitle = Boolean(currentSlide.title || currentSlide.subtitle);
  const slideTitle = currentSlide.title || defaultTranslation.title;
  const slideSubtitle = currentSlide.subtitle || defaultTranslation.subtitle;
  const shouldShowTextOverlay = hasCustomTitle || currentIndex === 0;

  return (
    <section
      ref={containerRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="New Season Fashion Showcase"
      className="relative w-full h-[100dvh] lg:h-[85vh] xl:h-screen overflow-hidden group bg-[#351E28]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      {/* Slide Images */}
      <div className="absolute inset-0 w-full h-full z-0 pointer-events-none select-none">
        <AnimatePresence initial={false} mode="sync">
          <motion.div
            key={currentSlide.id || currentIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: [0.25, 0.1, 0.25, 1.0] }}
            className="absolute inset-0 w-full h-full"
          >
            <motion.div
              initial={{ scale: 1.0 }}
              animate={{ scale: 1.03 }}
              transition={{ duration: 5.5, ease: "linear" }}
              className="relative w-full h-full"
            >
              {/* Desktop Image */}
              <div className="hidden md:block relative w-full h-full">
                <Image
                  src={currentSlide.desktopImage}
                  alt={currentSlide.alt}
                  fill
                  priority={currentIndex === 0}
                  sizes="100vw"
                  className="object-cover object-top"
                  quality={90}
                />
              </div>
              {/* Mobile Image */}
              <div className="block md:hidden relative w-full h-full">
                <Image
                  src={currentSlide.mobileImage}
                  alt={currentSlide.alt}
                  fill
                  priority={currentIndex === 0}
                  sizes="100vw"
                  className="object-cover object-top"
                  quality={90}
                />
              </div>
            </motion.div>

            {/* Editorial Typography Overlay */}
            {shouldShowTextOverlay && (
              <div className="absolute inset-0 z-20 flex flex-col items-start justify-center text-left pl-6 sm:pl-12 md:pl-[5%] lg:pl-[6%] xl:pl-[8%] pr-6 pointer-events-none select-none">
                <div className="absolute inset-0 bg-[#351E28]/35 z-0" />

                <div className="relative z-10 max-w-[280px] xs:max-w-[320px] sm:max-w-xl md:max-w-2xl lg:max-w-3xl flex flex-col items-start gap-3 sm:gap-4 md:gap-6">
                  <h1 className="text-[28px] xs:text-[32px] sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-serif text-[#FFFFF4] font-extralight tracking-wide leading-tight text-left">
                    {slideTitle}
                  </h1>
                  <div className="w-12 sm:w-16 md:w-20 h-[1px] bg-[#B99558]/60 my-1 sm:my-2" />
                  <p className="text-[12px] xs:text-[13px] sm:text-[15px] md:text-base lg:text-lg xl:text-xl font-light text-[#FFFFF4]/90 leading-relaxed tracking-wide max-w-[260px] xs:max-w-[300px] sm:max-w-lg md:max-w-xl lg:max-w-2xl text-left">
                    {slideSubtitle}
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Subtle overlay */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#351E28]/20 via-transparent to-[#351E28]/40 z-10 pointer-events-none"
        aria-hidden="true"
      />

      {/* Swipe area */}
      <motion.div
        onPanEnd={handlePanEnd}
        className="absolute inset-0 z-20 cursor-grab active:cursor-grabbing select-none"
        aria-hidden="true"
      />

      {/* Navigation Arrows */}
      {slides.length > 1 && (
        <div className="absolute inset-y-0 left-0 right-0 z-30 flex items-center justify-between px-4 md:px-8 pointer-events-none">
          <button
            onClick={prevSlide}
            aria-label="Previous slide"
            className="w-10 h-10 md:w-14 md:h-14 flex items-center justify-center rounded-full border border-[#FFFFF4]/10 bg-[#351E28]/15 hover:bg-[#B99558] text-[#FFFFF4] hover:text-[#351E28] hover:border-[#B99558] transition-all duration-300 pointer-events-auto cursor-pointer md:opacity-0 group-hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-[#B99558] focus-visible:outline-none"
          >
            <ChevronLeft className="w-4 h-4 md:w-6 md:h-6" strokeWidth={1.5} />
          </button>

          <button
            onClick={nextSlide}
            aria-label="Next slide"
            className="w-10 h-10 md:w-14 md:h-14 flex items-center justify-center rounded-full border border-[#FFFFF4]/10 bg-[#351E28]/15 hover:bg-[#B99558] text-[#FFFFF4] hover:text-[#351E28] hover:border-[#B99558] transition-all duration-300 pointer-events-auto cursor-pointer md:opacity-0 group-hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-[#B99558] focus-visible:outline-none"
          >
            <ChevronRight className="w-4 h-4 md:w-6 md:h-6" strokeWidth={1.5} />
          </button>
        </div>
      )}

      {/* Bottom Pagination Dots */}
      {slides.length > 1 && (
        <div
          className="absolute bottom-6 md:bottom-8 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3"
          role="tablist"
          aria-label="Slides pagination"
        >
          {slides.map((_, index) => (
            <button
              key={index}
              role="tab"
              aria-selected={index === currentIndex}
              aria-label={`Go to slide ${index + 1}`}
              onClick={() => goToSlide(index)}
              className="relative w-2.5 h-2.5 flex items-center justify-center rounded-full cursor-pointer focus-visible:ring-2 focus-visible:ring-[#B99558] focus-visible:outline-none"
            >
              <span className="absolute w-1.5 h-1.5 rounded-full bg-[#FFFFF4]/30 hover:bg-[#FFFFF4]/60 transition-colors duration-200" />
              {index === currentIndex && (
                <motion.span
                  layoutId="activeDot"
                  className="absolute inset-0 bg-[#B99558] rounded-full"
                  transition={{ type: "spring", stiffness: 350, damping: 25 }}
                />
              )}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
