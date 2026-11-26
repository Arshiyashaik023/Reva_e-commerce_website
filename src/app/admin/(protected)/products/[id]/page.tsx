import "server-only";
import React from "react";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type {
  AdminCategoryOption,
  AdminProductColor,
  AdminProductDetail,
  AdminProductImage,
  AdminProductSize,
  AdminProductVariant,
} from "@/types/adminProducts";
import ProductFormClient from "@/components/admin/products/ProductFormClient";

export const dynamic = "force-dynamic";

interface AdminEditProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminEditProductPage({
  params,
}: AdminEditProductPageProps) {
  // 1. Strict server-side admin identity verification
  await requireAdmin();

  const { id } = await params;
  const productId = parseInt(id, 10);

  if (isNaN(productId) || productId <= 0) {
    notFound();
  }

  const supabase = await createAdminServerClient();

  // 2. Fetch the product record
  const { data: product, error: prodErr } = await supabase
    .from("products")
    .select("*")
    .eq("id", productId)
    .single();

  if (prodErr || !product) {
    notFound();
  }

  // 3. Fetch images, colors, sizes, variants, and categories in parallel
  const [imagesRes, colorsRes, sizesRes, variantsRes, categoriesRes] =
    await Promise.all([
      supabase
        .from("product_images")
        .select("*")
        .eq("product_id", productId)
        .order("display_order", { ascending: true }),
      supabase
        .from("product_colors")
        .select("*")
        .eq("product_id", productId)
        .order("display_order", { ascending: true }),
      supabase
        .from("product_sizes")
        .select("*")
        .eq("product_id", productId)
        .order("display_order", { ascending: true }),
      supabase
        .from("product_variants")
        .select("*")
        .eq("product_id", productId),
      supabase
        .from("categories")
        .select("id, name_en, name_ar, name_tr, slug, is_active, display_order")
        .or(`is_active.eq.true,id.eq.${product.category_id}`)
        .order("display_order", { ascending: true }),
    ]);

  const productDetail: AdminProductDetail = {
    ...product,
    images: (imagesRes.data as AdminProductImage[]) || [],
    colors: (colorsRes.data as AdminProductColor[]) || [],
    sizes: (sizesRes.data as AdminProductSize[]) || [],
    variants: (variantsRes.data as AdminProductVariant[]) || [],
  };

  const categories: AdminCategoryOption[] =
    (categoriesRes.data as AdminCategoryOption[]) || [];

  return (
    <ProductFormClient
      mode="edit"
      categories={categories}
      initialProduct={productDetail}
    />
  );
}
