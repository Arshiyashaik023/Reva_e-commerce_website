import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type { HeroSlideItem } from "@/types/adminContent";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * Safely removes a file from hero-images bucket if not referenced by another slide.
 */
async function safeRemoveHeroStorageImage(supabase: any, imageUrl: string, excludeSlideId?: number) {
  try {
    if (!imageUrl || !imageUrl.includes("/hero-images/")) return;

    let query = supabase
      .from("hero_slides")
      .select("id")
      .eq("image_url", imageUrl);

    if (excludeSlideId) {
      query = query.neq("id", excludeSlideId);
    }

    const { data: otherRefs } = await query.limit(1);
    if (!otherRefs || otherRefs.length === 0) {
      const parts = imageUrl.split("/hero-images/");
      const storagePath = parts[1];
      if (storagePath) {
        await supabase.storage.from("hero-images").remove([storagePath]);
      }
    }
  } catch (err) {
    console.warn("Hero storage cleanup non-fatal warning:", err);
  }
}

/**
 * GET /api/admin/content/hero-slides/[id]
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
  const slideId = parseInt(id, 10);
  if (isNaN(slideId) || slideId <= 0) {
    return NextResponse.json({ error: "Invalid slide ID." }, { status: 400 });
  }

  try {
    const supabase = await createAdminServerClient();
    const { data: slide, error } = await supabase
      .from("hero_slides")
      .select("id, created_at, title, subtitle, image_url, displsyorder, is_active")
      .eq("id", slideId)
      .single();

    if (error || !slide) {
      return NextResponse.json({ error: "Slide not found." }, { status: 404 });
    }

    return NextResponse.json({ slide: slide as HeroSlideItem });
  } catch (err) {
    console.error("GET hero-slide/[id] exception:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}

/**
 * PATCH /api/admin/content/hero-slides/[id]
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
  const slideId = parseInt(id, 10);
  if (isNaN(slideId) || slideId <= 0) {
    return NextResponse.json({ error: "Invalid slide ID." }, { status: 400 });
  }

  try {
    const body = await req.json();
    const supabase = await createAdminServerClient();

    const { data: existing, error: existErr } = await supabase
      .from("hero_slides")
      .select("id, image_url")
      .eq("id", slideId)
      .single();

    if (existErr || !existing) {
      return NextResponse.json({ error: "Slide not found." }, { status: 404 });
    }

    const updates: Record<string, unknown> = {};

    if (body.title !== undefined) {
      updates.title = typeof body.title === "string" && body.title.trim() ? body.title.trim() : null;
    }
    if (body.subtitle !== undefined) {
      updates.subtitle = typeof body.subtitle === "string" && body.subtitle.trim() ? body.subtitle.trim() : null;
    }
    if (body.image_url !== undefined) {
      const url = typeof body.image_url === "string" ? body.image_url.trim() : "";
      if (!url) {
        return NextResponse.json({ error: "image_url cannot be empty." }, { status: 400 });
      }
      updates.image_url = url;
    }
    if (body.displsyorder !== undefined) {
      const order = parseInt(body.displsyorder, 10);
      if (!isNaN(order)) {
        updates.displsyorder = order;
      }
    }
    if (body.is_active !== undefined) {
      updates.is_active = Boolean(body.is_active);
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "No fields to update." }, { status: 400 });
    }

    const { data: updated, error: updateErr } = await supabase
      .from("hero_slides")
      .update(updates)
      .eq("id", slideId)
      .select("id, created_at, title, subtitle, image_url, displsyorder, is_active")
      .single();

    if (updateErr || !updated) {
      console.error("Hero slide update error:", updateErr);
      return NextResponse.json({ error: updateErr?.message || "Failed to update slide." }, { status: 500 });
    }

    // If image_url was replaced, safe cleanup old image
    if (updates.image_url && updates.image_url !== existing.image_url) {
      await safeRemoveHeroStorageImage(supabase, existing.image_url, slideId);
    }

    try {
      revalidatePath("/", "page");
    } catch (e) {
      console.warn("Revalidate / warning:", e);
    }

    return NextResponse.json({ success: true, slide: updated });
  } catch (err) {
    console.error("PATCH hero-slide/[id] exception:", err);
    return NextResponse.json({ error: "Internal server error updating slide." }, { status: 500 });
  }
}

/**
 * DELETE /api/admin/content/hero-slides/[id]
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
  const slideId = parseInt(id, 10);
  if (isNaN(slideId) || slideId <= 0) {
    return NextResponse.json({ error: "Invalid slide ID." }, { status: 400 });
  }

  try {
    const supabase = await createAdminServerClient();

    const { data: existing, error: existErr } = await supabase
      .from("hero_slides")
      .select("id, image_url")
      .eq("id", slideId)
      .single();

    if (existErr || !existing) {
      return NextResponse.json({ error: "Slide not found." }, { status: 404 });
    }

    const { error: delErr } = await supabase
      .from("hero_slides")
      .delete()
      .eq("id", slideId);

    if (delErr) {
      console.error("Hero slide delete error:", delErr);
      return NextResponse.json({ error: delErr.message || "Failed to delete slide." }, { status: 500 });
    }

    // Safe storage cleanup
    if (existing.image_url) {
      await safeRemoveHeroStorageImage(supabase, existing.image_url, slideId);
    }

    try {
      revalidatePath("/", "page");
    } catch (e) {
      console.warn("Revalidate / warning:", e);
    }

    return NextResponse.json({ success: true, message: "Slide deleted successfully." });
  } catch (err) {
    console.error("DELETE hero-slide/[id] exception:", err);
    return NextResponse.json({ error: "Internal server error deleting slide." }, { status: 500 });
  }
}
