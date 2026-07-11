"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { countries, CountryCurrency } from "../data/countries";

interface CountryCurrencyContextType {
  currentCountry: CountryCurrency;
  setCountry: (country: CountryCurrency) => void;
}

const CountryCurrencyContext = createContext<CountryCurrencyContextType | undefined>(undefined);

export function CountryCurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currentCountry, setCurrentCountryState] = useState<CountryCurrency>({
    country: "Turkey",
    currencyCode: "TRY",
    currencySymbol: "₺",
    flag: "🇹🇷",
  });

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("reva-country-currency");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.country && parsed.currencyCode) {
          setCurrentCountryState(parsed);
        }
      }
    } catch (e) {
      console.warn("Failed to load country/currency selection from localStorage", e);
    }
  }, []);

  const setCountry = (country: CountryCurrency) => {
    setCurrentCountryState(country);
    try {
      localStorage.setItem("reva-country-currency", JSON.stringify(country));
    } catch (e) {
      console.warn("Failed to save country/currency selection to localStorage", e);
    }
  };

  return (
    <CountryCurrencyContext.Provider value={{ currentCountry, setCountry }}>
      {children}
    </CountryCurrencyContext.Provider>
  );
}

export function useCountryCurrency() {
  const context = useContext(CountryCurrencyContext);
  if (!context) {
    throw new Error("useCountryCurrency must be used within a CountryCurrencyProvider");
  }
  return context;
}
