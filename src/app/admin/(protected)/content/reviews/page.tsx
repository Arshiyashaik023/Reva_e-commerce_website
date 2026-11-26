import "server-only";
import React from "react";
import { requireAdmin } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import ReviewsTableClient from "@/components/admin/content/ReviewsTableClient";
import type { ReviewItem } from "@/types/adminContent";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  await requireAdmin();

  const supabase = await createAdminServerClient();
  const { data, error } = await supabase
    .from("reviews")
    .select("id, created_at, review_image, display_order, is_active")
    .order("display_order", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    console.error("AdminReviewsPage query error:", error);
  }

  const reviews: ReviewItem[] = data || [];

  return <ReviewsTableClient initialReviews={reviews} />;
}
