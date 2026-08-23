"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { convertCurrency, formatPrice as formatPriceUtil } from "@/lib/currency";
import { useLanguage } from "./LanguageProvider";

export interface CountryCurrency {
  id: string;
  country: string;
  currencyCode: string;
  currencySymbol: string;
  flag: string;
}

interface CountryCurrencyContextType {
  currentCountry: CountryCurrency;
  setCountry: (country: CountryCurrency) => void;
  countries: CountryCurrency[];
  rates: Record<string, number>;
  loadingRates: boolean;
  convertPrice: (amount: number, fromCurrency: string) => number;
  formatPrice: (amount: number, currencyCode?: string, currencySymbol?: string) => string;
}

const CountryCurrencyContext = createContext<CountryCurrencyContextType | undefined>(undefined);

export function CountryCurrencyProvider({ children }: { children: React.ReactNode }) {
  const { currentLanguage } = useLanguage();
  const [currentCountry, setCurrentCountryState] = useState<CountryCurrency>({
    id: "",
    country: "Turkey",
    currencyCode: "TRY",
    currencySymbol: "₺",
    flag: "🇹🇷",
  });
  const [countriesList, setCountriesList] = useState<CountryCurrency[]>([]);
  const [rates, setRates] = useState<Record<string, number>>({ TRY: 1.0 });
  const [loadingRates, setLoadingRates] = useState(true);

  // Fetch countries and exchange rates
  useEffect(() => {
    async function loadCountriesAndRates() {
      try {
        setLoadingRates(true);
        // 1. Fetch countries dynamically from Supabase
        const { data: dbCountries, error: countriesError } = await supabase
          .from("countries")
          .select("*")
          .eq("active", true)
          .order("display_order", { ascending: true });

        if (countriesError) throw countriesError;

        const mappedCountries: CountryCurrency[] = (dbCountries || []).map((c) => ({
          id: c.id,
          country: c.name,
          currencyCode: c.currency_code,
          currencySymbol: c.currency_symbol,
          flag: c.flag || "🌐",
        }));

        setCountriesList(mappedCountries);

        // 2. Fetch exchange rates dynamically from Supabase
        const { data: dbRates, error: ratesError } = await supabase
          .from("exchange_rates")
          .select("currency_code, rate")
          .eq("active", true);

        if (ratesError) throw ratesError;

        const ratesMap: Record<string, number> = { TRY: 1.0 };
        if (dbRates) {
          dbRates.forEach((row) => {
            ratesMap[row.currency_code] = Number(row.rate);
          });
        }
        setRates(ratesMap);

        // 3. Determine saved or default country selection
        const saved = localStorage.getItem("reva-country-currency");
        if (saved) {
          const parsed = JSON.parse(saved);
          const matched = mappedCountries.find(
            (c) => c.country.toLowerCase() === parsed.country.toLowerCase() || c.id === parsed.id
          );
          if (matched) {
            setCurrentCountryState(matched);
          } else if (mappedCountries.length > 0) {
            setCurrentCountryState(mappedCountries[0]);
          }
        } else if (mappedCountries.length > 0) {
          // Default to Turkey if present, else first available
          const turkey = mappedCountries.find((c) => c.country.toLowerCase() === "turkey");
          const defaultSelect = turkey || mappedCountries[0];
          setCurrentCountryState(defaultSelect);
          localStorage.setItem("reva-country-currency", JSON.stringify(defaultSelect));
        }
      } catch (err) {
        console.error("Failed to load country/exchange rates configuration from Supabase:", err);
      } finally {
        setLoadingRates(false);
      }
    }

    loadCountriesAndRates();
  }, []);

  const setCountry = (country: CountryCurrency) => {
    setCurrentCountryState(country);
    try {
      localStorage.setItem("reva-country-currency", JSON.stringify(country));
    } catch (e) {
      console.warn("Failed to save country/currency selection to localStorage", e);
    }
  };

  // Convert amount from some source currency to selected display currency
  const convertPrice = (amount: number, fromCurrency: string): number => {
    return convertCurrency(amount, fromCurrency, currentCountry.currencyCode, rates);
  };

  // Format converted price for display
  const formatPrice = (
    amount: number,
    currencyCode = currentCountry.currencyCode,
    currencySymbol = currentCountry.currencySymbol
  ): string => {
    return formatPriceUtil(amount, currencyCode, currencySymbol, currentLanguage.code);
  };

  return (
    <CountryCurrencyContext.Provider
      value={{
        currentCountry,
        setCountry,
        countries: countriesList,
        rates,
        loadingRates,
        convertPrice,
        formatPrice,
      }}
    >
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
