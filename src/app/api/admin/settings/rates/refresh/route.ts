import { NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/adminAuth";
import { updateExchangeRates } from "@/lib/exchangeRatesService";

export const dynamic = "force-dynamic";

/**
 * POST /api/admin/settings/rates/refresh
 * Triggers automated exchange rates sync from Frankfurter V2 API.
 * Preserves manually managed rates (source: 'manual').
 */
export async function POST(): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const result = await updateExchangeRates();

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Failed to sync exchange rates with Frankfurter." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Exchange rates successfully synchronized. ${result.count || 0} currencies processed.`,
      count: result.count,
      updated_at: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error("Error in POST /api/admin/settings/rates/refresh:", err);
    return NextResponse.json({ error: "An unexpected error occurred while syncing exchange rates." }, { status: 500 });
  }
}
