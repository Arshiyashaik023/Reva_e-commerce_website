import { NextResponse } from "next/server";
import { updateExchangeRates } from "@/lib/exchangeRatesService";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  // Optional: check secret authorization token from headers to secure the cron
  const { searchParams } = new URL(request.url);
  const cronSecret = searchParams.get("secret");
  const expectedSecret = process.env.CRON_SECRET;

  if (expectedSecret && cronSecret !== expectedSecret) {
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
