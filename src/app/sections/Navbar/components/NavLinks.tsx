"use client";

import Link from "next/link";
import React from "react";

export function NavLinks() {
  const handleHomeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const heroSection = document.getElementById("hero");
    if (heroSection) {
      e.preventDefault();
      heroSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <nav className="hidden lg:flex items-center gap-8 xl:gap-12" aria-label="Primary Navigation">
      <Link
        href="#hero"
        onClick={handleHomeClick}
        className="relative text-[11px] xl:text-[12px] font-light tracking-[0.25em] text-[#FFFFF4] uppercase transition-colors duration-300 hover:text-[#FFFFF4]/90 outline-none focus-visible:ring-1 focus-visible:ring-[#B99558]/50 p-1
          after:absolute after:bottom-[-2px] after:left-0 after:w-full after:h-[1px] after:bg-[#FFFFF4] after:origin-center after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-400 after:ease-[cubic-bezier(0.4,0,0.2,1)]"
      >
        Home
      </Link>
      <Link
        href="/shop"
        className="relative text-[11px] xl:text-[12px] font-light tracking-[0.25em] text-[#FFFFF4] uppercase transition-colors duration-300 hover:text-[#FFFFF4]/90 outline-none focus-visible:ring-1 focus-visible:ring-[#B99558]/50 p-1
          after:absolute after:bottom-[-2px] after:left-0 after:w-full after:h-[1px] after:bg-[#FFFFF4] after:origin-center after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-400 after:ease-[cubic-bezier(0.4,0,0.2,1)]"
      >
        Shop All
      </Link>
      <Link
        href="/categories"
        className="relative text-[11px] xl:text-[12px] font-light tracking-[0.25em] text-[#FFFFF4] uppercase transition-colors duration-300 hover:text-[#FFFFF4]/90 outline-none focus-visible:ring-1 focus-visible:ring-[#B99558]/50 p-1
          after:absolute after:bottom-[-2px] after:left-0 after:w-full after:h-[1px] after:bg-[#FFFFF4] after:origin-center after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-400 after:ease-[cubic-bezier(0.4,0,0.2,1)]"
      >
        Categories
      </Link>
    </nav>
  );
}
