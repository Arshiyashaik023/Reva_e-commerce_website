import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type { HeroSlideReorderItem } from "@/types/adminContent";

export const dynamic = "force-dynamic";

/**
 * POST /api/admin/content/hero-slides/reorder
 * Bulk updates displsyorder for hero slides.
 */
export async function POST(req: NextRequest): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const body = await req.json();
    const items = body.items as HeroSlideReorderItem[];

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Items array is required for reordering." },
        { status: 400 }
      );
    }

    const supabase = await createAdminServerClient();

    for (const item of items) {
      const id = parseInt(String(item.id), 10);
      const order = parseInt(String(item.displsyorder), 10);
      if (!isNaN(id) && !isNaN(order)) {
        await supabase
          .from("hero_slides")
          .update({ displsyorder: order })
          .eq("id", id);
      }
    }

    try {
      revalidatePath("/", "page");
    } catch (e) {
      console.warn("Revalidate / warning:", e);
    }

    return NextResponse.json({
      success: true,
      message: "Hero slides order updated successfully.",
    });
  } catch (err) {
    console.error("POST hero-slides/reorder exception:", err);
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
