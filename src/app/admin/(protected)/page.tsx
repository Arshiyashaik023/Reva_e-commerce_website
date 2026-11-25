import "server-only";
import React from "react";
import { requireAdmin } from "@/lib/adminAuth";
import { CheckCircle2, ShieldCheck, Key, Lock, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  const admin = await requireAdmin();

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Success Banner */}
      <div className="bg-white border border-[#351E28]/10 rounded-2xl p-8 sm:p-10 shadow-[0_4px_20px_rgb(53,30,40,0.03)] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#B99558]/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 mb-6">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100/60 text-emerald-800 text-xs font-semibold uppercase tracking-wider mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Phase 1 Verified</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-wide text-[#351E28]">
              Admin authentication successful
            </h1>
            <p className="font-arabic text-lg text-[#351E28]/70 mt-1">
              تمت مصادقة المسؤول بنجاح
            </p>
          </div>
        </div>

        <p className="text-sm text-[#351E28]/80 max-w-2xl leading-relaxed">
          Welcome to the REVA administrative gateway. Your session has been cryptographically verified against Supabase Auth using SSR cookie synchronization and trusted role enforcement.
        </p>
      </div>

      {/* Verified Claims Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Identity Card */}
        <div className="bg-white border border-[#351E28]/10 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-[#351E28]/5 text-[#351E28] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-[#B99558]" />
            </div>
            <div>
              <h2 className="text-xs uppercase tracking-wider font-semibold text-[#351E28]/60">
                Verified Admin Email
              </h2>
              <p className="text-sm font-medium text-[#351E28] truncate">
                {admin.email || "Unknown"}
              </p>
            </div>
          </div>
          <div className="text-[11px] text-[#351E28]/50 border-t border-[#351E28]/5 pt-3">
            Authenticated via Supabase Auth SSR
          </div>
        </div>

        {/* Trusted Claim Card */}
        <div className="bg-white border border-[#351E28]/10 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-[#351E28]/5 text-[#351E28] flex items-center justify-center">
              <Key className="w-5 h-5 text-[#B99558]" />
            </div>
            <div>
              <h2 className="text-xs uppercase tracking-wider font-semibold text-[#351E28]/60">
                Trusted Role Claim
              </h2>
              <p className="text-sm font-semibold text-[#351E28] font-mono">
                app_metadata.role = "{admin.role}"
              </p>
            </div>
          </div>
          <div className="text-[11px] text-[#351E28]/50 border-t border-[#351E28]/5 pt-3">
            Verified on Next.js server & proxy
          </div>
        </div>

        {/* Security Boundary Card */}
        <div className="bg-white border border-[#351E28]/10 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-[#351E28]/5 text-[#351E28] flex items-center justify-center">
              <Lock className="w-5 h-5 text-[#B99558]" />
            </div>
            <div>
              <h2 className="text-xs uppercase tracking-wider font-semibold text-[#351E28]/60">
                Security Perimeter
              </h2>
              <p className="text-sm font-medium text-[#351E28]">
                Edge Proxy + Server Auth
              </p>
            </div>
          </div>
          <div className="text-[11px] text-[#351E28]/50 border-t border-[#351E28]/5 pt-3">
            `src/proxy.ts` + `requireAdmin()` active
          </div>
        </div>
      </div>

      {/* Next Step Information Card */}
      <div className="bg-white border border-[#351E28]/10 rounded-2xl p-8 shadow-xs">
        <h3 className="font-serif text-xl font-semibold text-[#351E28] mb-3">
          Phase 1 Foundation Complete
        </h3>
        <p className="text-sm text-[#351E28]/70 leading-relaxed mb-6">
          The security and authentication architecture is now in place. All administrative routes are protected at the proxy level and verified within Server Components. Sensitive server operations remain strictly isolated from client exposure.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-[#FFFFF4] border border-[#351E28]/10 flex items-start gap-3">
            <ArrowRight className="w-4 h-4 text-[#B99558] shrink-0 mt-0.5" />
            <div>
              <strong className="block text-[#351E28] mb-1 font-semibold">
                Phase 2: Orders & KPIs
              </strong>
              <span className="text-[#351E28]/60 leading-relaxed">
                Live order tracking, status transitions (pending, shipped, delivered), payment status, and admin notes.
              </span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#FFFFF4] border border-[#351E28]/10 flex items-start gap-3">
            <ArrowRight className="w-4 h-4 text-[#B99558] shrink-0 mt-0.5" />
            <div>
              <strong className="block text-[#351E28] mb-1 font-semibold">
                Phase 3: Catalog & Inventory
              </strong>
              <span className="text-[#351E28]/60 leading-relaxed">
                Product creation and editing, variant management, stock synchronization, and Supabase Storage image uploads.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
