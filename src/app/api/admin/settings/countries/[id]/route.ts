import { NextRequest, NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";

export const dynamic = "force-dynamic";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * PATCH /api/admin/settings/countries/[id]
 * Updates country fields (name, code, active status, display order, currency info, flag).
 */
export async function PATCH(req: NextRequest, { params }: RouteParams): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: "Country ID is required." }, { status: 400 });
    }

    const body = await req.json();
    const supabase = await createAdminServerClient();

    // Check existing
    const { data: existing, error: findError } = await supabase
      .from("countries")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (findError || !existing) {
      return NextResponse.json({ error: "Country not found." }, { status: 404 });
    }

    const updates: Record<string, any> = {};

    if (typeof body.name === "string") {
      const name = body.name.trim();
      if (name.length < 2 || name.length > 100) {
        return NextResponse.json({ error: "Country name must be between 2 and 100 characters." }, { status: 400 });
      }
      updates.name = name;
    }

    if (typeof body.code === "string") {
      const code = body.code.trim().toUpperCase();
      if (code.length < 2 || code.length > 4) {
        return NextResponse.json({ error: "Country code must be 2 to 4 uppercase letters." }, { status: 400 });
      }
      if (code !== existing.code) {
        const { data: dupCheck } = await supabase
          .from("countries")
          .select("id")
          .ilike("code", code)
          .neq("id", id)
          .maybeSingle();

        if (dupCheck) {
          return NextResponse.json({ error: `A country with code '${code}' already exists.` }, { status: 409 });
        }
      }
      updates.code = code;
    }

    if (typeof body.currency_code === "string") {
      const currency_code = body.currency_code.trim().toUpperCase();
      if (currency_code.length !== 3) {
        return NextResponse.json({ error: "Currency code must be a 3-letter code." }, { status: 400 });
      }
      updates.currency_code = currency_code;
    }

    if (typeof body.currency_symbol === "string") {
      const currency_symbol = body.currency_symbol.trim();
      if (!currency_symbol) {
        return NextResponse.json({ error: "Currency symbol cannot be empty." }, { status: 400 });
      }
      updates.currency_symbol = currency_symbol;
    }

    if (typeof body.flag === "string") {
      updates.flag = body.flag.trim() || existing.code;
    }

    if (typeof body.active === "boolean") {
      updates.active = body.active;
    }

    if (typeof body.display_order === "number" && !isNaN(body.display_order)) {
      updates.display_order = Math.max(0, Math.floor(body.display_order));
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "No valid fields to update." }, { status: 400 });
    }

    const { data: updatedCountry, error: updateError } = await supabase
      .from("countries")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (updateError) {
      console.error("Country update error:", updateError);
      return NextResponse.json({ error: updateError.message || "Failed to update country." }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      country: updatedCountry,
    });
  } catch (err: any) {
    console.error("Error in PATCH /api/admin/settings/countries/[id]:", err);
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}

/**
 * DELETE /api/admin/settings/countries/[id]
 * Deletes a country only if not referenced by shipping rates or customer order histories.
 */
export async function DELETE(_req: NextRequest, { params }: RouteParams): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: "Country ID is required." }, { status: 400 });
    }

    const supabase = await createAdminServerClient();

    // Check existing
    const { data: existing, error: findError } = await supabase
      .from("countries")
      .select("id, name, code")
      .eq("id", id)
      .maybeSingle();

    if (findError || !existing) {
      return NextResponse.json({ error: "Country not found." }, { status: 404 });
    }

    // 1. Check if referenced in shipping_rates
    const { data: shippingRef } = await supabase
      .from("shipping_rates")
      .select("id")
      .eq("country_id", id)
      .limit(1);

    if (shippingRef && shippingRef.length > 0) {
      return NextResponse.json(
        {
          error:
            "This country cannot be deleted because it has a configured shipping rate. Please remove the shipping rate first or deactivate the country instead.",
        },
        { status: 400 }
      );
    }

    // 2. Check if referenced in customer_info
    const { data: customerRef } = await supabase
      .from("customer_info")
      .select("id")
      .or(`country.eq.${existing.name},country.eq.${existing.code}`)
      .limit(1);

    if (customerRef && customerRef.length > 0) {
      return NextResponse.json(
        {
          error:
            "This country is referenced by historical customer orders. Deleting it would compromise historical records. Please deactivate it instead.",
        },
        { status: 400 }
      );
    }

    // Safe to delete
    const { error: deleteError } = await supabase
      .from("countries")
      .delete()
      .eq("id", id);

    if (deleteError) {
      console.error("Country deletion error:", deleteError);
      return NextResponse.json({ error: deleteError.message || "Failed to delete country." }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: "Country removed successfully." });
  } catch (err: any) {
    console.error("Error in DELETE /api/admin/settings/countries/[id]:", err);
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}
