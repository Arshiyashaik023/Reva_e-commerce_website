import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabaseServer";

export const dynamic = "force-dynamic";

const MAX_PAYLOAD_BYTES = 2 * 1024; // 2 KB limit
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    // 1. Enforce payload size limit
    const contentLength = request.headers.get("content-length");
    if (contentLength && parseInt(contentLength, 10) > MAX_PAYLOAD_BYTES) {
      return NextResponse.json(
        { error: "Payload too large. Request body must be under 2 KB." },
        { status: 413 }
      );
    }

    // 2. Parse and validate JSON safely
    const rawText = await request.text();
    if (rawText.length > MAX_PAYLOAD_BYTES) {
      return NextResponse.json(
        { error: "Payload too large. Request body must be under 2 KB." },
        { status: 413 }
      );
    }

    let body: any;
    try {
      body = JSON.parse(rawText);
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON format in request body." },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Request body must be a valid JSON object." },
        { status: 400 }
      );
    }

    // 3. Extract and normalize email
    const rawEmail = typeof body.email === "string" ? body.email.trim() : "";
    const cleanEmail = rawEmail.toLowerCase();

    // 4. Validate email
    if (!cleanEmail || cleanEmail.length > 255 || !EMAIL_REGEX.test(cleanEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    // 5. Insert normalized email using server client
    const supabase = getSupabaseServerClient();
    const { error: insertError } = await supabase
      .from("newsletter_subscribers")
      .insert([{ email: cleanEmail }]);

    if (insertError) {
      // Gracefully handle unique constraint violation (duplicate email)
      if (insertError.code === "23505") {
        return NextResponse.json(
          {
            status: "duplicate",
            message: "This email address is already subscribed to the newsletter.",
          },
          { status: 200 }
        );
      }

      console.error("Error saving newsletter_subscribers on server:", insertError.message || insertError);
      return NextResponse.json(
        { error: "Unable to process subscription. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Subscribed to newsletter successfully.",
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error("Unhandled error in newsletter API route:", err?.message || err);
    return NextResponse.json(
      { error: "Internal server error. Please try again later." },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { error: "Method not allowed. Use POST." },
    { status: 405, headers: { Allow: "POST" } }
  );
}
