"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { languages, Language } from "../data/languages";

interface LanguageContextType {
  currentLanguage: Language;
  setLanguage: (lang: Language) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [currentLanguage, setCurrentLanguageState] = useState<Language>({
    code: "en",
    name: "English",
    nativeName: "English",
  });

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("reva-language");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.code && ["en", "ar", "tr"].includes(parsed.code)) {
          setCurrentLanguageState(parsed);
        }
      }
    } catch (e) {
      console.warn("Failed to load language selection from localStorage", e);
    }
  }, []);

  // Update HTML and Body attributes for RTL / Language tracking
  useEffect(() => {
    try {
      const html = document.documentElement;
      const body = document.body;
      
      if (currentLanguage.code === "ar") {
        html.setAttribute("dir", "rtl");
      } else {
        html.setAttribute("dir", "ltr");
      }
      body.setAttribute("data-lang", currentLanguage.code);
    } catch (e) {
      console.error("Failed to update layout attributes for language changes", e);
    }
  }, [currentLanguage]);

  const setLanguage = (lang: Language) => {
    setCurrentLanguageState(lang);
    try {
      localStorage.setItem("reva-language", JSON.stringify(lang));
    } catch (e) {
      console.warn("Failed to save language selection to localStorage", e);
    }
  };

  return (
    <LanguageContext.Provider value={{ currentLanguage, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
