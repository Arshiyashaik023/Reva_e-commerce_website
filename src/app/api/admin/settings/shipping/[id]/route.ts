import { NextRequest, NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";

export const dynamic = "force-dynamic";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * PATCH /api/admin/settings/shipping/[id]
 * Updates shipping rate price, currency or active status.
 */
export async function PATCH(req: NextRequest, { params }: RouteParams): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: "Shipping Rate ID is required." }, { status: 400 });
    }

    const body = await req.json();
    const supabase = await createAdminServerClient();

    // Check existing
    const { data: existing, error: findError } = await supabase
      .from("shipping_rates")
      .select("id")
      .eq("id", id)
      .maybeSingle();

    if (findError || !existing) {
      return NextResponse.json({ error: "Shipping rate not found." }, { status: 404 });
    }

    const updates: Record<string, any> = {
      updated_at: new Date().toISOString(),
    };

    if (body.shipping_price !== undefined && body.shipping_price !== null) {
      const price = Number(body.shipping_price);
      if (isNaN(price) || price < 0) {
        return NextResponse.json(
          { error: "Shipping price must be a valid non-negative number." },
          { status: 400 }
        );
      }
      updates.shipping_price = price;
    }

    if (typeof body.currency_code === "string") {
      const code = body.currency_code.trim().toUpperCase();
      if (code.length !== 3) {
        return NextResponse.json({ error: "Currency code must be 3 uppercase letters." }, { status: 400 });
      }
      updates.currency_code = code;
    }

    if (typeof body.active === "boolean") {
      updates.active = body.active;
    }

    const { data: updatedRate, error: updateError } = await supabase
      .from("shipping_rates")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (updateError) {
      console.error("Shipping rate update error:", updateError);
      return NextResponse.json({ error: updateError.message || "Failed to update shipping rate." }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      shipping_rate: updatedRate,
    });
  } catch (err: any) {
    console.error("Error in PATCH /api/admin/settings/shipping/[id]:", err);
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}

/**
 * DELETE /api/admin/settings/shipping/[id]
 * Deletes a shipping rate record.
 */
export async function DELETE(_req: NextRequest, { params }: RouteParams): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: "Shipping Rate ID is required." }, { status: 400 });
    }

    const supabase = await createAdminServerClient();

    const { error: deleteError } = await supabase
      .from("shipping_rates")
      .delete()
      .eq("id", id);

    if (deleteError) {
      console.error("Shipping rate delete error:", deleteError);
      return NextResponse.json({ error: deleteError.message || "Failed to delete shipping rate." }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: "Shipping rate removed successfully.",
    });
  } catch (err: any) {
    console.error("Error in DELETE /api/admin/settings/shipping/[id]:", err);
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}
