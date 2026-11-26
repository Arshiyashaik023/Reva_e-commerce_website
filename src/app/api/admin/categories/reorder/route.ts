import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type { CategoryReorderItem } from "@/types/adminCategories";

export const dynamic = "force-dynamic";

/**
 * POST /api/admin/categories/reorder
 * Bulk updates display_order for multiple categories.
 */
export async function POST(req: NextRequest): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const body = await req.json();
    const items = body.items as CategoryReorderItem[];

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Items array is required for reordering." },
        { status: 400 }
      );
    }

    const supabase = await createAdminServerClient();

    // Update each item's display_order
    for (const item of items) {
      const id = parseInt(String(item.id), 10);
      const order = parseInt(String(item.display_order), 10);
      if (!isNaN(id) && !isNaN(order)) {
        await supabase
          .from("categories")
          .update({ display_order: order })
          .eq("id", id);
      }
    }

    try {
      revalidatePath("/", "page");
      revalidatePath("/categories", "page");
      revalidatePath("/products", "page");
    } catch (e) {
      console.warn("Revalidation warning:", e);
    }

    return NextResponse.json({
      success: true,
      message: "Category display order updated successfully.",
    });
  } catch (err: unknown) {
    console.error("Unexpected error in POST /api/admin/categories/reorder:", err);
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
