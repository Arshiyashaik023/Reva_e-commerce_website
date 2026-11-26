import "server-only";
import React from "react";
import { requireAdmin } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";
import MessagesTableClient from "@/components/admin/messages/MessagesTableClient";
import type { ContactMessage } from "@/types/adminInquiries";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  await requireAdmin();

  const supabase = await createAdminServerClient();

  // 1. Initial counts
  const { data: allStatuses } = await supabase
    .from("contact_messages")
    .select("status");

  const counts = {
    all: allStatuses?.length || 0,
    new: allStatuses?.filter((m) => m.status === "new").length || 0,
    read: allStatuses?.filter((m) => m.status === "read").length || 0,
    replied: allStatuses?.filter((m) => m.status === "replied").length || 0,
    archived: allStatuses?.filter((m) => m.status === "archived").length || 0,
  };

  // 2. Initial messages page 1
  const limit = 10;
  const { data, count, error } = await supabase
    .from("contact_messages")
    .select("id, created_at, name, email, subject, message, status", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(0, limit - 1);

  if (error) {
    console.error("AdminMessagesPage query error:", error);
  }

  const messages: ContactMessage[] = (data || []) as ContactMessage[];
  const total = count || 0;
  const totalPages = Math.ceil(total / limit);

  return (
    <MessagesTableClient
      initialMessages={messages}
      initialPagination={{
        total,
        page: 1,
        limit,
        totalPages,
      }}
      initialCounts={counts}
    />
  );
}
