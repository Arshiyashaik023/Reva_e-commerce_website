"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/app/sections/Navbar";
import { INSTAGRAM_REELS_TRANSLATIONS } from "./InstagramReelsTranslations";
import { ChevronLeft, ChevronRight, Play, VolumeX } from "lucide-react";
import { FaInstagram } from "react-icons/fa";

interface InstagramReel {
  id: string | number;
  reel_url: string;
  display_order: number;
  is_active: boolean;
  created_at?: string;
}

interface ReelCardProps {
  reel: InstagramReel;
  isTouchDevice: boolean;
}

function ReelCard({ reel, isTouchDevice }: ReelCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(true);

  // Time update for the premium progress bar
  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (video && video.duration) {
      setProgress((video.currentTime / video.duration) * 100);
    }
  };

  // Autoplay control
  const playVideo = useCallback(() => {
    const video = videoRef.current;
    if (video) {
      video.play()
        .then(() => setIsPlaying(true))
        .catch((err) => {
          console.warn("Autoplay was prevented:", err);
        });
    }
  }, []);

  const pauseVideo = useCallback(() => {
    const video = videoRef.current;
    if (video) {
      video.pause();
      setIsPlaying(false);
    }
  }, []);

  // Desktop hover play handlers
  const handleMouseEnter = () => {
    if (!isTouchDevice) {
      playVideo();
    }
  };

  const handleMouseLeave = () => {
    if (!isTouchDevice) {
      pauseVideo();
    }
  };

  // IntersectionObserver for mobile touch devices
  useEffect(() => {
    if (!isTouchDevice) return;

    const currentCard = cardRef.current;
    if (!currentCard) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            playVideo();
          } else {
            pauseVideo();
          }
        });
      },
      {
        threshold: 0.6, // "mostly visible"
      }
    );

    observer.observe(currentCard);

    return () => {
      observer.unobserve(currentCard);
      observer.disconnect();
    };
  }, [isTouchDevice, playVideo, pauseVideo]);

  return (
    <div
      ref={cardRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="flex-none w-[200px] sm:w-[250px] md:w-[280px] lg:w-[290px] xl:w-[300px] aspect-[9/14] relative rounded-2xl overflow-hidden shadow-md hover:shadow-2xl hover:scale-[1.02] transition-all duration-500 ease-out cursor-pointer bg-neutral-900 group origin-center"
    >
      {/* Video element */}
      <video
        ref={videoRef}
        src={reel.reel_url}
        poster={undefined}
        muted={isMuted}
        loop
        playsInline
        preload="metadata"
        onTimeUpdate={handleTimeUpdate}
        className="w-full h-full object-cover select-none pointer-events-none"
      />

      {/* Luxury Gradient Overlay (top and bottom shadow for text/buttons) */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/30 pointer-events-none z-10 opacity-100 group-hover:opacity-40 transition-opacity duration-500" />

      {/* Play Overlay (appears when paused) */}
      <div
        className={`absolute inset-0 flex items-center justify-center bg-black/10 transition-all duration-500 pointer-events-none z-20 ${isPlaying ? "opacity-0 scale-95" : "opacity-100 scale-100"
          }`}
      >
        <div className="w-14 h-14 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-xl group-hover:bg-[#B99558]/80 group-hover:border-[#B99558] transition-all duration-300">
          <Play className="w-6 h-6 fill-current translate-x-[2px]" />
        </div>
      </div>

      {/* Audio Mute/Unmute Toggle */}
      <button
        onClick={() => {
          setIsMuted((prev) => !prev);
          // If unmuting and video is paused, also play it
          const video = videoRef.current;
          if (video && isMuted && video.paused) {
            video.play().then(() => setIsPlaying(true)).catch(() => { });
          }
        }}
        className="absolute top-4 left-4 z-20 w-8 h-8 rounded-full bg-black/25 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white select-none cursor-pointer hover:bg-black/40 transition-colors duration-200"
        aria-label={isMuted ? "Unmute" : "Mute"}
      >
        {isMuted ? (
          <VolumeX className="w-4 h-4 text-white/90" />
        ) : (
          <svg className="w-4 h-4 text-white/90" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
          </svg>
        )}
      </button>

      {/* Instagram watermark icon */}
      <div className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-black/25 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white select-none pointer-events-none">
        <FaInstagram className="w-4 h-4 text-white/90" />
      </div>

      {/* Story-like progress bar at the bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/10 z-20">
        <div
          className="h-full bg-[#B99558] transition-all duration-100 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

export default function InstagramReels() {
  const { currentLanguage } = useLanguage();
  const t = INSTAGRAM_REELS_TRANSLATIONS[currentLanguage.code] || INSTAGRAM_REELS_TRANSLATIONS.en;
  const isAr = currentLanguage.code === "ar";

  const [reels, setReels] = useState<InstagramReel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Detect pointer capabilities to determine hover/intersection logic
  useEffect(() => {
    setIsTouchDevice(window.matchMedia("(pointer: coarse)").matches);
  }, []);

  // Fetch Reels data from Supabase
  useEffect(() => {
    async function fetchReels() {
      try {
        setIsLoading(true);
        const { data, error: fetchError } = await supabase
          .from("instagram_reels")
          .select("id, reel_url, display_order, is_active, created_at")
          .eq("is_active", true)
          .order("display_order", { ascending: true })
          .order("id", { ascending: true });

        if (fetchError) {
          throw fetchError;
        }

        setReels(data || []);
      } catch (err: unknown) {
        console.error("Error loading instagram_reels:", err);
        setError(err instanceof Error ? err.message : "Database fetch failed");
      } finally {
        setIsLoading(false);
      }
    }

    fetchReels();
  }, []);

  // Scroll visibility handler
  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const { scrollLeft, scrollWidth, clientWidth } = container;

    // Check boundaries with standard thresholds
    if (isAr) {
      // In RTL layouts, scrollLeft is 0 or negative
      setCanScrollLeft(Math.abs(scrollLeft) < scrollWidth - clientWidth - 5);
      setCanScrollRight(Math.abs(scrollLeft) > 5);
    } else {
      setCanScrollLeft(scrollLeft > 5);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 5);
    }
  };

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener("scroll", handleScroll, { passive: true });
      // Call once initially
      handleScroll();
    }
    return () => {
      if (container) {
        container.removeEventListener("scroll", handleScroll);
      }
    };
  }, [reels, isAr]);

  const scroll = (direction: "left" | "right") => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const clientWidth = container.clientWidth;
    // Scroll 80% of width
    const scrollAmount = clientWidth * 0.8;
    const multiplier = direction === "right" ? 1 : -1;
    // In RTL, the scroll direction sign is flipped
    const scrollOffset = scrollAmount * multiplier * (isAr ? -1 : 1);

    container.scrollBy({ left: scrollOffset, behavior: "smooth" });
  };

  // Loading skeleton state matching the layout
  if (isLoading) {
    return (
      <section className="bg-white py-[60px] md:py-[80px] xl:py-[100px] w-full flex flex-col overflow-hidden">
        <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 xl:px-16 flex flex-col">
          <div className="text-center mb-8 sm:mb-12 md:mb-14 max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] text-[#351E28] font-serif font-extralight leading-tight animate-pulse">
              {t.heading}
            </h2>
            <p className="text-sm md:text-[15px] text-[#351E28]/60 tracking-wider font-light mt-3 sm:mt-4">
              {t.loading}
            </p>
          </div>

          <div className="flex gap-[16px] md:gap-[24px] overflow-hidden pb-6">
            {[1, 2, 3, 4, 5].map((idx) => (
              <div
                key={idx}
                className="flex-none w-[200px] sm:w-[250px] md:w-[280px] lg:w-[290px] xl:w-[300px] aspect-[9/16] rounded-2xl bg-neutral-100 animate-pulse relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-neutral-100 via-neutral-200/50 to-neutral-100 animate-[shimmer_2s_infinite]" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Error state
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

  // Empty state
  if (reels.length === 0) {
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
    <section className="bg-white pt-[5px] md:pt-[10px] xl:pt-[15px] pb-[20px] md:pb-[30px] xl:pb-[40px] w-full flex flex-col overflow-hidden relative">
      <div className="w-full max-w-[1440px] mx-auto px-6 md:px-12 xl:px-16 flex flex-col relative">
        {/* Section Header */}
        <div className="text-center mb-8 sm:mb-12 md:mb-14 max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-4xl lg:text-[44px] text-[#351E28] font-serif font-extralight leading-tight">
            {t.heading}
          </h2>
          <p className="text-sm md:text-[15px] text-[#351E28]/60 tracking-wider font-light mt-3 sm:mt-4">
            {t.subheading}
          </p>
        </div>

        {/* Carousel Wrapper */}
        <div className="relative group/carousel w-full">
          {/* Scrollable Container */}
          <div
            ref={scrollContainerRef}
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
            className="flex gap-[16px] md:gap-[24px] overflow-x-auto scroll-smooth pb-0 select-none no-scrollbar"
          >
            {reels.map((reel) => (
              <ReelCard
                key={reel.id}
                reel={reel}
                isTouchDevice={isTouchDevice}
              />
            ))}
          </div>

          {/* Left Arrow Button */}
          {(!isTouchDevice && reels.length > 2) && (
            <button
              onClick={() => scroll("left")}
              disabled={isAr ? !canScrollRight : !canScrollLeft}
              className={`absolute top-1/2 -translate-y-1/2 ${isAr ? "right-4" : "left-4"
                } z-30 w-12 h-12 flex items-center justify-center rounded-full border border-neutral-200 bg-white/90 text-[#351E28] hover:bg-[#B99558] hover:text-[#FFFFF4] hover:border-[#B99558] transition-all duration-300 shadow-md cursor-pointer disabled:opacity-0 disabled:cursor-not-allowed`}
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
            </button>
          )}

          {/* Right Arrow Button */}
          {(!isTouchDevice && reels.length > 2) && (
            <button
              onClick={() => scroll("right")}
              disabled={isAr ? !canScrollLeft : !canScrollRight}
              className={`absolute top-1/2 -translate-y-1/2 ${isAr ? "left-4" : "right-4"
                } z-30 w-12 h-12 flex items-center justify-center rounded-full border border-neutral-200 bg-white/90 text-[#351E28] hover:bg-[#B99558] hover:text-[#FFFFF4] hover:border-[#B99558] transition-all duration-300 shadow-md cursor-pointer disabled:opacity-0 disabled:cursor-not-allowed`}
              aria-label="Scroll right"
            >
              <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
