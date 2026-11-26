import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type { ReviewItem } from "@/types/adminContent";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/content/reviews
 * List all customer reviews ordered by display_order ASC, id ASC.
 */
export async function GET(): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const supabase = await createAdminServerClient();
    const { data, error } = await supabase
      .from("reviews")
      .select("id, created_at, review_image, display_order, is_active")
      .order("display_order", { ascending: true })
      .order("id", { ascending: true });

    if (error) {
      console.error("Fetch reviews error:", error);
      return NextResponse.json(
        { error: "Failed to retrieve reviews." },
        { status: 500 }
      );
    }

    return NextResponse.json({ reviews: (data || []) as ReviewItem[] });
  } catch (err) {
    console.error("GET reviews exception:", err);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/content/reviews
 * Create a new customer review card.
 */
export async function POST(req: NextRequest): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const body = await req.json();

    const reviewImage = typeof body.review_image === "string" ? body.review_image.trim() : "";
    if (!reviewImage) {
      return NextResponse.json(
        { error: "Review image URL is required." },
        { status: 400 }
      );
    }

    let displayOrder = 1;
    if (body.display_order !== undefined && body.display_order !== null && !isNaN(parseInt(body.display_order, 10))) {
      displayOrder = parseInt(body.display_order, 10);
    } else {
      const supabase = await createAdminServerClient();
      const { data: latest } = await supabase
        .from("reviews")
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
    const { data: newReview, error: insertErr } = await supabase
      .from("reviews")
      .insert({
        review_image: reviewImage,
        display_order: displayOrder,
        is_active: isActive,
      })
      .select("id, created_at, review_image, display_order, is_active")
      .single();

    if (insertErr || !newReview) {
      console.error("Review insert error:", insertErr);
      return NextResponse.json(
        { error: insertErr?.message || "Failed to create review." },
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
      review: newReview,
    }, { status: 201 });
  } catch (err) {
    console.error("POST reviews exception:", err);
    return NextResponse.json(
      { error: "Internal server error creating review." },
      { status: 500 }
    );
  }
}
