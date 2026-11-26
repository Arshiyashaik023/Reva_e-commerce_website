import { NextRequest, NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type { AdminExchangeRate } from "@/types/adminSettings";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/settings/rates
 * Returns exchange rates list with search, status and source filters, with base currency TRY.
 */
export async function GET(req: NextRequest): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim().toUpperCase() || "";
    const status = searchParams.get("status")?.trim().toLowerCase() || "all";
    const source = searchParams.get("source")?.trim().toLowerCase() || "all";

    const supabase = await createAdminServerClient();

    let query = supabase
      .from("exchange_rates")
      .select("*")
      .order("currency_code", { ascending: true });

    if (status === "active") {
      query = query.eq("active", true);
    } else if (status === "inactive") {
      query = query.eq("active", false);
    }

    if (source === "manual") {
      query = query.eq("source", "manual");
    } else if (source === "frankfurter") {
      query = query.eq("source", "frankfurter");
    }

    const { data: ratesData, error: fetchError } = await query;

    if (fetchError) {
      console.error("Exchange rates fetch error:", fetchError);
      return NextResponse.json({ error: "Failed to load exchange rates." }, { status: 500 });
    }

    let items: AdminExchangeRate[] = (ratesData || []).map((r) => ({
      id: r.id,
      created_at: r.created_at,
      base_currency: r.base_currency || "TRY",
      currency_code: r.currency_code,
      rate: Number(r.rate),
      rate_date: r.rate_date,
      source: r.source || "frankfurter",
      updated_at: r.updated_at,
      active: Boolean(r.active),
    }));

    if (search) {
      items = items.filter((r) => r.currency_code.includes(search));
    }

    // Determine latest updated_at
    let lastUpdated: string | null = null;
    if (items.length > 0) {
      const dates = items.map((r) => new Date(r.updated_at).getTime()).filter((t) => !isNaN(t));
      if (dates.length > 0) {
        lastUpdated = new Date(Math.max(...dates)).toISOString();
      }
    }

    return NextResponse.json({
      base_currency: "TRY",
      rates: items,
      total: items.length,
      last_updated: lastUpdated,
    });
  } catch (err: any) {
    console.error("Error in GET /api/admin/settings/rates:", err);
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}
