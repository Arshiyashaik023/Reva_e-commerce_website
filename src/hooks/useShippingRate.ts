"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useCountryCurrency } from "@/app/sections/Navbar/providers/CountryCurrencyProvider";

export interface FlatShippingRate {
  id: string;
  country_id: string;
  shipping_price: number;
  currency_code: string;
  active: boolean;
}

export interface UseShippingRateResult {
  shippingRate: FlatShippingRate | null;
  shippingPrice: number;
  shippingCurrency: string;
  shippingPriceConverted: number;
  isShippingAvailable: boolean;
  loadingShipping: boolean;
  error: string | null;
}

export function useShippingRate(): UseShippingRateResult {
  const { currentCountry, convertPrice, rates, loadingRates } = useCountryCurrency();

  const [shippingRate, setShippingRate] = useState<FlatShippingRate | null>(null);
  const [loadingShipping, setLoadingShipping] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch flat shipping rate dynamically whenever the navbar selected country changes
  useEffect(() => {
    let isMounted = true;

    if (!currentCountry.id) {
      setShippingRate(null);
      setLoadingShipping(false);
      setError(null);
      return;
    }

    async function fetchFlatShippingRate() {
      try {
        setLoadingShipping(true);
        setError(null);

        const { data, error: sbError } = await supabase
          .from("shipping_rates")
          .select("id, country_id, shipping_price, currency_code, active")
          .eq("country_id", currentCountry.id)
          .eq("active", true)
          .limit(1);

        if (sbError) {
          throw sbError;
        }

        if (!isMounted) return;

        if (data && data.length > 0) {
          const row = data[0];
          setShippingRate({
            id: row.id,
            country_id: row.country_id,
            shipping_price: Number(row.shipping_price),
            currency_code: row.currency_code || "USD",
            active: Boolean(row.active),
          });
        } else {
          setShippingRate(null);
        }
      } catch (err: any) {
        if (!isMounted) return;
        console.error("Failed to load flat shipping rate:", err);
        setError(err.message || "Failed to load shipping rate");
        setShippingRate(null);
      } finally {
        if (isMounted) {
          setLoadingShipping(false);
        }
      }
    }

    fetchFlatShippingRate();

    return () => {
      isMounted = false;
    };
  }, [currentCountry.id]);

  // Currency & Rate Availability Validation
  let isShippingAvailable = false;
  let shippingPrice = 0;
  let shippingCurrency = "USD";
  let shippingPriceConverted = 0;

  if (shippingRate && shippingRate.active && !error && currentCountry.id) {
    shippingPrice = shippingRate.shipping_price;
    shippingCurrency = shippingRate.currency_code || "USD";

    // Validate exchange rates availability for the source and target currencies
    const targetCurrency = currentCountry.currencyCode;
    const isFromValid = shippingCurrency === "TRY" || (Boolean(rates[shippingCurrency]) && rates[shippingCurrency] > 0);
    const isToValid = targetCurrency === "TRY" || (Boolean(rates[targetCurrency]) && rates[targetCurrency] > 0);

    // If source and target are the same currency, exchange rates are not needed
    const canConvert = (shippingCurrency === targetCurrency) || (isFromValid && isToValid);

    if (canConvert && !isNaN(shippingPrice) && shippingPrice >= 0) {
      shippingPriceConverted = convertPrice(shippingPrice, shippingCurrency);
      isShippingAvailable = true;
    } else {
      isShippingAvailable = false;
    }
  }

  return {
    shippingRate,
    shippingPrice,
    shippingCurrency,
    shippingPriceConverted,
    isShippingAvailable,
    loadingShipping: loadingShipping || loadingRates,
    error,
  };
}

