import "server-only";
import React from "react";
import { requireAdmin } from "@/lib/adminAuth";
import AdminSectionPlaceholder from "@/components/admin/AdminSectionPlaceholder";

export const dynamic = "force-dynamic";

export default async function AdminHeroPage() {
  await requireAdmin();
  return <AdminSectionPlaceholder sectionKey="heroSlides" targetPhase="Phase 5" />;
}
