import { NextRequest, NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type { AdminShippingRate, AdminCountry } from "@/types/adminSettings";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/settings/shipping
 * Retrieves shipping rates with joined country data, plus list of unconfigured countries.
 */
export async function GET(req: NextRequest): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim().toLowerCase() || "";
    const status = searchParams.get("status")?.trim().toLowerCase() || "all";

    const supabase = await createAdminServerClient();

    // 1. Fetch all countries for reference and unconfigured list
    const { data: allCountries, error: countriesErr } = await supabase
      .from("countries")
      .select("id, code, name, active, currency_code, currency_symbol, flag, display_order")
      .order("display_order", { ascending: true });

    if (countriesErr) {
      console.error("Countries fetch error:", countriesErr);
      return NextResponse.json({ error: "Failed to load countries." }, { status: 500 });
    }

    const countryMap = new Map((allCountries || []).map((c) => [c.id, c]));

    // 2. Fetch shipping rates
    let query = supabase
      .from("shipping_rates")
      .select("*")
      .order("created_at", { ascending: false });

    if (status === "active") {
      query = query.eq("active", true);
    } else if (status === "inactive") {
      query = query.eq("active", false);
    }

    const { data: shippingData, error: shippingErr } = await query;

    if (shippingErr) {
      console.error("Shipping rates fetch error:", shippingErr);
      return NextResponse.json({ error: "Failed to load shipping rates." }, { status: 500 });
    }

    const configuredCountryIds = new Set((shippingData || []).map((s) => s.country_id));

    let items: AdminShippingRate[] = (shippingData || []).map((s) => {
      const country = countryMap.get(s.country_id) || null;
      return {
        id: s.id,
        created_at: s.created_at,
        country_id: s.country_id,
        shipping_price: Number(s.shipping_price),
        currency_code: s.currency_code || "USD",
        active: Boolean(s.active),
        updated_at: s.updated_at,
        country: country
          ? {
              id: country.id,
              code: country.code,
              name: country.name,
              active: Boolean(country.active),
              currency_code: country.currency_code,
              currency_symbol: country.currency_symbol,
              flag: country.flag || country.code,
            }
          : null,
      };
    });

    // Filter by search (country name or code)
    if (search) {
      items = items.filter(
        (item) =>
          item.country?.name.toLowerCase().includes(search) ||
          item.country?.code.toLowerCase().includes(search) ||
          item.currency_code.toLowerCase().includes(search)
      );
    }

    // Sort items by country display_order or country name
    items.sort((a, b) => {
      const countryA = a.country ? countryMap.get(a.country.id) : null;
      const countryB = b.country ? countryMap.get(b.country.id) : null;
      const orderA = countryA?.display_order ?? 999;
      const orderB = countryB?.display_order ?? 999;
      return orderA - orderB;
    });

    // Unconfigured countries (all active or inactive countries that do NOT have a shipping rate)
    const unconfiguredCountries: AdminCountry[] = (allCountries || [])
      .filter((c) => !configuredCountryIds.has(c.id))
      .map((c) => ({
        id: c.id,
        code: c.code,
        name: c.name,
        active: Boolean(c.active),
        display_order: Number(c.display_order) || 0,
        currency_code: c.currency_code,
        currency_symbol: c.currency_symbol,
        flag: c.flag || c.code,
        has_shipping_rate: false,
      }));

    return NextResponse.json({
      shipping_rates: items,
      total: items.length,
      unconfigured_countries: unconfiguredCountries,
      unconfigured_count: unconfiguredCountries.length,
    });
  } catch (err: any) {
    console.error("Error in GET /api/admin/settings/shipping:", err);
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}

/**
 * POST /api/admin/settings/shipping
 * Creates a shipping rate for a country.
 */
export async function POST(req: NextRequest): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const body = await req.json();

    const country_id = typeof body.country_id === "string" ? body.country_id.trim() : "";
    const shipping_price = Number(body.shipping_price);
    const currency_code = typeof body.currency_code === "string" ? body.currency_code.trim().toUpperCase() : "USD";
    const active = typeof body.active === "boolean" ? body.active : true;

    if (!country_id) {
      return NextResponse.json({ error: "Destination country is required." }, { status: 400 });
    }

    if (isNaN(shipping_price) || shipping_price < 0) {
      return NextResponse.json(
        { error: "Shipping price must be a valid non-negative number." },
        { status: 400 }
      );
    }

    if (!currency_code || currency_code.length !== 3) {
      return NextResponse.json(
        { error: "Currency code must be a 3-letter code (e.g., 'USD', 'TRY')." },
        { status: 400 }
      );
    }

    const supabase = await createAdminServerClient();

    // Verify country exists
    const { data: countryData, error: countryFindErr } = await supabase
      .from("countries")
      .select("id, name, code")
      .eq("id", country_id)
      .maybeSingle();

    if (countryFindErr || !countryData) {
      return NextResponse.json({ error: "Selected country does not exist." }, { status: 404 });
    }

    // Check if shipping rate already exists for this country
    const { data: existingRate } = await supabase
      .from("shipping_rates")
      .select("id")
      .eq("country_id", country_id)
      .maybeSingle();

    if (existingRate) {
      return NextResponse.json(
        {
          error: `A shipping rate is already configured for ${countryData.name}. Please edit the existing rate instead.`,
        },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    const { data: newRate, error: insertError } = await supabase
      .from("shipping_rates")
      .insert({
        country_id,
        shipping_price,
        currency_code,
        active,
        updated_at: now,
      })
      .select()
      .single();

    if (insertError) {
      console.error("Shipping rate insert error:", insertError);
      return NextResponse.json({ error: insertError.message || "Failed to create shipping rate." }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      shipping_rate: {
        ...newRate,
        country: countryData,
      },
    });
  } catch (err: any) {
    console.error("Error in POST /api/admin/settings/shipping:", err);
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}
