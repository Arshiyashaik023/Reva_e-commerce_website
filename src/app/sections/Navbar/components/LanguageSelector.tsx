"use client";

import { ChevronDown } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { languages, Language } from "../data/languages";
import { useLanguage } from "../providers/LanguageProvider";
import { cn } from "@/lib/utils";

export function LanguageSelector() {
  const { currentLanguage, setLanguage } = useLanguage();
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
        closeDropdown();
        break;
      case "ArrowDown":
        e.preventDefault();
        setFocusedIndex((prev) => (prev + 1) % languages.length);
        break;
      case "ArrowUp":
        e.preventDefault();
        setFocusedIndex((prev) => (prev - 1 + languages.length) % languages.length);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (focusedIndex >= 0 && focusedIndex < languages.length) {
          setLanguage(languages[focusedIndex]);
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
        aria-label="Select language"
        className="flex items-center gap-1.5 text-[11px] font-normal tracking-widest text-[#FFFFF4] uppercase cursor-pointer transition-colors duration-200 hover:text-[#B99558] outline-none focus-visible:ring-1 focus-visible:ring-[#B99558]/50 p-1"
      >
        <span className="flex items-center gap-1.5 whitespace-nowrap">{currentLanguage.code}</span>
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
          aria-label="Language options"
          className="fixed left-4 right-4 md:absolute md:left-auto md:right-0 md:w-40 mt-3.5 bg-[#351E28] border border-[#FFFFF4]/10 shadow-2xl z-50 outline-none"
        >
          <div className="py-1">
            {languages.map((item, index) => {
              const isSelected = item.code === currentLanguage.code;
              return (
                <button
                  key={item.code}
                  ref={(el) => {
                    optionsRefs.current[index] = el;
                  }}
                  role="option"
                  aria-selected={isSelected}
                  tabIndex={isOpen ? 0 : -1}
                  onClick={() => {
                    setLanguage(item);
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
                  <span>{item.nativeName}</span>
                  <span className={cn("text-[9px] text-[#FFFFF4]/50", isSelected && "text-[#B99558]")}>
                    {item.code.toUpperCase()}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
