import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type { InstagramReelItem } from "@/types/adminContent";

export const dynamic = "force-dynamic";

function isValidReelUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * GET /api/admin/content/reels
 * List all instagram reels ordered by display_order ASC, id ASC.
 */
export async function GET(): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const supabase = await createAdminServerClient();
    const { data, error } = await supabase
      .from("instagram_reels")
      .select("id, created_at, reel_url, display_order, is_active")
      .order("display_order", { ascending: true })
      .order("id", { ascending: true });

    if (error) {
      console.error("Fetch instagram_reels error:", error);
      return NextResponse.json(
        { error: "Failed to retrieve reels." },
        { status: 500 }
      );
    }

    return NextResponse.json({ reels: (data || []) as InstagramReelItem[] });
  } catch (err) {
    console.error("GET reels exception:", err);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/content/reels
 * Create a new instagram reel.
 */
export async function POST(req: NextRequest): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const body = await req.json();

    const reelUrl = typeof body.reel_url === "string" ? body.reel_url.trim() : "";
    if (!reelUrl) {
      return NextResponse.json(
        { error: "Reel URL is required." },
        { status: 400 }
      );
    }

    if (!isValidReelUrl(reelUrl)) {
      return NextResponse.json(
        { error: "Please provide a valid web URL starting with https://." },
        { status: 400 }
      );
    }

    let displayOrder = 1;
    if (body.display_order !== undefined && body.display_order !== null && !isNaN(parseInt(body.display_order, 10))) {
      displayOrder = parseInt(body.display_order, 10);
    } else {
      const supabase = await createAdminServerClient();
      const { data: latest } = await supabase
        .from("instagram_reels")
        .select("display_order")
        .order("display_order", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (latest && typeof latest.display_order === "number") {
        displayOrder = latest.display_order + 1;
      }
    }

    const isActive = body.is_active !== undefined ? Boolean(body.is_active) : true;

    const supabase = await createAdminServerClient();
    const { data: newReel, error: insertErr } = await supabase
      .from("instagram_reels")
      .insert({
        reel_url: reelUrl,
        display_order: displayOrder,
        is_active: isActive,
      })
      .select("id, created_at, reel_url, display_order, is_active")
      .single();

    if (insertErr || !newReel) {
      console.error("Reel insert error:", insertErr);
      return NextResponse.json(
        { error: insertErr?.message || "Failed to create reel." },
        { status: 500 }
      );
    }

    try {
      revalidatePath("/", "page");
    } catch (e) {
      console.warn("Revalidate / warning:", e);
    }

    return NextResponse.json({
      success: true,
      reel: newReel,
    }, { status: 201 });
  } catch (err) {
    console.error("POST reels exception:", err);
    return NextResponse.json(
      { error: "Internal server error creating reel." },
      { status: 500 }
    );
  }
}
