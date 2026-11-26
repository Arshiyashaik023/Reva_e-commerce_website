import "server-only";
import React from "react";
import { requireAdmin } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import ReelsTableClient from "@/components/admin/content/ReelsTableClient";
import type { InstagramReelItem } from "@/types/adminContent";

export const dynamic = "force-dynamic";

export default async function AdminReelsPage() {
  await requireAdmin();

  const supabase = await createAdminServerClient();
  const { data, error } = await supabase
    .from("instagram_reels")
    .select("id, created_at, reel_url, display_order, is_active")
    .order("display_order", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    console.error("AdminReelsPage query error:", error);
  }

  const reels: InstagramReelItem[] = data || [];

  return <ReelsTableClient initialReels={reels} />;
}
