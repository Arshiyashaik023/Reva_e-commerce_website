import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type { AdminCategoryListItem } from "@/types/adminCategories";

export const dynamic = "force-dynamic";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * GET /api/admin/categories
 * Fetch list of all categories with their assigned product counts.
 */
export async function GET(): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const supabase = await createAdminServerClient();

    // 1. Fetch categories ordered by display_order
    let categories: any[] | null = null;
    let catErr: any = null;

    const queryWithImage = await supabase
      .from("categories")
      .select("id, created_at, name_en, name_ar, name_tr, slug, display_order, is_active, image_url")
      .order("display_order", { ascending: true })
      .order("id", { ascending: true });

    if (queryWithImage.error && queryWithImage.error.message?.includes("image_url")) {
      // Graceful fallback if migration not yet applied in Supabase
      const fallbackQuery = await supabase
        .from("categories")
        .select("id, created_at, name_en, name_ar, name_tr, slug, display_order, is_active")
        .order("display_order", { ascending: true })
        .order("id", { ascending: true });

      categories = (fallbackQuery.data || []).map((c) => ({ ...c, image_url: null }));
      catErr = fallbackQuery.error;
    } else {
      categories = queryWithImage.data;
      catErr = queryWithImage.error;
    }

    if (catErr) {
      console.error("Categories query error:", catErr);
      return NextResponse.json(
        { error: "Failed to fetch categories." },
        { status: 500 }
      );
    }

    if (!categories || categories.length === 0) {
      return NextResponse.json({ categories: [] });
    }

    // 2. Fetch all product category_ids to count products safely
    const { data: products, error: prodErr } = await supabase
      .from("products")
      .select("category_id");

    const productCountMap = new Map<number, number>();
    if (!prodErr && products) {
      for (const p of products) {
        if (p.category_id != null) {
          const current = productCountMap.get(p.category_id) || 0;
          productCountMap.set(p.category_id, current + 1);
        }
      }
    }

    // 3. Assemble list items
    const listItems: AdminCategoryListItem[] = categories.map((c) => ({
      ...c,
      product_count: productCountMap.get(c.id) || 0,
    }));

    return NextResponse.json({ categories: listItems });
  } catch (err: unknown) {
    console.error("Unexpected error in GET /api/admin/categories:", err);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/categories
 * Create a new category with strict server-side validation.
 */
export async function POST(req: NextRequest): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const body = await req.json();

    // Validate English Name
    const nameEn = typeof body.name_en === "string" ? body.name_en.trim() : "";
    if (!nameEn) {
      return NextResponse.json(
        { error: "English category name is required." },
        { status: 400 }
      );
    }

    // Multilingual optional names
    const nameAr =
      typeof body.name_ar === "string" && body.name_ar.trim()
        ? body.name_ar.trim()
        : null;
    const nameTr =
      typeof body.name_tr === "string" && body.name_tr.trim()
        ? body.name_tr.trim()
        : null;

    // Validate Slug
    let slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
    if (!slug) {
      // Auto-generate from English name if empty
      slug = nameEn
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
    }

    if (!slug || !SLUG_REGEX.test(slug)) {
      return NextResponse.json(
        {
          error:
            "Category slug must contain only lowercase alphanumeric characters and hyphens (e.g., luxury-abayas).",
        },
        { status: 400 }
      );
    }

    // Display order & active status
    const displayOrder =
      body.display_order !== undefined && body.display_order !== null && !isNaN(parseInt(body.display_order, 10))
        ? parseInt(body.display_order, 10)
        : 1;

    const isActive =
      body.is_active !== undefined ? Boolean(body.is_active) : true;

    const supabase = await createAdminServerClient();

    // Prevent duplicate slug
    const { data: existingSlug, error: slugCheckErr } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();

    if (slugCheckErr) {
      console.error("Slug check error:", slugCheckErr);
      return NextResponse.json(
        { error: "Database error during slug validation." },
        { status: 500 }
      );
    }

    if (existingSlug) {
      return NextResponse.json(
        {
          error: `A category with the slug '${slug}' already exists. Please choose a unique slug.`,
        },
        { status: 400 }
      );
    }

    // Validate optional image_url
    const imageUrl =
      typeof body.image_url === "string" && body.image_url.trim()
        ? body.image_url.trim()
        : null;

    // Insert new category
    const insertPayload: Record<string, unknown> = {
      name_en: nameEn,
      name_ar: nameAr,
      name_tr: nameTr,
      slug,
      display_order: displayOrder,
      is_active: isActive,
    };

    if (imageUrl) {
      insertPayload.image_url = imageUrl;
    }

    let newCategory: any = null;
    let insertErr: any = null;

    // Attempt insert with image_url
    const primaryInsert = await supabase
      .from("categories")
      .insert(insertPayload)
      .select("id, created_at, name_en, name_ar, name_tr, slug, display_order, is_active, image_url")
      .single();

    if (primaryInsert.error && primaryInsert.error.message?.includes("image_url")) {
      // Fallback if migration not yet applied
      delete insertPayload.image_url;
      const fallbackInsert = await supabase
        .from("categories")
        .insert(insertPayload)
        .select("id, created_at, name_en, name_ar, name_tr, slug, display_order, is_active")
        .single();

      newCategory = fallbackInsert.data ? { ...fallbackInsert.data, image_url: null } : null;
      insertErr = fallbackInsert.error;
    } else {
      newCategory = primaryInsert.data;
      insertErr = primaryInsert.error;
    }

    if (insertErr || !newCategory) {
      console.error("Category insert error:", insertErr);
      return NextResponse.json(
        { error: "Failed to create category. Please check your inputs." },
        { status: 500 }
      );
    }

    try {
      revalidatePath("/", "page");
      revalidatePath("/categories", "page");
      revalidatePath("/products", "page");
    } catch (e) {
      console.warn("Revalidation warning:", e);
    }

    return NextResponse.json(
      {
        category: {
          ...newCategory,
          product_count: 0,
        },
        message: "Category created successfully.",
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    console.error("Unexpected error in POST /api/admin/categories:", err);
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
