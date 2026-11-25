"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import {
  adminTranslations,
  type AdminLanguage,
  type AdminTranslations,
} from "@/lib/adminTranslations";

interface AdminLanguageContextType {
  language: AdminLanguage;
  isRtl: boolean;
  setLanguage: (lang: AdminLanguage) => void;
  t: AdminTranslations;
}

const AdminLanguageContext = createContext<AdminLanguageContextType | undefined>(
  undefined
);

const STORAGE_KEY = "reva_admin_lang";

export function AdminLanguageProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [language, setLanguageState] = useState<AdminLanguage>("en");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as AdminLanguage | null;
      if (saved === "ar" || saved === "en") {
        setLanguageState(saved);
      }
    } catch {
      // Storage access may fail in private mode
    }
    setMounted(true);
  }, []);

  const setLanguage = (newLang: AdminLanguage) => {
    setLanguageState(newLang);
    try {
      localStorage.setItem(STORAGE_KEY, newLang);
    } catch {
      // Ignore storage errors
    }
  };

  const isRtl = language === "ar";
  const t = adminTranslations[language];

  return (
    <AdminLanguageContext.Provider
      value={{
        language,
        isRtl,
        setLanguage,
        t,
      }}
    >
      <div
        dir={isRtl ? "rtl" : "ltr"}
        lang={language}
        className={`contents ${isRtl ? "font-arabic" : "font-sans"}`}
      >
        {children}
      </div>
    </AdminLanguageContext.Provider>
  );
}

export function useAdminLanguage(): AdminLanguageContextType {
  const context = useContext(AdminLanguageContext);
  if (!context) {
    throw new Error(
      "useAdminLanguage must be used within an AdminLanguageProvider"
    );
  }
  return context;
}
