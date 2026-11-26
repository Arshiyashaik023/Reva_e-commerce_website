import "server-only";
import React from "react";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type { AdminCategoryDetail } from "@/types/adminCategories";
import CategoryFormClient from "@/components/admin/categories/CategoryFormClient";

export const dynamic = "force-dynamic";

interface AdminEditCategoryPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminEditCategoryPage({
  params,
}: AdminEditCategoryPageProps) {
  // 1. Strict server-side admin identity verification
  await requireAdmin();

  const { id } = await params;
  const categoryId = parseInt(id, 10);

  if (isNaN(categoryId) || categoryId <= 0) {
    notFound();
  }

  const supabase = await createAdminServerClient();

  // 2. Fetch the category record
  let category: any = null;
  const queryWithImage = await supabase
    .from("categories")
    .select("id, created_at, name_en, name_ar, name_tr, slug, display_order, is_active, image_url")
    .eq("id", categoryId)
    .single();

  if (queryWithImage.error && queryWithImage.error.message?.includes("image_url")) {
    const fallbackQuery = await supabase
      .from("categories")
      .select("id, created_at, name_en, name_ar, name_tr, slug, display_order, is_active")
      .eq("id", categoryId)
      .single();
    category = fallbackQuery.data ? { ...fallbackQuery.data, image_url: null } : null;
  } else {
    category = queryWithImage.data;
  }

  if (!category) {
    notFound();
  }

  // 3. Count assigned products
  const { count, error: countErr } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("category_id", categoryId);

  const categoryDetail: AdminCategoryDetail = {
    ...category,
    product_count: countErr ? 0 : (count || 0),
  };

  return <CategoryFormClient mode="edit" initialCategory={categoryDetail} />;
}
