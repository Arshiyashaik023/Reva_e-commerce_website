import "server-only";
import React from "react";
import { requireAdmin } from "@/lib/adminAuth";
import StoreSettingsClient from "@/components/admin/settings/StoreSettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminStoreSettingsPage() {
  await requireAdmin();
  return <StoreSettingsClient />;
}
