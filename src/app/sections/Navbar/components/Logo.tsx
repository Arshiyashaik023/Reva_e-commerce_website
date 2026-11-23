"use client";

import Image from "next/image";
import Link from "next/link";
import React from "react";

export function Logo() {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (window.location.pathname === "/") {
      e.preventDefault();
      const heroSection = document.getElementById("hero");
      if (heroSection) {
        heroSection.scrollIntoView({ behavior: "smooth" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  };

  return (
    <Link
      href="/"
      onClick={handleClick}
      className="relative block rounded-none border-0 shadow-none outline-none focus-visible:ring-1 focus-visible:ring-[#B99558]/50 transition-opacity duration-300 hover:opacity-80"
      aria-label="REVA homepage"
    >
      <div className="relative w-[80px] h-[22px] sm:w-[100px] sm:h-[28px] md:w-[140px] md:h-[40px] lg:w-[180px] lg:h-[50px]">
        <Image
          src="/images/reva-logo-crop.png"
          alt="REVA Logo"
          fill
          sizes="(max-width: 640px) 80px, (max-width: 768px) 100px, (max-width: 1024px) 140px, 180px"
          className="object-contain rounded-none bg-transparent"
          priority
          quality={95}
        />
      </div>
    </Link>
  );
}
