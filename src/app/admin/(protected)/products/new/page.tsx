import "server-only";
import React from "react";
import { requireAdmin } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type { AdminCategoryOption } from "@/types/adminProducts";
import ProductFormClient from "@/components/admin/products/ProductFormClient";

export const dynamic = "force-dynamic";

export default async function AdminNewProductPage() {
  // 1. Strict server-side admin identity verification
  await requireAdmin();

  // 2. Fetch active categories for selection
  const supabase = await createAdminServerClient();
  const { data: rawCategories, error: catErr } = await supabase
    .from("categories")
    .select("id, name_en, name_ar, name_tr, slug, is_active, display_order")
    .eq("is_active", true)
    .order("display_order", { ascending: true });

  if (catErr) {
    console.error("Failed to fetch categories:", catErr);
  }

  const categories: AdminCategoryOption[] =
    (rawCategories as AdminCategoryOption[]) || [];

  return <ProductFormClient mode="create" categories={categories} />;
}
