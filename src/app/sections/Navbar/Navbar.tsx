"use client";

import React, { useState } from "react";
import { Logo } from "./components/Logo";
import { NavLinks } from "./components/NavLinks";
import { CountrySelector } from "./components/CountrySelector";
import { LanguageSelector } from "./components/LanguageSelector";
import { InstagramLink } from "./components/InstagramLink";
import { InlineSearch } from "./components/InlineSearch";
import { MobileSearch } from "./components/MobileSearch";
import { MobileMenu } from "./components/MobileMenu";
import { CartIcon } from "./components/CartIcon";
import { Search, Menu, X } from "lucide-react";
import { AnimatePresence } from "framer-motion";

export function Navbar() {
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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
          {/* Hamburger Menu Button */}
          <button
            onClick={() => {
              setIsMobileMenuOpen((prev) => !prev);
              setIsMobileSearchOpen(false);
            }}
            aria-label="Toggle navigation menu"
            aria-expanded={isMobileMenuOpen}
            className="text-[#FFFFF4] hover:text-[#B99558] transition-colors p-1.5 mr-2 -ml-1 flex items-center justify-center outline-none focus-visible:ring-1 focus-visible:ring-[#B99558]/50"
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5" strokeWidth={1.5} />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            )}
          </button>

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
              onClick={() => {
                setIsMobileSearchOpen((prev) => !prev);
                setIsMobileMenuOpen(false);
              }}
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
        <MobileSearch
          isOpen={isMobileSearchOpen}
          onClose={() => setIsMobileSearchOpen(false)}
        />

        {/* MOBILE NAVIGATION MENU */}
        <MobileMenu
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
        />
        
      </div>
    </header>
  );
}
export default Navbar;
