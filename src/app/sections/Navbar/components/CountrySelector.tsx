"use client";

import { ChevronDown } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { countries, CountryCurrency } from "../data/countries";
import { useCountryCurrency } from "../providers/CountryCurrencyProvider";
import { cn } from "@/lib/utils";

export function CountrySelector() {
  const { currentCountry, setCountry } = useCountryCurrency();
  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionsRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const toggleDropdown = () => setIsOpen((prev) => !prev);
  const closeDropdown = () => {
    setIsOpen(false);
    setFocusedIndex(-1);
  };

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        closeDropdown();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Keyboard navigation inside options list
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
        e.preventDefault();
        setIsOpen(true);
        setFocusedIndex(0);
      }
      return;
    }

    switch (e.key) {
      case "Escape":
        e.preventDefault();
        closeDropdown();
        triggerRef.current?.focus();
        break;
      case "Tab":
        // Allow default tab behavior but close dropdown
        closeDropdown();
        break;
      case "ArrowDown":
        e.preventDefault();
        setFocusedIndex((prev) => (prev + 1) % countries.length);
        break;
      case "ArrowUp":
        e.preventDefault();
        setFocusedIndex((prev) => (prev - 1 + countries.length) % countries.length);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (focusedIndex >= 0 && focusedIndex < countries.length) {
          setCountry(countries[focusedIndex]);
          closeDropdown();
          triggerRef.current?.focus();
        }
        break;
      default:
        break;
    }
  };

  // Focus option element when focusedIndex changes
  useEffect(() => {
    if (focusedIndex >= 0 && optionsRefs.current[focusedIndex]) {
      optionsRefs.current[focusedIndex]?.focus();
      // Scroll into view if needed
      optionsRefs.current[focusedIndex]?.scrollIntoView({ block: "nearest" });
    }
  }, [focusedIndex]);

  return (
    <div ref={containerRef} className="relative block">
      <button
        ref={triggerRef}
        onClick={toggleDropdown}
        onKeyDown={handleKeyDown}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label="Select country and currency"
        className="flex items-center gap-1.5 text-[11px] font-normal tracking-widest text-[#FFFFF4] uppercase cursor-pointer transition-colors duration-200 hover:text-[#B99558] outline-none focus-visible:ring-1 focus-visible:ring-[#B99558]/50 p-1"
      >
        <span className="flex items-center gap-1.5 whitespace-nowrap">
          <span className="hidden min-[340px]:inline">{currentCountry.flag}</span>
          <span className="hidden md:inline">{currentCountry.currencyCode}</span>
          <span>{currentCountry.currencySymbol}</span>
        </span>
        <ChevronDown
          className={cn(
            "w-3 h-3 text-[#FFFFF4]/70 transition-transform duration-300",
            isOpen && "rotate-180 text-[#B99558]"
          )}
          strokeWidth={1.5}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Country and currency options"
          className="fixed left-4 right-4 md:absolute md:left-auto md:right-0 md:w-64 mt-3.5 max-h-[300px] bg-[#351E28] border border-[#FFFFF4]/10 shadow-2xl z-50 overflow-y-auto outline-none custom-scrollbar"
        >
          <div className="py-1">
            {countries.map((item, index) => {
              const isSelected = item.country === currentCountry.country;
              return (
                <button
                  key={item.country}
                  ref={(el) => {
                    optionsRefs.current[index] = el;
                  }}
                  role="option"
                  aria-selected={isSelected}
                  tabIndex={isOpen ? 0 : -1}
                  onClick={() => {
                    setCountry(item);
                    closeDropdown();
                    triggerRef.current?.focus();
                  }}
                  onKeyDown={handleKeyDown}
                  className={cn(
                    "w-full flex items-center justify-between px-4 py-2.5 text-left text-[11px] font-light tracking-wider text-[#FFFFF4] transition-colors duration-150 cursor-pointer outline-none",
                    isSelected
                      ? "bg-[#FFFFF4]/10 text-[#B99558] font-normal"
                      : "hover:bg-[#FFFFF4]/5 focus:bg-[#FFFFF4]/5"
                  )}
                >
                  <span className="flex items-center gap-2">
                    <span className="text-sm leading-none">{item.flag}</span>
                    <span>{item.country}</span>
                  </span>
                  <span className={cn("text-[10px] text-[#FFFFF4]/50", isSelected && "text-[#B99558]")}>
                    {item.currencyCode} ({item.currencySymbol})
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Inject custom scrollbar style into document */}
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #351E28;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 244, 0.2);
          border-radius: 2px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(185, 149, 88, 0.6);
        }
      `}</style>
    </div>
  );
}
