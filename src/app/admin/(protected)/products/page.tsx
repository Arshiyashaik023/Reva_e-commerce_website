import "server-only";
import React from "react";
import { requireAdmin } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type {
  AdminCategoryOption,
  AdminProductListItem,
} from "@/types/adminProducts";
import ProductsPageHeader from "@/components/admin/products/ProductsPageHeader";
import ProductsTableClient from "@/components/admin/products/ProductsTableClient";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  // 1. Strict server-side admin identity verification
  await requireAdmin();

  const supabase = await createAdminServerClient();

  // 2. Fetch products
  const { data: rawProducts, error: prodErr } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (prodErr) {
    console.error("Failed to fetch products in AdminProductsPage:", prodErr);
  }

  // 3. Fetch categories
  const { data: rawCategories, error: catErr } = await supabase
    .from("categories")
    .select("id, name_en, name_ar, name_tr, slug, is_active, display_order")
    .order("display_order", { ascending: true });

  if (catErr) {
    console.error("Failed to fetch categories in AdminProductsPage:", catErr);
  }

  const categories: AdminCategoryOption[] =
    (rawCategories as AdminCategoryOption[]) || [];

  const categoryMap = new Map(categories.map((c) => [c.id, c.name_en]));

  // 4. Fetch primary images and stock totals
  const productIds = (rawProducts || []).map((p) => p.id);
  const primaryImageMap = new Map<number, string>();
  const stockMap = new Map<number, number>();

  if (productIds.length > 0) {
    const { data: images } = await supabase
      .from("product_images")
      .select("product_id, image_url, display_order")
      .in("product_id", productIds)
      .order("display_order", { ascending: true });

    if (images) {
      for (const img of images) {
        if (!primaryImageMap.has(img.product_id)) {
          primaryImageMap.set(img.product_id, img.image_url);
        }
      }
    }

    const { data: variants } = await supabase
      .from("product_variants")
      .select("product_id, stock_quantity")
      .in("product_id", productIds);

    if (variants) {
      for (const v of variants) {
        const current = stockMap.get(v.product_id) || 0;
        stockMap.set(v.product_id, current + (Number(v.stock_quantity) || 0));
      }
    }
  }

  const products: AdminProductListItem[] = (rawProducts || []).map((p) => ({
    ...p,
    category_name_en: categoryMap.get(p.category_id) || "Uncategorized",
    primary_image_url: primaryImageMap.get(p.id) || null,
    total_stock: stockMap.get(p.id) || 0,
  }));

  return (
    <div className="space-y-6">
      <ProductsPageHeader totalCount={products.length} />
      <ProductsTableClient
        initialProducts={products}
        categories={categories}
      />
    </div>
  );
}
