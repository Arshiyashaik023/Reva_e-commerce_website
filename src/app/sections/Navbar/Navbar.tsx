"use client";

import React, { useState, useEffect, useRef } from "react";
import { Logo } from "./components/Logo";
import { NavLinks } from "./components/NavLinks";
import { CountrySelector } from "./components/CountrySelector";
import { LanguageSelector } from "./components/LanguageSelector";
import { InstagramLink } from "./components/InstagramLink";
import { InlineSearch } from "./components/InlineSearch";
import { CartIcon } from "./components/CartIcon";
import { Search, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

export function Navbar() {
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const mobileSearchRef = useRef<HTMLDivElement>(null);

  // Close mobile search on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        mobileSearchRef.current &&
        !mobileSearchRef.current.contains(e.target as Node)
      ) {
        setIsMobileSearchOpen(false);
      }
    };

    if (isMobileSearchOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMobileSearchOpen]);

  // Handle escape key on mobile search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobileSearchOpen(false);
      }
    };

    if (isMobileSearchOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobileSearchOpen]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 w-full flex items-center justify-center h-20 lg:h-24 bg-[#351E28] border-b border-[#FFFFF4]/5 shadow-sm">
      <div className="w-full max-w-[1440px] h-full flex items-center justify-between px-4 md:px-12 relative">
        
        {/* DESKTOP LAYOUT (lg and up) */}
        <div className="hidden lg:flex items-center justify-between w-full h-full">
          {/* Left Zone: Logo area, occupying approximately 20% of width */}
          <div className="w-[20%] min-w-[20%] flex items-center justify-start">
            <Logo />
          </div>
          
          {/* Center Zone: Navigation links, centered independently of logo */}
          <div className="absolute left-1/2 -translate-x-1/2 z-10 flex items-center justify-center">
            <NavLinks />
          </div>
          
          {/* Right Zone: Utility cluster, occupying approximately 20% of width */}
          <div className="w-[20%] min-w-[20%] flex items-center justify-end gap-4 xl:gap-6">
            <AnimatePresence mode="wait">
              {!isSearchActive ? (
                <React.Fragment>
                  <CountrySelector key="country" />
                  <LanguageSelector key="language" />
                  <InstagramLink key="instagram" />
                  
                  {/* Desktop Search Button */}
                  <button
                    key="search-btn"
                    onClick={() => setIsSearchActive(true)}
                    aria-label="Open search inline"
                    className="text-[#FFFFF4] hover:text-[#B99558] transition-colors duration-200 outline-none focus-visible:ring-1 focus-visible:ring-[#B99558]/50 p-1 flex items-center justify-center cursor-pointer"
                  >
                    <Search className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </React.Fragment>
              ) : (
                <InlineSearch key="search-bar" onClose={() => setIsSearchActive(false)} />
              )}
            </AnimatePresence>

            <CartIcon />
          </div>
        </div>

        {/* MOBILE & TABLET LAYOUT (below lg) */}
        <div className="flex lg:hidden items-center w-full h-full px-4 sm:px-6">
          {/* Left: Mobile Logo */}
          <div className="flex-shrink-0">
            <Logo />
          </div>

          {/* Spacer to push utilities right and guarantee a minimum gap */}
          <div className="flex-1 min-w-[12px] sm:min-w-[16px]" />

          {/* Right: Selectors, Search, and Cart */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <CountrySelector />
            <LanguageSelector />
            
            {/* Mobile Search Button */}
            <button
              onClick={() => setIsMobileSearchOpen((prev) => !prev)}
              aria-label="Toggle mobile search dropdown"
              aria-expanded={isMobileSearchOpen}
              className="text-[#FFFFF4] hover:text-[#B99558] transition-colors duration-200 outline-none focus-visible:ring-1 focus-visible:ring-[#B99558]/50 p-1 flex items-center justify-center cursor-pointer"
            >
              <Search className="w-4 h-4" strokeWidth={1.5} />
            </button>

            <CartIcon />
          </div>
        </div>

        {/* MOBILE SEARCH DROPDOWN */}
        <AnimatePresence>
          {isMobileSearchOpen && (
            <motion.div
              ref={mobileSearchRef}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 60, opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
              className="absolute top-full left-0 right-0 z-40 bg-[#351E28] border-b border-[#FFFFF4]/10 px-6 flex items-center overflow-hidden"
            >
              <div className="relative flex items-center w-full h-9 border border-[#FFFFF4]/20 focus-within:border-[#FFFFF4]/50 px-3 transition-colors duration-300">
                <Search className="w-3.5 h-3.5 text-[#FFFFF4]/60 mr-2 flex-shrink-0" strokeWidth={1.5} />
                <input
                  type="text"
                  placeholder="SEARCH..."
                  className="w-full text-[10px] bg-transparent border-none outline-none text-[#FFFFF4] placeholder:text-[#FFFFF4]/40 font-light tracking-[0.15em] uppercase"
                  autoFocus
                />
                <button
                  onClick={() => setIsMobileSearchOpen(false)}
                  aria-label="Close search"
                  className="text-[#FFFFF4]/60 hover:text-[#FFFFF4] p-0.5 ml-2 flex-shrink-0 cursor-pointer outline-none"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
      </div>
    </header>
  );
}
export default Navbar;
