import "server-only";
import React from "react";
import { requireAdmin } from "@/lib/adminAuth";
import DashboardClient from "@/components/admin/dashboard/DashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  await requireAdmin();

  return <DashboardClient />;
}
