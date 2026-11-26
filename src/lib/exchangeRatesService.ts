import { getSupabaseServerClient } from "./supabaseServer";

export interface FrankfurterRate {
  date: string;
  base: string;
  quote: string;
  rate: number;
}

// Supported currencies on REVA
export const SUPPORTED_CURRENCIES = [
  "TRY", "USD", "GBP", "EUR", "SAR", "AED", "QAR", "KWD", "BHD", "OMR", 
  "EGP", "LBP", "JOD", "IQD", "MAD", "DZD", "TND", "LYD", "SDG", "CAD", 
  "AUD", "JPY", "CNY", "INR", "RUB", "CHF", "NOK", "SEK", "DKK", "KRW", 
  "SGD", "MYR", "IDR", "THB", "PKR", "BDT", "NGN", "ZAR", "KES", "BRL", 
  "MXN", "ARS"
];

export async function updateExchangeRates(): Promise<{ success: boolean; count?: number; error?: string }> {
  try {
    console.log("Fetching exchange rates from Frankfurter V2 API...");
    // 1. Call Frankfurter V2 API for base currency TRY
    const response = await fetch("https://api.frankfurter.dev/v2/rates?base=TRY", {
      method: "GET",
      next: { revalidate: 0 } // bypass next cache
    });

    if (!response.ok) {
      throw new Error(`Frankfurter V2 responded with status: ${response.status}`);
    }

    const rates: FrankfurterRate[] = await response.json();
    if (!Array.isArray(rates)) {
      throw new Error("Invalid response format from Frankfurter V2");
    }

    console.log(`Received ${rates.length} rates from Frankfurter V2.`);

    const supabase = getSupabaseServerClient();

    // Preserve any rates manually managed by an administrator (source: 'manual')
    const { data: manualRates } = await supabase
      .from("exchange_rates")
      .select("currency_code")
      .eq("source", "manual");

    const manualCodes = new Set((manualRates || []).map((r: { currency_code: string }) => r.currency_code));
    if (manualCodes.size > 0) {
      console.log(`Preserving ${manualCodes.size} manually configured rates: ${Array.from(manualCodes).join(", ")}`);
    }

    // Filter only supported currencies and exclude those with manual override
    const filteredRates = rates
      .filter(r => SUPPORTED_CURRENCIES.includes(r.quote))
      .filter(r => !manualCodes.has(r.quote));
    
    // Always ensure base rate TRY-TRY is active and set to 1.0
    const recordsToUpsert = [
      {
        base_currency: "TRY",
        currency_code: "TRY",
        rate: 1.0,
        rate_date: new Date().toISOString().split('T')[0],
        source: "frankfurter",
        updated_at: new Date().toISOString(),
        active: true
      },
      ...filteredRates.map(r => ({
        base_currency: "TRY",
        currency_code: r.quote,
        rate: Number(r.rate),
        rate_date: r.date,
        source: "frankfurter",
        updated_at: new Date().toISOString(),
        active: true
      }))
    ];

    console.log(`Upserting ${recordsToUpsert.length} records into exchange_rates table...`);

    // Try upserting using onConflict
    const { error: upsertError } = await supabase
      .from("exchange_rates")
      .upsert(recordsToUpsert, { onConflict: "base_currency,currency_code" });

    if (upsertError) {
      console.warn("Upsert with onConflict failed, falling back to manual check-and-upsert...", upsertError.message);
      
      // Fallback row-by-row upsert
      let successCount = 0;
      for (const record of recordsToUpsert) {
        const { data: existing } = await supabase
          .from("exchange_rates")
          .select("id")
          .eq("base_currency", record.base_currency)
          .eq("currency_code", record.currency_code)
          .maybeSingle();

        if (existing?.id) {
          const { error: updateError } = await supabase
            .from("exchange_rates")
            .update({
              rate: record.rate,
              rate_date: record.rate_date,
              source: record.source,
              updated_at: record.updated_at,
              active: record.active
            })
            .eq("id", existing.id);
          if (!updateError) successCount++;
        } else {
          const { error: insertError } = await supabase
            .from("exchange_rates")
            .insert(record);
          if (!insertError) successCount++;
        }
      }
      return { success: true, count: successCount };
    }

    return { success: true, count: recordsToUpsert.length };

  } catch (error: any) {
    console.error("Error in updateExchangeRates service:", error);
    return { success: false, error: error.message || "Unknown error" };
  }
}
