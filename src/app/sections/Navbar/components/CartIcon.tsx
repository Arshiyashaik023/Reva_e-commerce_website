"use client";

import { ShoppingBag, X } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function CartIcon() {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const handleOpen = () => setIsOpen(true);
  const handleClose = () => {
    setIsOpen(false);
    setTimeout(() => {
      triggerRef.current?.focus();
    }, 50);
  };

  // Keyboard navigation & scroll lock
  useEffect(() => {
    if (!isOpen) return;

    closeRef.current?.focus();
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <>
      <button
        ref={triggerRef}
        onClick={handleOpen}
        aria-label="Shopping cart"
        className="relative text-[#FFFFF4] hover:text-[#B99558] transition-colors duration-200 outline-none focus-visible:ring-1 focus-visible:ring-[#B99558]/50 p-1 flex items-center justify-center cursor-pointer"
      >
        <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
      </button>

      {/* Cart Drawer */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[100] flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Cart">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 bg-black/40"
              onClick={handleClose}
            />

            {/* Slide-out Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
              className="relative w-full max-w-md h-full bg-[#351E28] border-l border-[#FFFFF4]/10 p-6 md:p-8 flex flex-col shadow-2xl z-10"
            >
              <div>
                {/* Header */}
                <div className="flex items-center justify-between pb-6 border-b border-[#FFFFF4]/10">
                  <h2 className="text-xs font-normal tracking-[0.2em] text-[#FFFFF4] uppercase">
                    Shopping Bag
                  </h2>
                  <button
                    ref={closeRef}
                    onClick={handleClose}
                    aria-label="Close cart drawer"
                    className="text-[#FFFFF4] hover:text-[#B99558] transition-colors duration-200 outline-none focus-visible:ring-1 focus-visible:ring-[#B99558]/50 p-1 cursor-pointer"
                  >
                    <X className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>

                {/* Body: Pure Empty Placeholder State */}
                <div className="py-32 text-center flex flex-col items-center justify-center gap-2">
                  <p className="text-xs font-light text-[#FFFFF4]/40 italic tracking-wider uppercase">
                    Your shopping bag is empty.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
export default CartIcon;
