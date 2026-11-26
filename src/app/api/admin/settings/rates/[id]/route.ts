import { NextRequest, NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";

export const dynamic = "force-dynamic";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * PATCH /api/admin/settings/rates/[id]
 * Updates rate value (marking source as 'manual') or toggles active status.
 * Can also reset source to 'frankfurter' to resume automated updates.
 */
export async function PATCH(req: NextRequest, { params }: RouteParams): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: "Rate ID is required." }, { status: 400 });
    }

    const body = await req.json();
    const supabase = await createAdminServerClient();

    // Fetch existing
    const { data: existing, error: findError } = await supabase
      .from("exchange_rates")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (findError || !existing) {
      return NextResponse.json({ error: "Exchange rate not found." }, { status: 404 });
    }

    const updates: Record<string, any> = {};

    // 1. Reset to automated
    if (body.reset_to_automated === true) {
      updates.source = "frankfurter";
      updates.updated_at = new Date().toISOString();
    }

    // 2. Manual rate adjustment
    if (body.rate !== undefined && body.rate !== null) {
      const numRate = Number(body.rate);
      if (isNaN(numRate) || numRate <= 0) {
        return NextResponse.json({ error: "Exchange rate must be a valid positive number." }, { status: 400 });
      }
      updates.rate = numRate;
      updates.source = "manual";
      updates.rate_date = new Date().toISOString().split("T")[0];
      updates.updated_at = new Date().toISOString();
    }

    // 3. Active toggle
    if (typeof body.active === "boolean") {
      // Prevent deactivating TRY base currency
      if (existing.currency_code === "TRY" && !body.active) {
        return NextResponse.json(
          { error: "The base currency (TRY) cannot be deactivated." },
          { status: 400 }
        );
      }
      updates.active = body.active;
      updates.updated_at = new Date().toISOString();
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "No valid fields to update." }, { status: 400 });
    }

    const { data: updatedRate, error: updateError } = await supabase
      .from("exchange_rates")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (updateError) {
      console.error("Exchange rate update error:", updateError);
      return NextResponse.json({ error: updateError.message || "Failed to update exchange rate." }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      rate: updatedRate,
    });
  } catch (err: any) {
    console.error("Error in PATCH /api/admin/settings/rates/[id]:", err);
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}
