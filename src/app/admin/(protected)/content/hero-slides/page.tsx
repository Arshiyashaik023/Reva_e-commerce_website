import "server-only";
import React from "react";
import { requireAdmin } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import HeroSlidesTableClient from "@/components/admin/content/HeroSlidesTableClient";
import type { HeroSlideItem } from "@/types/adminContent";

export const dynamic = "force-dynamic";

export default async function AdminHeroSlidesPage() {
  await requireAdmin();

  const supabase = await createAdminServerClient();
  const { data, error } = await supabase
    .from("hero_slides")
    .select("id, created_at, title, subtitle, image_url, displsyorder, is_active")
    .order("displsyorder", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    console.error("AdminHeroSlidesPage query error:", error);
  }

  const slides: HeroSlideItem[] = data || [];

  return <HeroSlidesTableClient initialSlides={slides} />;
}
