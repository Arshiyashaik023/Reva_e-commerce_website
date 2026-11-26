import { NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type { ContentHubStats } from "@/types/adminContent";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/content/stats
 * Aggregates live item counts and active states across hero slides, reviews, and reels.
 */
export async function GET(): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const supabase = await createAdminServerClient();

    const [heroRes, reviewsRes, reelsRes] = await Promise.all([
      supabase.from("hero_slides").select("id, is_active"),
      supabase.from("reviews").select("id, is_active"),
      supabase.from("instagram_reels").select("id, is_active"),
    ]);

    const heroSlides = heroRes.data || [];
    const reviews = reviewsRes.data || [];
    const reels = reelsRes.data || [];

    const stats: ContentHubStats = {
      heroSlides: {
        total: heroSlides.length,
        active: heroSlides.filter((s) => s.is_active).length,
      },
      reviews: {
        total: reviews.length,
        active: reviews.filter((r) => r.is_active).length,
      },
      reels: {
        total: reels.length,
        active: reels.filter((r) => r.is_active).length,
      },
    };

    return NextResponse.json({ stats });
  } catch (err) {
    console.error("GET content/stats exception:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
