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

/**
 * GET /api/admin/products
 * Fetch products list with category data, thumbnail images, and stock totals.
 */
export async function GET(): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const supabase = await createAdminServerClient();

    // 1. Fetch products
    const { data: products, error: prodErr } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (prodErr) {
      console.error("Products query error:", prodErr);
      return NextResponse.json(
        { error: "Failed to fetch products." },
        { status: 500 }
      );
    }

    if (!products || products.length === 0) {
      return NextResponse.json({ products: [] });
    }

    // 2. Fetch categories map
    const { data: categories } = await supabase
      .from("categories")
      .select("id, name_en, name_ar, name_tr, slug");

    const categoryMap = new Map(
      (categories || []).map((c) => [c.id, c.name_en])
    );

    // 3. Fetch primary images
    const productIds = products.map((p) => p.id);
    const { data: images } = await supabase
      .from("product_images")
      .select("product_id, image_url, display_order")
      .in("product_id", productIds)
      .order("display_order", { ascending: true });

    const primaryImageMap = new Map<number, string>();
    if (images) {
      for (const img of images) {
        if (!primaryImageMap.has(img.product_id)) {
          primaryImageMap.set(img.product_id, img.image_url);
        }
      }
    }

    // 4. Fetch variant stock sums
    const { data: variants } = await supabase
      .from("product_variants")
      .select("product_id, stock_quantity")
      .in("product_id", productIds);

    const stockMap = new Map<number, number>();
    if (variants) {
      for (const v of variants) {
        const current = stockMap.get(v.product_id) || 0;
        stockMap.set(v.product_id, current + (Number(v.stock_quantity) || 0));
      }
    }

    const formatted = products.map((p) => ({
      ...p,
      category_name_en: categoryMap.get(p.category_id) || "Uncategorized",
      primary_image_url: primaryImageMap.get(p.id) || null,
      total_stock: stockMap.get(p.id) || 0,
    }));

    return NextResponse.json({ products: formatted });
  } catch (err) {
    console.error("GET /api/admin/products exception:", err);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/products
 * Creates a new product record along with images, colorways, sizes, and variant stock combinations.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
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

  // --- 1. Basic Validation ---
  const nameEn = String(body.name_en || "").trim();
  const slug = String(body.slug || "").trim().toLowerCase();
  const price = Number(body.price);
  const categoryId = Number(body.category_id);

  if (!nameEn) {
    return NextResponse.json(
      { error: "English product name is required." },
      { status: 400 }
    );
  }

  if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return NextResponse.json(
      {
        error:
          "Invalid slug format. Slug must contain only lowercase alphanumeric characters and hyphens.",
      },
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

  // --- 2. Discount Validation ---
  const discountActive = Boolean(body.discount_active);
  let discountPrice: number | null = null;
  let discountLabel: string | null = null;
  let discountStartAt: string | null = null;
  let discountEndAt: string | null = null;

  if (discountActive) {
    discountPrice = Number(body.discount_price);
    if (isNaN(discountPrice) || discountPrice <= 0 || discountPrice >= price) {
      return NextResponse.json(
        {
          error:
            "Discount price must be greater than zero and strictly less than base price.",
        },
        { status: 400 }
      );
    }

    discountLabel = body.discount_label
      ? String(body.discount_label).trim()
      : null;
    discountStartAt = body.discount_start_at
      ? String(body.discount_start_at).trim()
      : null;
    discountEndAt = body.discount_end_at
      ? String(body.discount_end_at).trim()
      : null;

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

  const supabase = await createAdminServerClient();

  // --- 3. Check Slug Uniqueness ---
  const { data: existingSlug } = await supabase
    .from("products")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();

  if (existingSlug) {
    return NextResponse.json(
      { error: `The slug '${slug}' is already in use by another product.` },
      { status: 400 }
    );
  }

  // --- 4. Verify Category Exists and is Active ---
  const { data: categoryRow } = await supabase
    .from("categories")
    .select("id, is_active")
    .eq("id", categoryId)
    .single();

  if (!categoryRow) {
    return NextResponse.json(
      { error: "Selected category does not exist." },
      { status: 400 }
    );
  }

  if (!categoryRow.is_active) {
    return NextResponse.json(
      { error: "Cannot assign product to an inactive category." },
      { status: 400 }
    );
  }

  try {
    // --- 5. Insert Main Product Record ---
    const { data: newProduct, error: prodErr } = await supabase
      .from("products")
      .insert({
        category_id: categoryId,
        name_en: nameEn,
        slug,
        description_en: body.description_en
          ? String(body.description_en).trim()
          : null,
        price,
        active: body.active !== undefined ? Boolean(body.active) : true,
        display_order: Number(body.display_order) || 0,
        name_ar: body.name_ar ? String(body.name_ar).trim() : null,
        name_tr: body.name_tr ? String(body.name_tr).trim() : null,
        description_ar: body.description_ar
          ? String(body.description_ar).trim()
          : null,
        description_tr: body.description_tr
          ? String(body.description_tr).trim()
          : null,
        discount_price: discountActive ? discountPrice : null,
        discount_active: discountActive,
        discount_label: discountActive ? discountLabel : null,
        discount_start_at: discountActive ? discountStartAt : null,
        discount_end_at: discountActive ? discountEndAt : null,
      })
      .select()
      .single();

    if (prodErr || !newProduct) {
      console.error("Product creation error:", prodErr);
      return NextResponse.json(
        { error: prodErr?.message || "Failed to create product record." },
        { status: 500 }
      );
    }

    const productId = newProduct.id;

    // --- 6. Insert Images ---
    const rawImages = (body.images as AdminProductImage[]) || [];
    if (Array.isArray(rawImages) && rawImages.length > 0) {
      const imagesToInsert = rawImages.map((img, idx) => ({
        product_id: productId,
        image_url: img.image_url,
        display_order: img.display_order ?? idx + 1,
      }));

      await supabase.from("product_images").insert(imagesToInsert);
    }

    // --- 7. Insert Colors & Map Client IDs to DB UUIDs ---
    const rawColors = (body.colors as AdminProductColor[]) || [];
    const colorIdMap = new Map<string, string>(); // clientKey -> dbUUID

    if (Array.isArray(rawColors) && rawColors.length > 0) {
      for (let i = 0; i < rawColors.length; i++) {
        const c = rawColors[i];
        const clientKey = c.id || `client_col_${i}`;
        const { data: insertedColor } = await supabase
          .from("product_colors")
          .insert({
            product_id: productId,
            name: String(c.name || "Default").trim(),
            hex_code: String(c.hex_code || "#000000").trim(),
            display_order: c.display_order ?? i + 1,
          })
          .select()
          .single();

        if (insertedColor) {
          colorIdMap.set(clientKey, insertedColor.id);
        }
      }
    }

    // --- 8. Insert Sizes & Map Client IDs to DB UUIDs ---
    const rawSizes = (body.sizes as AdminProductSize[]) || [];
    const sizeIdMap = new Map<string, string>(); // clientKey -> dbUUID

    if (Array.isArray(rawSizes) && rawSizes.length > 0) {
      for (let i = 0; i < rawSizes.length; i++) {
        const s = rawSizes[i];
        const clientKey = s.id || `client_sz_${i}`;
        const { data: insertedSize } = await supabase
          .from("product_sizes")
          .insert({
            product_id: productId,
            name: String(s.name || "One Size").trim(),
            display_order: s.display_order ?? i + 1,
          })
          .select()
          .single();

        if (insertedSize) {
          sizeIdMap.set(clientKey, insertedSize.id);
        }
      }
    }

    // --- 9. Insert Product Variants ---
    const rawVariants = (body.variants as AdminProductVariant[]) || [];
    if (Array.isArray(rawVariants) && rawVariants.length > 0) {
      const variantsToInsert = [];

      for (const v of rawVariants) {
        // Resolve real UUIDs: either already UUID from DB or from mapping
        const colorId = colorIdMap.get(v.color_id) || v.color_id;
        const sizeId = sizeIdMap.get(v.size_id) || v.size_id;

        if (colorId && sizeId) {
          variantsToInsert.push({
            product_id: productId,
            color_id: colorId,
            size_id: sizeId,
            stock_quantity: Math.max(0, parseInt(String(v.stock_quantity), 10) || 0),
          });
        }
      }

      if (variantsToInsert.length > 0) {
        await supabase.from("product_variants").insert(variantsToInsert);
      }
    }

    return NextResponse.json({
      success: true,
      message: "Product created successfully.",
      product: newProduct,
    });
  } catch (err) {
    console.error("Product creation transaction error:", err);
    return NextResponse.json(
      { error: "Internal server error creating product." },
      { status: 500 }
    );
  }
}
