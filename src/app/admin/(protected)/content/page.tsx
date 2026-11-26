import "server-only";
import React from "react";
import { requireAdmin } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import ContentHubClient from "@/components/admin/content/ContentHubClient";
import type { ContentHubStats } from "@/types/adminContent";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  await requireAdmin();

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

  return <ContentHubClient stats={stats} />;
}
