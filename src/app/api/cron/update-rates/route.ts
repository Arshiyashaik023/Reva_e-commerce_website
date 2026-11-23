import { NextResponse } from "next/server";
import { updateExchangeRates } from "@/lib/exchangeRatesService";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const expectedSecret = process.env.CRON_SECRET;

  // 1. Mandatory check: return HTTP 500 if CRON_SECRET is not configured on the server
  if (!expectedSecret) {
    return NextResponse.json(
      { error: "Server configuration error: CRON_SECRET is not configured." },
      { status: 500 }
    );
  }

  // 2. Strict Authorization header check: Authorization: Bearer <CRON_SECRET>
  const authHeader = request.headers.get("authorization");
  if (!authHeader || authHeader !== `Bearer ${expectedSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await updateExchangeRates();

  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }

  return NextResponse.json({
    success: true,
    message: `Successfully updated exchange rates. Records processed: ${result.count}`,
    updated_at: new Date().toISOString()
  });
}
