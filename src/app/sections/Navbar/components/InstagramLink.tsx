"use client";

import React from "react";
import { InstagramIcon } from "./InstagramIcon";

export function InstagramLink() {
  return (
    <a
      href="https://www.instagram.com/rmq_brand?igsh=cG5vNGlsenN0cG41"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Follow REVA on Instagram"
      className="text-[#FFFFF4] hover:text-[#B99558] transition-colors duration-200 outline-none focus-visible:ring-1 focus-visible:ring-[#B99558]/50 p-1 flex items-center justify-center"
    >
      <InstagramIcon className="w-4 h-4" strokeWidth={1.5} />
    </a>
  );
}
