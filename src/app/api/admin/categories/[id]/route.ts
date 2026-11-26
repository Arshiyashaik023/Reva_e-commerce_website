import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type { AdminCategoryDetail } from "@/types/adminCategories";

export const dynamic = "force-dynamic";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/admin/categories/[id]
 * Fetch category detail with assigned product count.
 */
export async function GET(
  _req: NextRequest,
  context: RouteContext
): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const { id } = await context.params;
  const categoryId = parseInt(id, 10);
  if (isNaN(categoryId) || categoryId <= 0) {
    return NextResponse.json(
      { error: "Invalid category ID." },
      { status: 400 }
    );
  }

  try {
    const supabase = await createAdminServerClient();

    // 1. Fetch category
    let category: any = null;
    let catErr: any = null;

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
      catErr = fallbackQuery.error;
    } else {
      category = queryWithImage.data;
      catErr = queryWithImage.error;
    }

    if (catErr || !category) {
      return NextResponse.json(
        { error: "Category not found." },
        { status: 404 }
      );
    }

    // 2. Count assigned products
    const { count, error: countErr } = await supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("category_id", categoryId);

    const productCount = countErr ? 0 : (count || 0);

    const detail: AdminCategoryDetail = {
      ...category,
      product_count: productCount,
    };

    return NextResponse.json({ category: detail });
  } catch (err: unknown) {
    console.error(`Unexpected error in GET /api/admin/categories/${id}:`, err);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/admin/categories/[id]
 * Update category fields with duplicate slug prevention and input validation.
 */
export async function PATCH(
  req: NextRequest,
  context: RouteContext
): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const { id } = await context.params;
  const categoryId = parseInt(id, 10);
  if (isNaN(categoryId) || categoryId <= 0) {
    return NextResponse.json(
      { error: "Invalid category ID." },
      { status: 400 }
    );
  }

  try {
    const supabase = await createAdminServerClient();

    // Verify existing category
    let existing: any = null;
    const existingWithImage = await supabase
      .from("categories")
      .select("id, name_en, name_ar, name_tr, slug, display_order, is_active, image_url")
      .eq("id", categoryId)
      .single();

    if (existingWithImage.error && existingWithImage.error.message?.includes("image_url")) {
      const fallbackExist = await supabase
        .from("categories")
        .select("id, name_en, name_ar, name_tr, slug, display_order, is_active")
        .eq("id", categoryId)
        .single();
      existing = fallbackExist.data ? { ...fallbackExist.data, image_url: null } : null;
    } else {
      existing = existingWithImage.data;
    }

    if (!existing) {
      return NextResponse.json(
        { error: "Category not found." },
        { status: 404 }
      );
    }

    const body = await req.json();
    const updateData: Record<string, unknown> = {};

    // Validate name_en if provided
    if (body.name_en !== undefined) {
      const nameEn = typeof body.name_en === "string" ? body.name_en.trim() : "";
      if (!nameEn) {
        return NextResponse.json(
          { error: "English category name is required." },
          { status: 400 }
        );
      }
      updateData.name_en = nameEn;
    }

    // name_ar
    if (body.name_ar !== undefined) {
      updateData.name_ar =
        typeof body.name_ar === "string" && body.name_ar.trim()
          ? body.name_ar.trim()
          : null;
    }

    // name_tr
    if (body.name_tr !== undefined) {
      updateData.name_tr =
        typeof body.name_tr === "string" && body.name_tr.trim()
          ? body.name_tr.trim()
          : null;
    }

    // Validate slug if provided
    if (body.slug !== undefined) {
      const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
      if (!slug || !SLUG_REGEX.test(slug)) {
        return NextResponse.json(
          {
            error:
              "Category slug must contain only lowercase alphanumeric characters and hyphens.",
          },
          { status: 400 }
        );
      }

      // Check for duplicate slug excluding this category
      const { data: duplicateSlug, error: dupErr } = await supabase
        .from("categories")
        .select("id")
        .eq("slug", slug)
        .neq("id", categoryId)
        .maybeSingle();

      if (dupErr) {
        return NextResponse.json(
          { error: "Database error during slug validation." },
          { status: 500 }
        );
      }

      if (duplicateSlug) {
        return NextResponse.json(
          {
            error: `A category with the slug '${slug}' already exists. Please choose a unique slug.`,
          },
          { status: 400 }
        );
      }

      updateData.slug = slug;
    }

    // display_order
    if (body.display_order !== undefined) {
      const order = parseInt(body.display_order, 10);
      if (isNaN(order)) {
        return NextResponse.json(
          { error: "Display order must be an integer." },
          { status: 400 }
        );
      }
      updateData.display_order = order;
    }

    // is_active
    if (body.is_active !== undefined) {
      updateData.is_active = Boolean(body.is_active);
    }

    // image_url
    if (body.image_url !== undefined) {
      updateData.image_url =
        typeof body.image_url === "string" && body.image_url.trim()
          ? body.image_url.trim()
          : null;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: "No valid fields provided for update." },
        { status: 400 }
      );
    }

    // Execute update
    let updated: any = null;
    let updateErr: any = null;

    const primaryUpdate = await supabase
      .from("categories")
      .update(updateData)
      .eq("id", categoryId)
      .select("id, created_at, name_en, name_ar, name_tr, slug, display_order, is_active, image_url")
      .single();

    if (primaryUpdate.error && primaryUpdate.error.message?.includes("image_url")) {
      delete updateData.image_url;
      const fallbackUpdate = await supabase
        .from("categories")
        .update(updateData)
        .eq("id", categoryId)
        .select("id, created_at, name_en, name_ar, name_tr, slug, display_order, is_active")
        .single();
      updated = fallbackUpdate.data ? { ...fallbackUpdate.data, image_url: null } : null;
      updateErr = fallbackUpdate.error;
    } else {
      updated = primaryUpdate.data;
      updateErr = primaryUpdate.error;
    }

    if (updateErr || !updated) {
      console.error("Category update error:", updateErr);
      return NextResponse.json(
        { error: "Failed to update category." },
        { status: 500 }
      );
    }

    // Obsolete cover cleanup if replaced or removed
    if (
      existing.image_url &&
      existing.image_url !== updateData.image_url &&
      typeof existing.image_url === "string" &&
      existing.image_url.includes("/product-images/categories/")
    ) {
      try {
        const { data: otherRefs } = await supabase
          .from("categories")
          .select("id")
          .eq("image_url", existing.image_url)
          .neq("id", categoryId)
          .limit(1);

        if (!otherRefs || otherRefs.length === 0) {
          const parts = existing.image_url.split("/product-images/");
          const pathPart = parts[1];
          if (pathPart && pathPart.startsWith("categories/")) {
            await supabase.storage.from("product-images").remove([pathPart]);
          }
        }
      } catch (cleanupErr) {
        console.warn("Non-blocking obsolete category image cleanup notice:", cleanupErr);
      }
    }

    // Fetch product count
    const { count } = await supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("category_id", categoryId);

    try {
      revalidatePath("/", "page");
      revalidatePath("/categories", "page");
      revalidatePath("/products", "page");
      if (existing.slug) revalidatePath(`/category/${existing.slug}`, "page");
      if (updated.slug && updated.slug !== existing.slug) {
        revalidatePath(`/category/${updated.slug}`, "page");
      }
    } catch (e) {
      console.warn("Revalidation warning:", e);
    }

    return NextResponse.json({
      category: {
        ...updated,
        product_count: count || 0,
      },
      message: "Category updated successfully.",
    });
  } catch (err: unknown) {
    console.error(`Unexpected error in PATCH /api/admin/categories/${id}:`, err);
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}

/**
 * DELETE /api/admin/categories/[id]
 * Deletes category ONLY if product_count === 0.
 * If products exist, rejects deletion and instructs deactivation.
 */
export async function DELETE(
  _req: NextRequest,
  context: RouteContext
): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  const { id } = await context.params;
  const categoryId = parseInt(id, 10);
  if (isNaN(categoryId) || categoryId <= 0) {
    return NextResponse.json(
      { error: "Invalid category ID." },
      { status: 400 }
    );
  }

  try {
    const supabase = await createAdminServerClient();

    // Verify existing category
    let existing: any = null;
    const existWithImage = await supabase
      .from("categories")
      .select("id, name_en, slug, image_url")
      .eq("id", categoryId)
      .single();

    if (existWithImage.error && existWithImage.error.message?.includes("image_url")) {
      const fallbackExist = await supabase
        .from("categories")
        .select("id, name_en, slug")
        .eq("id", categoryId)
        .single();
      existing = fallbackExist.data ? { ...fallbackExist.data, image_url: null } : null;
    } else {
      existing = existWithImage.data;
    }

    if (!existing) {
      return NextResponse.json(
        { error: "Category not found." },
        { status: 404 }
      );
    }

    // SAFETY CHECK: Count assigned products
    const { count, error: countErr } = await supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("category_id", categoryId);

    if (countErr) {
      console.error("Product reference count error:", countErr);
      return NextResponse.json(
        { error: "Failed to verify category product references." },
        { status: 500 }
      );
    }

    if (count && count > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete category '${existing.name_en}' because it has ${count} assigned product(s). To preserve catalog integrity, please deactivate the category instead, or reassign its products first.`,
          product_count: count,
          blocked: true,
        },
        { status: 400 }
      );
    }

    // Safe to delete: zero products reference this category
    const { error: deleteErr } = await supabase
      .from("categories")
      .delete()
      .eq("id", categoryId);

    if (deleteErr) {
      console.error("Category delete error:", deleteErr);
      return NextResponse.json(
        { error: "Failed to delete category." },
        { status: 500 }
      );
    }

    // Clean up storage image if not referenced elsewhere
    if (
      existing?.image_url &&
      typeof existing.image_url === "string" &&
      existing.image_url.includes("/product-images/categories/")
    ) {
      try {
        const { data: otherRefs } = await supabase
          .from("categories")
          .select("id")
          .eq("image_url", existing.image_url)
          .neq("id", categoryId)
          .limit(1);

        if (!otherRefs || otherRefs.length === 0) {
          const parts = existing.image_url.split("/product-images/");
          const pathPart = parts[1];
          if (pathPart && pathPart.startsWith("categories/")) {
            await supabase.storage.from("product-images").remove([pathPart]);
          }
        }
      } catch (cleanupErr) {
        console.warn("Non-blocking category image cleanup on delete:", cleanupErr);
      }
    }

    try {
      revalidatePath("/", "page");
      revalidatePath("/categories", "page");
      revalidatePath("/products", "page");
      if (existing.slug) revalidatePath(`/category/${existing.slug}`, "page");
    } catch (e) {
      console.warn("Revalidation warning:", e);
    }

    return NextResponse.json({
      success: true,
      message: `Category '${existing.name_en}' deleted successfully.`,
    });
  } catch (err: unknown) {
    console.error(`Unexpected error in DELETE /api/admin/categories/${id}:`, err);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
