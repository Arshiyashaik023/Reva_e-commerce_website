export interface AdminCountry {
  id: string;
  created_at?: string;
  code: string;
  name: string;
  active: boolean;
  display_order: number;
  currency_code: string;
  currency_symbol: string;
  flag: string;
  has_shipping_rate?: boolean;
}

export interface AdminExchangeRate {
  id: string;
  created_at?: string;
  base_currency: string;
  currency_code: string;
  rate: number;
  rate_date: string;
  source: "frankfurter" | "manual" | string;
  updated_at: string;
  active: boolean;
}

export interface AdminShippingRate {
  id: string;
  created_at?: string;
  country_id: string;
  shipping_price: number;
  currency_code: string;
  active: boolean;
  updated_at?: string | null;
  country?: {
    id: string;
    code: string;
    name: string;
    active: boolean;
    currency_code: string;
    currency_symbol: string;
    flag: string;
  } | null;
}

export interface StoreSettingsSummary {
  totalCountries: number;
  activeCountries: number;
  totalRates: number;
  activeRates: number;
  totalShippingRates: number;
  activeShippingRates: number;
  unconfiguredShippingCount: number;
  baseCurrency: string;
  lastRatesSync: string | null;
}
