import "server-only";
import React from "react";
import { requireAdmin } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import SubscribersTableClient from "@/components/admin/subscribers/SubscribersTableClient";
import type { NewsletterSubscriber } from "@/types/adminInquiries";

export const dynamic = "force-dynamic";

export default async function AdminSubscribersPage() {
  await requireAdmin();

  const supabase = await createAdminServerClient();
  const limit = 10;

  const { data, count, error } = await supabase
    .from("newsletter_subscribers")
    .select("id, created_at, email", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(0, limit - 1);

  if (error) {
    console.error("AdminSubscribersPage query error:", error);
  }

  const subscribers: NewsletterSubscriber[] = (data || []) as NewsletterSubscriber[];
  const total = count || 0;
  const totalPages = Math.ceil(total / limit);

  return (
    <SubscribersTableClient
      initialSubscribers={subscribers}
      initialPagination={{
        total,
        page: 1,
        limit,
        totalPages,
      }}
    />
  );
}
