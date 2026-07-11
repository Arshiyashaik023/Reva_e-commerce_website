"use client";

import { Search, X } from "lucide-react";
import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";

interface InlineSearchProps {
  onClose: () => void;
}

export function InlineSearch({ onClose }: InlineSearchProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Focus input on mount
    inputRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);

  return (
    <motion.div
      ref={containerRef}
      initial={{ width: 40, opacity: 0 }}
      animate={{ width: 260, opacity: 1 }}
      exit={{ width: 40, opacity: 0 }}
      transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
      className="relative flex items-center h-8 bg-transparent border border-[#FFFFF4]/20 focus-within:border-[#FFFFF4]/50 px-2.5 transition-colors duration-300 rounded-none w-[260px]"
    >
      {/* Left Search Icon */}
      <Search className="w-3.5 h-3.5 text-[#FFFFF4]/60 mr-2 flex-shrink-0" strokeWidth={1.5} />
      
      {/* Search Input */}
      <input
        ref={inputRef}
        type="text"
        placeholder="SEARCH..."
        className="w-full text-[10px] bg-transparent border-none outline-none text-[#FFFFF4] placeholder:text-[#FFFFF4]/40 font-light tracking-[0.15em] uppercase"
      />
      
      {/* Right X Close Icon */}
      <button
        onClick={onClose}
        aria-label="Close search"
        className="text-[#FFFFF4]/60 hover:text-[#FFFFF4] transition-colors duration-200 ml-2 flex-shrink-0 cursor-pointer outline-none p-0.5"
      >
        <X className="w-3.5 h-3.5" strokeWidth={1.5} />
      </button>
    </motion.div>
  );
}
export default InlineSearch;
