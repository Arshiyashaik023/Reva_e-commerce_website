import { NextRequest, NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type { AdminCountry } from "@/types/adminSettings";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/settings/countries
 * Retrieves countries list with optional search and active status filter, ordered by display_order.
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

    // 1. Fetch all countries ordered by display_order
    let query = supabase
      .from("countries")
      .select("*")
      .order("display_order", { ascending: true });

    if (status === "active") {
      query = query.eq("active", true);
    } else if (status === "inactive") {
      query = query.eq("active", false);
    }

    const { data: countriesData, error: fetchError } = await query;

    if (fetchError) {
      console.error("Countries fetch error:", fetchError);
      return NextResponse.json({ error: "Failed to load countries." }, { status: 500 });
    }

    // 2. Fetch shipping rate associations to mark has_shipping_rate
    const { data: shippingRates } = await supabase
      .from("shipping_rates")
      .select("country_id");

    const countriesWithShipping = new Set((shippingRates || []).map((s) => s.country_id));

    let items: AdminCountry[] = (countriesData || []).map((c) => ({
      id: c.id,
      created_at: c.created_at,
      code: c.code,
      name: c.name,
      active: Boolean(c.active),
      display_order: Number(c.display_order) || 0,
      currency_code: c.currency_code,
      currency_symbol: c.currency_symbol,
      flag: c.flag || c.code,
      has_shipping_rate: countriesWithShipping.has(c.id),
    }));

    // Filter by search substring if provided
    if (search) {
      items = items.filter(
        (c) =>
          c.name.toLowerCase().includes(search) ||
          c.code.toLowerCase().includes(search) ||
          c.currency_code.toLowerCase().includes(search)
      );
    }

    return NextResponse.json({
      countries: items,
      total: items.length,
    });
  } catch (err: any) {
    console.error("Error in GET /api/admin/settings/countries:", err);
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}

/**
 * POST /api/admin/settings/countries
 * Creates a new country with validation and duplicate prevention.
 */
export async function POST(req: NextRequest): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const body = await req.json();

    const code = typeof body.code === "string" ? body.code.trim().toUpperCase() : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const currency_code = typeof body.currency_code === "string" ? body.currency_code.trim().toUpperCase() : "";
    const currency_symbol = typeof body.currency_symbol === "string" ? body.currency_symbol.trim() : "";
    const flag = typeof body.flag === "string" && body.flag.trim() ? body.flag.trim() : code;
    const active = typeof body.active === "boolean" ? body.active : true;

    // Validation
    if (!code || code.length < 2 || code.length > 4) {
      return NextResponse.json(
        { error: "Country code is required and must be 2 to 4 uppercase letters (e.g., 'TR', 'AE')." },
        { status: 400 }
      );
    }

    if (!name || name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { error: "Country name is required (2 to 100 characters)." },
        { status: 400 }
      );
    }

    if (!currency_code || currency_code.length !== 3) {
      return NextResponse.json(
        { error: "Currency code must be a 3-letter ISO code (e.g., 'TRY', 'USD', 'AED')." },
        { status: 400 }
      );
    }

    if (!currency_symbol || currency_symbol.length < 1 || currency_symbol.length > 10) {
      return NextResponse.json(
        { error: "Currency symbol is required (e.g., '₺', '$', 'د.إ')." },
        { status: 400 }
      );
    }

    const supabase = await createAdminServerClient();

    // Check duplicate code
    const { data: existingCountry } = await supabase
      .from("countries")
      .select("id, code, name")
      .ilike("code", code)
      .maybeSingle();

    if (existingCountry) {
      return NextResponse.json(
        { error: `A country with code '${code}' already exists (${existingCountry.name}).` },
        { status: 409 }
      );
    }

    // Determine display_order
    let display_order = typeof body.display_order === "number" && !isNaN(body.display_order)
      ? Math.max(0, Math.floor(body.display_order))
      : null;

    if (display_order === null) {
      const { data: maxOrderData } = await supabase
        .from("countries")
        .select("display_order")
        .order("display_order", { ascending: false })
        .limit(1);

      const maxOrder = maxOrderData?.[0]?.display_order || 0;
      display_order = maxOrder + 1;
    }

    const { data: newCountry, error: insertError } = await supabase
      .from("countries")
      .insert({
        code,
        name,
        currency_code,
        currency_symbol,
        flag,
        active,
        display_order,
      })
      .select()
      .single();

    if (insertError) {
      console.error("Country insertion error:", insertError);
      return NextResponse.json({ error: insertError.message || "Failed to create country." }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      country: newCountry,
    });
  } catch (err: any) {
    console.error("Error in POST /api/admin/settings/countries:", err);
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}
