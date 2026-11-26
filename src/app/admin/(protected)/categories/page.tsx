import "server-only";
import React from "react";
import { requireAdmin } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type { AdminCategoryListItem } from "@/types/adminCategories";
import CategoriesPageHeader from "@/components/admin/categories/CategoriesPageHeader";
import CategoriesTableClient from "@/components/admin/categories/CategoriesTableClient";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  // 1. Strict server-side admin identity verification
  await requireAdmin();

  const supabase = await createAdminServerClient();

  // 2. Fetch categories
  let rawCategories: any[] | null = null;
  const queryWithImage = await supabase
    .from("categories")
    .select("id, created_at, name_en, name_ar, name_tr, slug, display_order, is_active, image_url")
    .order("display_order", { ascending: true })
    .order("id", { ascending: true });

  if (queryWithImage.error && queryWithImage.error.message?.includes("image_url")) {
    const fallbackQuery = await supabase
      .from("categories")
      .select("id, created_at, name_en, name_ar, name_tr, slug, display_order, is_active")
      .order("display_order", { ascending: true })
      .order("id", { ascending: true });
    rawCategories = (fallbackQuery.data || []).map((c) => ({ ...c, image_url: null }));
  } else {
    rawCategories = queryWithImage.data;
  }

  // 3. Fetch product counts safely
  const { data: rawProducts, error: prodErr } = await supabase
    .from("products")
    .select("category_id");

  if (prodErr) {
    console.error("Failed to fetch products for count in AdminCategoriesPage:", prodErr);
  }

  const productCountMap = new Map<number, number>();
  if (rawProducts) {
    for (const p of rawProducts) {
      if (p.category_id != null) {
        const current = productCountMap.get(p.category_id) || 0;
        productCountMap.set(p.category_id, current + 1);
      }
    }
  }

  const categories: AdminCategoryListItem[] = (rawCategories || []).map((c) => ({
    ...c,
    product_count: productCountMap.get(c.id) || 0,
  }));

  return (
    <div className="space-y-6">
      <CategoriesPageHeader totalCount={categories.length} />
      <CategoriesTableClient initialCategories={categories} />
    </div>
  );
}
