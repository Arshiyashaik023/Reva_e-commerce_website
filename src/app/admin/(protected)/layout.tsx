import "server-only";
import React from "react";
import { requireAdmin } from "@/lib/adminAuth";
import AdminShell from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Server-side guard: validates JWT session and ensures app_metadata.role === 'admin'
  const admin = await requireAdmin();

  return <AdminShell admin={admin}>{children}</AdminShell>;
}
