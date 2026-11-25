"use client";

import React, { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, Eye, EyeOff, ShieldCheck, AlertCircle } from "lucide-react";
import { createAdminBrowserClient } from "@/lib/supabaseAuthClient";

type AdminLang = "en" | "ar";

const content = {
  en: {
    brandSubtitle: "MODEST LUXURY & EDITORIAL FASHION",
    portalTitle: "Administrative Portal",
    portalDesc: "Enter your verified administrator credentials to access store controls.",
    emailLabel: "Email Address",
    emailPlaceholder: "admin@revamodesty.com",
    passwordLabel: "Password",
    passwordPlaceholder: "••••••••••••",
    signInBtn: "Sign In to Portal",
    signingIn: "Verifying credentials...",
    invalidCreds: "Invalid email or password. Please try again.",
    forbiddenMsg: "Access denied. This account does not possess administrative privileges.",
    genericError: "An unexpected error occurred during authentication. Please retry.",
    securityNotice: "Protected administrative area. All access attempts are authenticated and monitored.",
    backToStore: "Return to Storefront",
  },
  ar: {
    brandSubtitle: "الأزياء الفاخرة المحتشمة والتحريرية",
    portalTitle: "بوابة الإدارة المركزية",
    portalDesc: "أدخل بيانات اعتماد المسؤول للوصول إلى لوحة التحكم.",
    emailLabel: "البريد الإلكتروني",
    emailPlaceholder: "admin@revamodesty.com",
    passwordLabel: "كلمة المرور",
    passwordPlaceholder: "••••••••••••",
    signInBtn: "تسجيل الدخول إلى البوابة",
    signingIn: "جارٍ التحقق من بيانات الاعتماد...",
    invalidCreds: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
    forbiddenMsg: "تم رفض الوصول. هذا الحساب لا يملك صلاحيات المسؤول المعتمدة.",
    genericError: "حدث خطأ غير متوقع أثناء المصادقة. يُرجى المحاولة مرة أخرى.",
    securityNotice: "منطقة إدارية محمية. تخضع جميع محاولات الوصول للتحقق والمراقبة.",
    backToStore: "العودة إلى المتجر",
  },
};

export default function AdminLoginPage() {
  const router = useRouter();
  const [, startTransition] = useTransition();

  const [lang, setLang] = useState<AdminLang>("en");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Initialize language from localStorage and check query params for redirect errors
  useEffect(() => {
    const saved = localStorage.getItem("reva_admin_lang") as AdminLang | null;
    if (saved === "ar" || saved === "en") {
      setLang(saved);
    }

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const err = params.get("error");
      if (err === "forbidden") {
        setErrorMessage(content[saved === "ar" ? "ar" : "en"].forbiddenMsg);
      }
    }
  }, []);

  const toggleLanguage = (target: AdminLang) => {
    setLang(target);
    localStorage.setItem("reva_admin_lang", target);
    if (errorMessage) {
      setErrorMessage(content[target].forbiddenMsg);
    }
  };

  const t = content[lang];
  const isRtl = lang === "ar";

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setErrorMessage(t.invalidCreds);
      return;
    }

    setLoading(true);

    try {
      const supabase = createAdminBrowserClient();

      // 1. Authenticate with Supabase Auth
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error || !data.user) {
        setErrorMessage(t.invalidCreds);
        setLoading(false);
        return;
      }

      // 2. Authorize: verify app_metadata.role is strictly 'admin'
      const appRole = data.user.app_metadata?.role;

      if (appRole !== "admin") {
        // Sign out immediately if non-admin tries to log in
        await supabase.auth.signOut();
        setErrorMessage(t.forbiddenMsg);
        setLoading(false);
        return;
      }

      // 3. Successful admin verification -> Navigate to admin home
      startTransition(() => {
        router.push("/admin");
        router.refresh();
      });
    } catch {
      setErrorMessage(t.genericError);
      setLoading(false);
    }
  };

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className={`min-h-screen bg-[#FFFFF4] text-[#351E28] flex flex-col justify-between selection:bg-[#B99558] selection:text-[#FFFFF4] ${
        isRtl ? "font-arabic" : "font-sans"
      }`}
    >
      {/* Top Bar with Language Selector */}
      <header className="w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-serif text-2xl tracking-[0.25em] font-semibold text-[#351E28]">
            REVA
          </span>
          <span className="text-[10px] tracking-widest uppercase px-2 py-0.5 rounded bg-[#351E28]/5 text-[#351E28]/70 border border-[#351E28]/10">
            Admin
          </span>
        </div>

        {/* English / Arabic Toggle */}
        <div className="flex items-center bg-[#351E28]/5 rounded-full p-1 border border-[#351E28]/10 text-xs">
          <button
            type="button"
            onClick={() => toggleLanguage("en")}
            className={`px-3 py-1 rounded-full transition-all ${
              lang === "en"
                ? "bg-[#351E28] text-[#FFFFF4] font-medium shadow-sm"
                : "text-[#351E28]/70 hover:text-[#351E28]"
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => toggleLanguage("ar")}
            className={`px-3 py-1 rounded-full font-arabic transition-all ${
              lang === "ar"
                ? "bg-[#351E28] text-[#FFFFF4] font-medium shadow-sm"
                : "text-[#351E28]/70 hover:text-[#351E28]"
            }`}
          >
            العربية
          </button>
        </div>
      </header>

      {/* Main Login Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">
          {/* Card Container */}
          <div className="bg-white border border-[#351E28]/10 rounded-2xl p-8 sm:p-10 shadow-[0_8px_30px_rgb(53,30,40,0.04)]">
            {/* Header / Brand */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#B99558]/10 text-[#B99558] mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h1 className="font-serif text-3xl font-semibold tracking-wide text-[#351E28] mb-2">
                {t.portalTitle}
              </h1>
              <p className="text-xs text-[#351E28]/60 uppercase tracking-widest font-medium mb-3">
                {t.brandSubtitle}
              </p>
              <p className="text-sm text-[#351E28]/70 leading-relaxed">
                {t.portalDesc}
              </p>
            </div>

            {/* Error Banner */}
            {errorMessage && (
              <div
                role="alert"
                aria-live="assertive"
                className="mb-6 p-4 rounded-xl bg-red-50/80 border border-red-200/60 text-red-800 text-xs flex items-start gap-3"
              >
                <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
                <span className="leading-relaxed font-medium">{errorMessage}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-5">
              {/* Email Field */}
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#351E28]/80 mb-2"
                >
                  {t.emailLabel}
                </label>
                <div className="relative">
                  <div className={`absolute inset-y-0 ${isRtl ? "right-3" : "left-3"} flex items-center pointer-events-none text-[#351E28]/40`}>
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    id="admin-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.emailPlaceholder}
                    disabled={loading}
                    className={`w-full bg-[#FFFFF4]/60 border border-[#351E28]/15 rounded-xl py-3 text-sm text-[#351E28] placeholder-[#351E28]/35 transition-all focus:outline-none focus:border-[#B99558] focus:ring-1 focus:ring-[#B99558] focus:bg-white disabled:opacity-50 ${
                      isRtl ? "pr-10 pl-3" : "pl-10 pr-3"
                    }`}
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#351E28]/80 mb-2"
                >
                  {t.passwordLabel}
                </label>
                <div className="relative">
                  <div className={`absolute inset-y-0 ${isRtl ? "right-3" : "left-3"} flex items-center pointer-events-none text-[#351E28]/40`}>
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="admin-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.passwordPlaceholder}
                    disabled={loading}
                    className={`w-full bg-[#FFFFF4]/60 border border-[#351E28]/15 rounded-xl py-3 text-sm text-[#351E28] placeholder-[#351E28]/35 transition-all focus:outline-none focus:border-[#B99558] focus:ring-1 focus:ring-[#B99558] focus:bg-white disabled:opacity-50 ${
                      isRtl ? "pr-10 pl-10" : "pl-10 pr-10"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                    className={`absolute inset-y-0 ${isRtl ? "left-3" : "right-3"} flex items-center text-[#351E28]/40 hover:text-[#351E28] transition-colors`}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#351E28] text-[#FFFFF4] hover:bg-[#351E28]/90 font-medium py-3.5 px-4 rounded-xl text-sm tracking-wider uppercase transition-all duration-200 flex items-center justify-center gap-2 shadow-sm disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed hover:shadow-md"
              >
                {loading ? (
                  <>
                    <svg
                      className="animate-spin h-4 w-4 text-[#FFFFF4]"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    <span>{t.signingIn}</span>
                  </>
                ) : (
                  <span>{t.signInBtn}</span>
                )}
              </button>
            </form>

            {/* Security Notice */}
            <div className="mt-8 pt-6 border-t border-[#351E28]/10 text-center">
              <p className="text-[11px] text-[#351E28]/50 leading-relaxed">
                {t.securityNotice}
              </p>
            </div>
          </div>

          {/* Return to storefront link */}
          <div className="text-center mt-6">
            <a
              href="/"
              className="text-xs text-[#351E28]/60 hover:text-[#B99558] transition-colors underline-offset-4 hover:underline"
            >
              ← {t.backToStore}
            </a>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-6xl mx-auto px-6 py-6 text-center text-xs text-[#351E28]/40 border-t border-[#351E28]/5">
        © {new Date().getFullYear()} REVA Haute Couture. All rights reserved.
      </footer>
    </div>
  );
}
