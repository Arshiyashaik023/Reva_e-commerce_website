import "server-only";
import React from "react";
import { requireAdmin } from "@/lib/adminAuth";
import CategoryFormClient from "@/components/admin/categories/CategoryFormClient";

export const dynamic = "force-dynamic";

export default async function AdminNewCategoryPage() {
  // 1. Strict server-side admin identity verification
  await requireAdmin();

  return <CategoryFormClient mode="create" />;
}
