import "server-only";
import React from "react";
import { requireAdmin } from "@/lib/adminAuth";
import AdminSectionPlaceholder from "@/components/admin/AdminSectionPlaceholder";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireAdmin();
  return <AdminSectionPlaceholder sectionKey="settings" targetPhase="Phase 6" />;
}
