import { NextRequest, NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type { NewsletterSubscriber } from "@/types/adminInquiries";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/subscribers
 * Retrieves paginated newsletter subscribers with search and sorting.
 */
export async function GET(req: NextRequest): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim().toLowerCase() || "";
    const sort = searchParams.get("sort")?.trim().toLowerCase() || "newest";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "10", 10)));
    const offset = (page - 1) * limit;

    const supabase = await createAdminServerClient();

    let query = supabase
      .from("newsletter_subscribers")
      .select("id, created_at, email", { count: "exact" });

    // Search by email
    if (search) {
      query = query.ilike("email", `%${search}%`);
    }

    // Sort order
    if (sort === "oldest") {
      query = query.order("created_at", { ascending: true });
    } else {
      query = query.order("created_at", { ascending: false });
    }

    query = query.range(offset, offset + limit - 1);

    const { data, count, error } = await query;

    if (error) {
      console.error("Subscribers list query error:", error);
      return NextResponse.json({ error: "Failed to fetch subscribers." }, { status: 500 });
    }

    const total = count || 0;
    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      subscribers: (data || []) as NewsletterSubscriber[],
      pagination: {
        total,
        page,
        limit,
        totalPages,
      },
    });
  } catch (err) {
    console.error("GET /api/admin/subscribers exception:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
