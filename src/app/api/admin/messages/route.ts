import { NextRequest, NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import type { ContactMessage, ContactMessageStatus } from "@/types/adminInquiries";

export const dynamic = "force-dynamic";

const VALID_STATUSES: ContactMessageStatus[] = ["new", "read", "replied", "archived"];

/**
 * GET /api/admin/messages
 * Retrieves paginated contact messages with optional search, status filtering, and sorting.
 */
export async function GET(req: NextRequest): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim().toLowerCase() || "";
    const status = searchParams.get("status")?.trim().toLowerCase() || "all";
    const sort = searchParams.get("sort")?.trim().toLowerCase() || "newest";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "10", 10)));
    const offset = (page - 1) * limit;

    const supabase = await createAdminServerClient();

    // 1. Fetch total counts across statuses
    const { data: allStatuses, error: countErr } = await supabase
      .from("contact_messages")
      .select("status");

    if (countErr) {
      console.error("Count fetch error:", countErr);
      return NextResponse.json({ error: "Failed to load messages." }, { status: 500 });
    }

    const counts = {
      all: allStatuses?.length || 0,
      new: allStatuses?.filter((m) => m.status === "new").length || 0,
      read: allStatuses?.filter((m) => m.status === "read").length || 0,
      replied: allStatuses?.filter((m) => m.status === "replied").length || 0,
      archived: allStatuses?.filter((m) => m.status === "archived").length || 0,
    };

    // 2. Build filtered query
    let query = supabase
      .from("contact_messages")
      .select("id, created_at, name, email, subject, message, status", { count: "exact" });

    // Status filter
    if (status !== "all" && VALID_STATUSES.includes(status as ContactMessageStatus)) {
      query = query.eq("status", status);
    }

    // Search filter (name, email, subject)
    if (search) {
      query = query.or(
        `name.ilike.%${search}%,email.ilike.%${search}%,subject.ilike.%${search}%`
      );
    }

    // Sorting
    if (sort === "oldest") {
      query = query.order("created_at", { ascending: true });
    } else {
      query = query.order("created_at", { ascending: false });
    }

    // Pagination
    query = query.range(offset, offset + limit - 1);

    const { data, count, error } = await query;

    if (error) {
      console.error("Messages list error:", error);
      return NextResponse.json({ error: "Failed to fetch messages." }, { status: 500 });
    }

    const total = count || 0;
    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      messages: (data || []) as ContactMessage[],
      pagination: {
        total,
        page,
        limit,
        totalPages,
      },
      counts,
    });
  } catch (err) {
    console.error("GET /api/admin/messages exception:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
