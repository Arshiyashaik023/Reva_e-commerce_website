import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabaseServer";

export const dynamic = "force-dynamic";

const MAX_PAYLOAD_BYTES = 15 * 1024; // 15 KB limit
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Valid subject mappings matching existing storefront options
const VALID_SUBJECTS: Record<string, string> = {
  order: "Order Inquiry",
  product: "Product Question",
  return: "Return/Exchange",
  other: "Other",
  "order inquiry": "Order Inquiry",
  "product question": "Product Question",
  "return/exchange": "Return/Exchange",
};

export async function POST(request: Request) {
  try {
    // 1. Enforce payload size limit
    const contentLength = request.headers.get("content-length");
    if (contentLength && parseInt(contentLength, 10) > MAX_PAYLOAD_BYTES) {
      return NextResponse.json(
        { error: "Payload too large. Request body must be under 15 KB." },
        { status: 413 }
      );
    }

    // 2. Parse and validate JSON safely
    const rawText = await request.text();
    if (rawText.length > MAX_PAYLOAD_BYTES) {
      return NextResponse.json(
        { error: "Payload too large. Request body must be under 15 KB." },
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

    // 3. Extract and sanitize fields (strictly ignoring any client-supplied status or extra fields)
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const subjectRaw = typeof body.subject === "string" ? body.subject.trim().toLowerCase() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    // 4. Validate fields
    if (!name || name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { error: "Name is required and must be between 2 and 100 characters." },
        { status: 400 }
      );
    }

    if (!email || email.length > 255 || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "A valid email address is required." },
        { status: 400 }
      );
    }

    const mappedSubject = VALID_SUBJECTS[subjectRaw];
    if (!mappedSubject) {
      return NextResponse.json(
        { error: "Invalid subject option selected." },
        { status: 400 }
      );
    }

    if (!message || message.length < 5 || message.length > 3000) {
      return NextResponse.json(
        { error: "Message is required and must be between 5 and 3000 characters." },
        { status: 400 }
      );
    }

    // 5. Insert approved fields with server-enforced status: "new"
    const supabase = getSupabaseServerClient();
    const { error: insertError } = await supabase
      .from("contact_messages")
      .insert([
        {
          name,
          email,
          subject: mappedSubject,
          message,
          status: "new",
        },
      ]);

    if (insertError) {
      console.error("Error saving contact_messages on server:", insertError.message || insertError);
      return NextResponse.json(
        { error: "Unable to submit contact message. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Contact message sent successfully.",
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error("Unhandled error in contact API route:", err?.message || err);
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
