import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type { InstagramReelReorderItem } from "@/types/adminContent";

export const dynamic = "force-dynamic";

/**
 * POST /api/admin/content/reels/reorder
 * Bulk updates display_order for instagram reels.
 */
export async function POST(req: NextRequest): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const body = await req.json();
    const items = body.items as InstagramReelReorderItem[];

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Items array is required for reordering." },
        { status: 400 }
      );
    }

    const supabase = await createAdminServerClient();

    for (const item of items) {
      const id = parseInt(String(item.id), 10);
      const order = parseInt(String(item.display_order), 10);
      if (!isNaN(id) && !isNaN(order)) {
        await supabase
          .from("instagram_reels")
          .update({ display_order: order })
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
      message: "Reels order updated successfully.",
    });
  } catch (err) {
    console.error("POST reels/reorder exception:", err);
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
