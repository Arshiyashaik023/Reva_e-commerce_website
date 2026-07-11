"use client";

import Navbar from "./sections/Navbar";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#351E28] font-sans selection:bg-[#B99558]/30 selection:text-[#351E28]">
      {/* Reusable Luxury Navbar */}
      <Navbar />
    </div>
  );
}
