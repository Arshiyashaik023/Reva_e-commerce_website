"use client";

import Navbar from "./sections/Navbar";
import Hero from "@/components/home/Hero";
import Categories from "@/components/home/Categories";
import InstagramReels from "@/components/home/InstagramReels";
import Reviews from "@/components/home/Reviews";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#351E28] font-sans selection:bg-[#B99558]/30 selection:text-[#351E28]">
      {/* Reusable Luxury Navbar */}
      <Navbar />
      
      {/* Premium Hero Slider Section */}
      <Hero />

      {/* Luxury Editorial Categories Section */}
      <Categories />

      {/* Dynamic Instagram Reels Section */}
      <InstagramReels />

      {/* Customer Reviews Section */}
      <Reviews />
    </div>
  );
}
