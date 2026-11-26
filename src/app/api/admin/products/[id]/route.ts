import { NextRequest, NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type {
  AdminProductColor,
  AdminProductImage,
  AdminProductSize,
  AdminProductVariant,
} from "@/types/adminProducts";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/admin/products/[id]
 * Retrieves a single product with complete media gallery, colors, sizes, variants, and order reference count.
 */
export async function GET(
  request: NextRequest,
  context: RouteContext
): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const { id } = await context.params;
  const productId = parseInt(id, 10);

  if (isNaN(productId) || productId <= 0) {
    return NextResponse.json(
      { error: "Invalid product ID specified." },
      { status: 400 }
    );
  }

  try {
    const supabase = await createAdminServerClient();

    // 1. Fetch product
    const { data: product, error: prodErr } = await supabase
      .from("products")
      .select("*")
      .eq("id", productId)
      .single();

    if (prodErr || !product) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    // 2. Fetch images
    const { data: images } = await supabase
      .from("product_images")
      .select("*")
      .eq("product_id", productId)
      .order("display_order", { ascending: true });

    // 3. Fetch colors
    const { data: colors } = await supabase
      .from("product_colors")
      .select("*")
      .eq("product_id", productId)
      .order("display_order", { ascending: true });

    // 4. Fetch sizes
    const { data: sizes } = await supabase
      .from("product_sizes")
      .select("*")
      .eq("product_id", productId)
      .order("display_order", { ascending: true });

    // 5. Fetch variants
    const { data: variants } = await supabase
      .from("product_variants")
      .select("*")
      .eq("product_id", productId);

    // 6. Check order references count in order_items
    const { count: orderRefCount } = await supabase
      .from("order_items")
      .select("id", { count: "exact", head: true })
      .eq("product_id", productId);

    return NextResponse.json({
      product,
      images: images || [],
      colors: colors || [],
      sizes: sizes || [],
      variants: variants || [],
      orderCount: orderRefCount || 0,
    });
  } catch (err) {
    console.error("GET /api/admin/products/[id] error:", err);
    return NextResponse.json(
      { error: "Internal server error fetching product details." },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/admin/products/[id]
 * Updates product information, colors, sizes, imagery, and variant inventory.
 */
export async function PATCH(
  request: NextRequest,
  context: RouteContext
): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const { id } = await context.params;
  const productId = parseInt(id, 10);

  if (isNaN(productId) || productId <= 0) {
    return NextResponse.json(
      { error: "Invalid product ID specified." },
      { status: 400 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const supabase = await createAdminServerClient();

  // Verify product exists
  const { data: existing, error: existErr } = await supabase
    .from("products")
    .select("*")
    .eq("id", productId)
    .single();

  if (existErr || !existing) {
    return NextResponse.json(
      { error: "Product not found." },
      { status: 404 }
    );
  }

  // --- Fast Path: Quick Archive / Reactivate Toggle ---
  const isOnlyActiveToggle =
    Object.keys(body).length === 1 && "active" in body;

  if (isOnlyActiveToggle) {
    const { data: updated, error: toggleErr } = await supabase
      .from("products")
      .update({ active: Boolean(body.active) })
      .eq("id", productId)
      .select()
      .single();

    if (toggleErr) {
      return NextResponse.json(
        { error: "Failed to update product active status." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Product ${body.active ? "activated" : "archived"} successfully.`,
      product: updated,
    });
  }

  // --- Full Form Update ---
  const nameEn = body.name_en ? String(body.name_en).trim() : existing.name_en;
  const slug = body.slug
    ? String(body.slug).trim().toLowerCase()
    : existing.slug;
  const price = body.price !== undefined ? Number(body.price) : existing.price;
  const categoryId =
    body.category_id !== undefined
      ? Number(body.category_id)
      : existing.category_id;

  if (!nameEn) {
    return NextResponse.json(
      { error: "English product name is required." },
      { status: 400 }
    );
  }

  if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return NextResponse.json(
      { error: "Invalid slug format. Lowercase alphanumeric and hyphens only." },
      { status: 400 }
    );
  }

  if (isNaN(price) || price <= 0) {
    return NextResponse.json(
      { error: "Base price must be a positive numeric value in TRY." },
      { status: 400 }
    );
  }

  if (isNaN(categoryId) || categoryId <= 0) {
    return NextResponse.json(
      { error: "Valid category selection is required." },
      { status: 400 }
    );
  }

  // If category changed, verify new category exists and is active
  if (categoryId !== existing.category_id) {
    const { data: catCheck } = await supabase
      .from("categories")
      .select("id, is_active")
      .eq("id", categoryId)
      .single();

    if (!catCheck) {
      return NextResponse.json(
        { error: "Selected category does not exist." },
        { status: 400 }
      );
    }

    if (!catCheck.is_active) {
      return NextResponse.json(
        { error: "Cannot assign product to an inactive category." },
        { status: 400 }
      );
    }
  }

  // Check slug uniqueness if slug changed
  if (slug !== existing.slug) {
    const { data: slugCheck } = await supabase
      .from("products")
      .select("id")
      .eq("slug", slug)
      .neq("id", productId)
      .maybeSingle();

    if (slugCheck) {
      return NextResponse.json(
        { error: `The slug '${slug}' is already in use by another product.` },
        { status: 400 }
      );
    }
  }

  // Discount validation
  const discountActive =
    body.discount_active !== undefined
      ? Boolean(body.discount_active)
      : existing.discount_active;

  let discountPrice: number | null = null;
  let discountLabel: string | null = null;
  let discountStartAt: string | null = null;
  let discountEndAt: string | null = null;

  if (discountActive) {
    discountPrice =
      body.discount_price !== undefined
        ? Number(body.discount_price)
        : existing.discount_price;

    if (
      discountPrice === null ||
      isNaN(discountPrice) ||
      discountPrice <= 0 ||
      discountPrice >= price
    ) {
      return NextResponse.json(
        {
          error:
            "Discount price must be greater than zero and strictly less than base price.",
        },
        { status: 400 }
      );
    }

    discountLabel =
      body.discount_label !== undefined
        ? body.discount_label
          ? String(body.discount_label).trim()
          : null
        : existing.discount_label;

    discountStartAt =
      body.discount_start_at !== undefined
        ? body.discount_start_at
          ? String(body.discount_start_at).trim()
          : null
        : existing.discount_start_at;

    discountEndAt =
      body.discount_end_at !== undefined
        ? body.discount_end_at
          ? String(body.discount_end_at).trim()
          : null
        : existing.discount_end_at;

    if (discountStartAt && discountEndAt) {
      if (new Date(discountEndAt) <= new Date(discountStartAt)) {
        return NextResponse.json(
          {
            error: "Discount campaign end date must be after the start date.",
          },
          { status: 400 }
        );
      }
    }
  }

  try {
    // 1. Update main products table
    const { data: updatedProduct, error: updateErr } = await supabase
      .from("products")
      .update({
        category_id: categoryId,
        name_en: nameEn,
        slug,
        description_en:
          body.description_en !== undefined
            ? body.description_en
              ? String(body.description_en).trim()
              : null
            : existing.description_en,
        price,
        active:
          body.active !== undefined
            ? Boolean(body.active)
            : existing.active,
        display_order:
          body.display_order !== undefined
            ? Number(body.display_order) || 0
            : existing.display_order,
        name_ar:
          body.name_ar !== undefined
            ? body.name_ar
              ? String(body.name_ar).trim()
              : null
            : existing.name_ar,
        name_tr:
          body.name_tr !== undefined
            ? body.name_tr
              ? String(body.name_tr).trim()
              : null
            : existing.name_tr,
        description_ar:
          body.description_ar !== undefined
            ? body.description_ar
              ? String(body.description_ar).trim()
              : null
            : existing.description_ar,
        description_tr:
          body.description_tr !== undefined
            ? body.description_tr
              ? String(body.description_tr).trim()
              : null
            : existing.description_tr,
        discount_price: discountActive ? discountPrice : null,
        discount_active: discountActive,
        discount_label: discountActive ? discountLabel : null,
        discount_start_at: discountActive ? discountStartAt : null,
        discount_end_at: discountActive ? discountEndAt : null,
      })
      .eq("id", productId)
      .select()
      .single();

    if (updateErr) {
      console.error("Product update error:", updateErr);
      return NextResponse.json(
        { error: updateErr.message || "Failed to update product." },
        { status: 500 }
      );
    }

    // 2. Synchronize Images (if images field provided)
    if (body.images !== undefined && Array.isArray(body.images)) {
      const incomingImages = body.images as AdminProductImage[];

      // Fetch existing images to know what to delete
      const { data: existingImages } = await supabase
        .from("product_images")
        .select("id, image_url")
        .eq("product_id", productId);

      // Delete old records
      await supabase
        .from("product_images")
        .delete()
        .eq("product_id", productId);

      // Insert new records
      if (incomingImages.length > 0) {
        const imagesToInsert = incomingImages.map((img, idx) => ({
          product_id: productId,
          image_url: img.image_url,
          display_order: img.display_order ?? idx + 1,
        }));
        await supabase.from("product_images").insert(imagesToInsert);
      }

      // Safe clean up of orphaned storage files: if image was removed from DB
      const incomingUrls = new Set(incomingImages.map((i) => i.image_url));
      const orphaned = (existingImages || []).filter(
        (old) => !incomingUrls.has(old.image_url)
      );

      for (const o of orphaned) {
        try {
          if (o.image_url.includes("/product-images/")) {
            const parts = o.image_url.split("/product-images/");
            if (parts[1]) {
              await supabase.storage.from("product-images").remove([parts[1]]);
            }
          }
        } catch {
          // Continue if storage removal fails
        }
      }
    }

    // 3. Synchronize Colors (if colors field provided)
    const colorIdMap = new Map<string, string>(); // tempKey or existingUUID -> dbUUID
    if (body.colors !== undefined && Array.isArray(body.colors)) {
      const incomingColors = body.colors as AdminProductColor[];

      // Fetch current DB colors
      const { data: currentColors } = await supabase
        .from("product_colors")
        .select("id")
        .eq("product_id", productId);

      const incomingIds = new Set(
        incomingColors.filter((c) => c.id && !c.id.startsWith("new_")).map((c) => c.id!)
      );

      // Remove deleted colors
      const colorsToDelete = (currentColors || [])
        .map((c) => c.id)
        .filter((id) => !incomingIds.has(id));

      if (colorsToDelete.length > 0) {
        // Also remove variants referencing deleted colors
        await supabase
          .from("product_variants")
          .delete()
          .in("color_id", colorsToDelete);

        await supabase
          .from("product_colors")
          .delete()
          .in("id", colorsToDelete);
      }

      // Upsert/Insert colors
      for (let i = 0; i < incomingColors.length; i++) {
        const c = incomingColors[i];
        if (c.id && !c.id.startsWith("new_") && incomingIds.has(c.id)) {
          // Update existing
          await supabase
            .from("product_colors")
            .update({
              name: String(c.name).trim(),
              hex_code: String(c.hex_code).trim(),
              display_order: c.display_order ?? i + 1,
            })
            .eq("id", c.id);
          colorIdMap.set(c.id, c.id);
        } else {
          // Insert new
          const { data: newCol } = await supabase
            .from("product_colors")
            .insert({
              product_id: productId,
              name: String(c.name).trim(),
              hex_code: String(c.hex_code).trim(),
              display_order: c.display_order ?? i + 1,
            })
            .select()
            .single();

          if (newCol) {
            colorIdMap.set(c.id || `col_${i}`, newCol.id);
          }
        }
      }
    }

    // 4. Synchronize Sizes (if sizes field provided)
    const sizeIdMap = new Map<string, string>(); // tempKey or existingUUID -> dbUUID
    if (body.sizes !== undefined && Array.isArray(body.sizes)) {
      const incomingSizes = body.sizes as AdminProductSize[];

      // Fetch current DB sizes
      const { data: currentSizes } = await supabase
        .from("product_sizes")
        .select("id")
        .eq("product_id", productId);

      const incomingIds = new Set(
        incomingSizes.filter((s) => s.id && !s.id.startsWith("new_")).map((s) => s.id!)
      );

      // Remove deleted sizes
      const sizesToDelete = (currentSizes || [])
        .map((s) => s.id)
        .filter((id) => !incomingIds.has(id));

      if (sizesToDelete.length > 0) {
        // Also remove variants referencing deleted sizes
        await supabase
          .from("product_variants")
          .delete()
          .in("size_id", sizesToDelete);

        await supabase
          .from("product_sizes")
          .delete()
          .in("id", sizesToDelete);
      }

      // Upsert/Insert sizes
      for (let i = 0; i < incomingSizes.length; i++) {
        const s = incomingSizes[i];
        if (s.id && !s.id.startsWith("new_") && incomingIds.has(s.id)) {
          // Update existing
          await supabase
            .from("product_sizes")
            .update({
              name: String(s.name).trim(),
              display_order: s.display_order ?? i + 1,
            })
            .eq("id", s.id);
          sizeIdMap.set(s.id, s.id);
        } else {
          // Insert new
          const { data: newSz } = await supabase
            .from("product_sizes")
            .insert({
              product_id: productId,
              name: String(s.name).trim(),
              display_order: s.display_order ?? i + 1,
            })
            .select()
            .single();

          if (newSz) {
            sizeIdMap.set(s.id || `sz_${i}`, newSz.id);
          }
        }
      }
    }

    // 5. Synchronize Variants & Stock (preserve existing variant IDs & stock!)
    if (body.variants !== undefined && Array.isArray(body.variants)) {
      const incomingVariants = body.variants as AdminProductVariant[];

      // Fetch existing variants
      const { data: existingVariants } = await supabase
        .from("product_variants")
        .select("*")
        .eq("product_id", productId);

      // Create lookup map of existing combinations: `${color_id}_${size_id}` -> existing variant
      const existingCombMap = new Map<string, AdminProductVariant>();
      for (const ev of existingVariants || []) {
        existingCombMap.set(`${ev.color_id}_${ev.size_id}`, ev);
      }

      const activeCombKeys = new Set<string>();

      for (const iv of incomingVariants) {
        const resolvedColor = colorIdMap.get(iv.color_id) || iv.color_id;
        const resolvedSize = sizeIdMap.get(iv.size_id) || iv.size_id;

        if (!resolvedColor || !resolvedSize) continue;

        const combKey = `${resolvedColor}_${resolvedSize}`;
        activeCombKeys.add(combKey);
        const stockQty = Math.max(0, parseInt(String(iv.stock_quantity), 10) || 0);

        const existingVar = existingCombMap.get(combKey);
        if (existingVar) {
          // Update stock on existing variant
          await supabase
            .from("product_variants")
            .update({ stock_quantity: stockQty })
            .eq("id", existingVar.id);
        } else {
          // Insert new variant
          await supabase
            .from("product_variants")
            .insert({
              product_id: productId,
              color_id: resolvedColor,
              size_id: resolvedSize,
              stock_quantity: stockQty,
            });
        }
      }

      // Remove variants that are no longer part of combinations
      const variantsToDelete = (existingVariants || []).filter(
        (ev) => !activeCombKeys.has(`${ev.color_id}_${ev.size_id}`)
      );

      if (variantsToDelete.length > 0) {
        await supabase
          .from("product_variants")
          .delete()
          .in("id", variantsToDelete.map((v) => v.id));
      }
    }

    return NextResponse.json({
      success: true,
      message: "Product updated successfully.",
      product: updatedProduct,
    });
  } catch (err) {
    console.error("Update product transaction error:", err);
    return NextResponse.json(
      { error: "Internal server error updating product." },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/products/[id]
 * Permanently deletes a product ONLY if no past customer orders reference it.
 * Otherwise returns 400 instructing the administrator to archive it instead.
 */
export async function DELETE(
  request: NextRequest,
  context: RouteContext
): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const { id } = await context.params;
  const productId = parseInt(id, 10);

  if (isNaN(productId) || productId <= 0) {
    return NextResponse.json(
      { error: "Invalid product ID specified." },
      { status: 400 }
    );
  }

  try {
    const supabase = await createAdminServerClient();

    // 1. Check if product exists
    const { data: product, error: findErr } = await supabase
      .from("products")
      .select("id, name_en")
      .eq("id", productId)
      .single();

    if (findErr || !product) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    // 2. Check if historical orders reference this product
    const { count: orderRefCount } = await supabase
      .from("order_items")
      .select("id", { count: "exact", head: true })
      .eq("product_id", productId);

    if (orderRefCount && orderRefCount > 0) {
      return NextResponse.json(
        {
          error:
            "This product cannot be permanently deleted because it is referenced in past customer orders. Please archive (deactivate) it instead to preserve order records.",
        },
        { status: 400 }
      );
    }

    // 3. Fetch images to delete storage objects
    const { data: images } = await supabase
      .from("product_images")
      .select("image_url")
      .eq("product_id", productId);

    // Delete dependent tables
    await supabase.from("product_variants").delete().eq("product_id", productId);
    await supabase.from("product_sizes").delete().eq("product_id", productId);
    await supabase.from("product_colors").delete().eq("product_id", productId);
    await supabase.from("product_images").delete().eq("product_id", productId);

    // Delete product row
    const { error: delErr } = await supabase
      .from("products")
      .delete()
      .eq("id", productId);

    if (delErr) {
      return NextResponse.json(
        { error: delErr.message || "Failed to delete product." },
        { status: 500 }
      );
    }

    // Clean up storage files
    if (images && images.length > 0) {
      for (const img of images) {
        try {
          if (img.image_url.includes("/product-images/")) {
            const parts = img.image_url.split("/product-images/");
            if (parts[1]) {
              await supabase.storage.from("product-images").remove([parts[1]]);
            }
          }
        } catch {
          // Continue if single storage removal fails
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: "Product and associated resources deleted successfully.",
    });
  } catch (err) {
    console.error("DELETE /api/admin/products/[id] error:", err);
    return NextResponse.json(
      { error: "Internal server error deleting product." },
      { status: 500 }
    );
  }
}
