import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type { InstagramReelItem } from "@/types/adminContent";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function isValidReelUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

async function safeRemoveReelStorageVideo(supabase: any, reelUrl: string, excludeReelId?: number) {
  try {
    if (!reelUrl || !reelUrl.includes("/reels/")) return;

    let query = supabase
      .from("instagram_reels")
      .select("id")
      .eq("reel_url", reelUrl);

    if (excludeReelId) {
      query = query.neq("id", excludeReelId);
    }

    const { data: otherRefs } = await query.limit(1);
    if (!otherRefs || otherRefs.length === 0) {
      const parts = reelUrl.split("/reels/");
      const storagePath = parts[1];
      if (storagePath) {
        await supabase.storage.from("reels").remove([storagePath]);
      }
    }
  } catch (err) {
    console.warn("Reel storage cleanup non-fatal warning:", err);
  }
}

/**
 * GET /api/admin/content/reels/[id]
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
  const reelId = parseInt(id, 10);
  if (isNaN(reelId) || reelId <= 0) {
    return NextResponse.json({ error: "Invalid reel ID." }, { status: 400 });
  }

  try {
    const supabase = await createAdminServerClient();
    const { data: reel, error } = await supabase
      .from("instagram_reels")
      .select("id, created_at, reel_url, display_order, is_active")
      .eq("id", reelId)
      .single();

    if (error || !reel) {
      return NextResponse.json({ error: "Reel not found." }, { status: 404 });
    }

    return NextResponse.json({ reel: reel as InstagramReelItem });
  } catch (err) {
    console.error("GET reel/[id] exception:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}

/**
 * PATCH /api/admin/content/reels/[id]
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
  const reelId = parseInt(id, 10);
  if (isNaN(reelId) || reelId <= 0) {
    return NextResponse.json({ error: "Invalid reel ID." }, { status: 400 });
  }

  try {
    const body = await req.json();
    const supabase = await createAdminServerClient();

    const { data: existing, error: existErr } = await supabase
      .from("instagram_reels")
      .select("id, reel_url")
      .eq("id", reelId)
      .single();

    if (existErr || !existing) {
      return NextResponse.json({ error: "Reel not found." }, { status: 404 });
    }

    const updates: Record<string, unknown> = {};

    if (body.reel_url !== undefined) {
      const url = typeof body.reel_url === "string" ? body.reel_url.trim() : "";
      if (!url) {
        return NextResponse.json({ error: "reel_url cannot be empty." }, { status: 400 });
      }
      if (!isValidReelUrl(url)) {
        return NextResponse.json({ error: "Please provide a valid web URL starting with https://." }, { status: 400 });
      }
      updates.reel_url = url;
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
      .from("instagram_reels")
      .update(updates)
      .eq("id", reelId)
      .select("id, created_at, reel_url, display_order, is_active")
      .single();

    if (updateErr || !updated) {
      console.error("Reel update error:", updateErr);
      return NextResponse.json({ error: updateErr?.message || "Failed to update reel." }, { status: 500 });
    }

    if (updates.reel_url && updates.reel_url !== existing.reel_url) {
      await safeRemoveReelStorageVideo(supabase, existing.reel_url, reelId);
    }

    try {
      revalidatePath("/", "page");
    } catch (e) {
      console.warn("Revalidate / warning:", e);
    }

    return NextResponse.json({ success: true, reel: updated });
  } catch (err) {
    console.error("PATCH reel/[id] exception:", err);
    return NextResponse.json({ error: "Internal server error updating reel." }, { status: 500 });
  }
}

/**
 * DELETE /api/admin/content/reels/[id]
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
  const reelId = parseInt(id, 10);
  if (isNaN(reelId) || reelId <= 0) {
    return NextResponse.json({ error: "Invalid reel ID." }, { status: 400 });
  }

  try {
    const supabase = await createAdminServerClient();

    const { data: existing, error: existErr } = await supabase
      .from("instagram_reels")
      .select("id, reel_url")
      .eq("id", reelId)
      .single();

    if (existErr || !existing) {
      return NextResponse.json({ error: "Reel not found." }, { status: 404 });
    }

    const { error: delErr } = await supabase
      .from("instagram_reels")
      .delete()
      .eq("id", reelId);

    if (delErr) {
      console.error("Reel delete error:", delErr);
      return NextResponse.json({ error: delErr.message || "Failed to delete reel." }, { status: 500 });
    }

    if (existing.reel_url) {
      await safeRemoveReelStorageVideo(supabase, existing.reel_url, reelId);
    }

    try {
      revalidatePath("/", "page");
    } catch (e) {
      console.warn("Revalidate / warning:", e);
    }

    return NextResponse.json({ success: true, message: "Reel deleted successfully." });
  } catch (err) {
    console.error("DELETE reel/[id] exception:", err);
    return NextResponse.json({ error: "Internal server error deleting reel." }, { status: 500 });
  }
}
