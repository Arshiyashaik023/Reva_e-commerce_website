import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type { HeroSlideItem } from "@/types/adminContent";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/content/hero-slides
 * List all hero banner slides ordered by displsyorder ASC, id ASC.
 */
export async function GET(): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const supabase = await createAdminServerClient();
    const { data, error } = await supabase
      .from("hero_slides")
      .select("id, created_at, title, subtitle, image_url, displsyorder, is_active")
      .order("displsyorder", { ascending: true })
      .order("id", { ascending: true });

    if (error) {
      console.error("Fetch hero_slides error:", error);
      return NextResponse.json(
        { error: "Failed to retrieve hero slides." },
        { status: 500 }
      );
    }

    return NextResponse.json({ slides: (data || []) as HeroSlideItem[] });
  } catch (err) {
    console.error("GET hero-slides exception:", err);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/content/hero-slides
 * Create a new hero slide.
 */
export async function POST(req: NextRequest): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const body = await req.json();

    const imageUrl = typeof body.image_url === "string" ? body.image_url.trim() : "";
    if (!imageUrl) {
      return NextResponse.json(
        { error: "Slide image URL is required." },
        { status: 400 }
      );
    }

    const title = typeof body.title === "string" && body.title.trim() ? body.title.trim() : null;
    const subtitle = typeof body.subtitle === "string" && body.subtitle.trim() ? body.subtitle.trim() : null;

    let displsyorder = 1;
    if (body.displsyorder !== undefined && body.displsyorder !== null && !isNaN(parseInt(body.displsyorder, 10))) {
      displsyorder = parseInt(body.displsyorder, 10);
    } else {
      // Auto-assign next highest order
      const supabase = await createAdminServerClient();
      const { data: latest } = await supabase
        .from("hero_slides")
        .select("displsyorder")
        .order("displsyorder", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (latest && typeof latest.displsyorder === "number") {
        displsyorder = latest.displsyorder + 1;
      }
    }

    const isActive = body.is_active !== undefined ? Boolean(body.is_active) : true;

    const supabase = await createAdminServerClient();
    const { data: newSlide, error: insertErr } = await supabase
      .from("hero_slides")
      .insert({
        title,
        subtitle,
        image_url: imageUrl,
        displsyorder,
        is_active: isActive,
      })
      .select("id, created_at, title, subtitle, image_url, displsyorder, is_active")
      .single();

    if (insertErr || !newSlide) {
      console.error("Hero slide insert error:", insertErr);
      return NextResponse.json(
        { error: insertErr?.message || "Failed to create hero slide." },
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
      slide: newSlide,
    }, { status: 201 });
  } catch (err) {
    console.error("POST hero-slides exception:", err);
    return NextResponse.json(
      { error: "Internal server error creating slide." },
      { status: 500 }
    );
  }
}
