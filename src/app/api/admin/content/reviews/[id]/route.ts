import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type { ReviewItem } from "@/types/adminContent";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function safeRemoveReviewStorageImage(supabase: any, imageUrl: string, excludeReviewId?: number) {
  try {
    if (!imageUrl || !imageUrl.includes("/review-images/")) return;

    let query = supabase
      .from("reviews")
      .select("id")
      .eq("review_image", imageUrl);

    if (excludeReviewId) {
      query = query.neq("id", excludeReviewId);
    }

    const { data: otherRefs } = await query.limit(1);
    if (!otherRefs || otherRefs.length === 0) {
      const parts = imageUrl.split("/review-images/");
      const storagePath = parts[1];
      if (storagePath) {
        await supabase.storage.from("review-images").remove([storagePath]);
      }
    }
  } catch (err) {
    console.warn("Review storage cleanup non-fatal warning:", err);
  }
}

/**
 * GET /api/admin/content/reviews/[id]
 */
export async function GET(
  _req: NextRequest,
  context: RouteContext
): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const { id } = await context.params;
  const reviewId = parseInt(id, 10);
  if (isNaN(reviewId) || reviewId <= 0) {
    return NextResponse.json({ error: "Invalid review ID." }, { status: 400 });
  }

  try {
    const supabase = await createAdminServerClient();
    const { data: review, error } = await supabase
      .from("reviews")
      .select("id, created_at, review_image, display_order, is_active")
      .eq("id", reviewId)
      .single();

    if (error || !review) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }

    return NextResponse.json({ review: review as ReviewItem });
  } catch (err) {
    console.error("GET review/[id] exception:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}

/**
 * PATCH /api/admin/content/reviews/[id]
 */
export async function PATCH(
  req: NextRequest,
  context: RouteContext
): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const { id } = await context.params;
  const reviewId = parseInt(id, 10);
  if (isNaN(reviewId) || reviewId <= 0) {
    return NextResponse.json({ error: "Invalid review ID." }, { status: 400 });
  }

  try {
    const body = await req.json();
    const supabase = await createAdminServerClient();

    const { data: existing, error: existErr } = await supabase
      .from("reviews")
      .select("id, review_image")
      .eq("id", reviewId)
      .single();

    if (existErr || !existing) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }

    const updates: Record<string, unknown> = {};

    if (body.review_image !== undefined) {
      const url = typeof body.review_image === "string" ? body.review_image.trim() : "";
      if (!url) {
        return NextResponse.json({ error: "review_image cannot be empty." }, { status: 400 });
      }
      updates.review_image = url;
    }
    if (body.display_order !== undefined) {
      const order = parseInt(body.display_order, 10);
      if (!isNaN(order)) {
        updates.display_order = order;
      }
    }
    if (body.is_active !== undefined) {
      updates.is_active = Boolean(body.is_active);
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "No fields to update." }, { status: 400 });
    }

    const { data: updated, error: updateErr } = await supabase
      .from("reviews")
      .update(updates)
      .eq("id", reviewId)
      .select("id, created_at, review_image, display_order, is_active")
      .single();

    if (updateErr || !updated) {
      console.error("Review update error:", updateErr);
      return NextResponse.json({ error: updateErr?.message || "Failed to update review." }, { status: 500 });
    }

    // Clean up old image if replaced
    if (updates.review_image && updates.review_image !== existing.review_image) {
      await safeRemoveReviewStorageImage(supabase, existing.review_image, reviewId);
    }

    try {
      revalidatePath("/", "page");
    } catch (e) {
      console.warn("Revalidate / warning:", e);
    }

    return NextResponse.json({ success: true, review: updated });
  } catch (err) {
    console.error("PATCH review/[id] exception:", err);
    return NextResponse.json({ error: "Internal server error updating review." }, { status: 500 });
  }
}

/**
 * DELETE /api/admin/content/reviews/[id]
 */
export async function DELETE(
  _req: NextRequest,
  context: RouteContext
): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const { id } = await context.params;
  const reviewId = parseInt(id, 10);
  if (isNaN(reviewId) || reviewId <= 0) {
    return NextResponse.json({ error: "Invalid review ID." }, { status: 400 });
  }

  try {
    const supabase = await createAdminServerClient();

    const { data: existing, error: existErr } = await supabase
      .from("reviews")
      .select("id, review_image")
      .eq("id", reviewId)
      .single();

    if (existErr || !existing) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }

    const { error: delErr } = await supabase
      .from("reviews")
      .delete()
      .eq("id", reviewId);

    if (delErr) {
      console.error("Review delete error:", delErr);
      return NextResponse.json({ error: delErr.message || "Failed to delete review." }, { status: 500 });
    }

    if (existing.review_image) {
      await safeRemoveReviewStorageImage(supabase, existing.review_image, reviewId);
    }

    try {
      revalidatePath("/", "page");
    } catch (e) {
      console.warn("Revalidate / warning:", e);
    }

    return NextResponse.json({ success: true, message: "Review deleted successfully." });
  } catch (err) {
    console.error("DELETE review/[id] exception:", err);
    return NextResponse.json({ error: "Internal server error deleting review." }, { status: 500 });
  }
}
