"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { createAdminBrowserClient } from "@/lib/supabaseAuthClient";
import type { VerifiedAdmin } from "@/lib/adminAuth";
import { AdminLanguageProvider, useAdminLanguage } from "./AdminLanguageContext";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";
import AdminMobileNav from "./AdminMobileNav";

interface AdminShellProps {
  admin: VerifiedAdmin;
  children: React.ReactNode;
}

function AdminShellInner({
  admin,
  children,
}: AdminShellProps) {
  const router = useRouter();
  const { t, isRtl } = useAdminLanguage();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      // 1. Browser client signout
      const supabase = createAdminBrowserClient();
      await supabase.auth.signOut();

      // 2. Server route signout to wipe cookies
      await fetch("/api/admin/auth/logout", {
        method: "POST",
      });
    } catch {
      // Continue with redirect regardless of network failures
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  };

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className="fixed inset-0 z-40 bg-[#FFFFF4] text-[#351E28] flex overflow-hidden selection:bg-[#B99558] selection:text-[#FFFFF4]"
    >
      {/* Desktop Sidebar */}
      <AdminSidebar adminEmail={admin.email} />

      {/* Mobile Navigation Drawer */}
      <AdminMobileNav
        isOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        adminEmail={admin.email}
        onLogout={handleLogout}
        loggingOut={loggingOut}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Sticky Header */}
        <AdminHeader
          adminEmail={admin.email}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onLogout={handleLogout}
          loggingOut={loggingOut}
        />

        {/* Scrollable Page Body */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-8 py-8 scrollbar-thin scrollbar-thumb-[#351E28]/10">
          <div className="max-w-7xl mx-auto space-y-8">
            {children}
          </div>

          {/* Admin Shell Footer */}
          <footer className="max-w-7xl mx-auto mt-12 pt-6 pb-4 border-t border-[#351E28]/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#351E28]/50">
            <p>© {new Date().getFullYear()} {t.footer.copyright}</p>
            <p className="text-[11px] font-mono">{t.footer.confidential}</p>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default function AdminShell({ admin, children }: AdminShellProps) {
  return (
    <AdminLanguageProvider>
      <AdminShellInner admin={admin}>{children}</AdminShellInner>
    </AdminLanguageProvider>
  );
}
