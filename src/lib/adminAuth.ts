import "server-only";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { createAdminServerClient } from "./supabaseAuthServer";

export interface VerifiedAdmin {
  id: string;
  email: string | null;
  role: "admin";
}

/**
 * Extracts and verifies the admin identity from Supabase Auth.
 * Uses trusted `getClaims()` and/or `getUser()` verification.
 * Only trusts `app_metadata.role === 'admin'`.
 * NEVER trusts `user_metadata`.
 * NEVER uses the service-role client.
 */
async function verifyAdminIdentity(): Promise<
  | { status: "authenticated_admin"; admin: VerifiedAdmin }
  | { status: "authenticated_non_admin"; userId: string }
  | { status: "unauthenticated" }
> {
  const supabase = await createAdminServerClient();

  // 1. First attempt verification using getClaims()
  try {
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();

    if (!claimsError && claimsData?.claims) {
      const claims = claimsData.claims;
      const appMeta = claims.app_metadata as Record<string, unknown> | undefined;

      if (appMeta?.role === "admin") {
        return {
          status: "authenticated_admin",
          admin: {
            id: typeof claims.sub === "string" ? claims.sub : "",
            email: typeof claims.email === "string" ? claims.email : null,
            role: "admin",
          },
        };
      } else {
        return {
          status: "authenticated_non_admin",
          userId: typeof claims.sub === "string" ? claims.sub : "",
        };
      }
    }
  } catch {
    // Fall back to getUser() verification
  }

  // 2. Secondary verification via Supabase Auth server: getUser()
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError || !userData?.user) {
    return { status: "unauthenticated" };
  }

  const user = userData.user;
  const appRole = user.app_metadata?.role;

  if (appRole === "admin") {
    return {
      status: "authenticated_admin",
      admin: {
        id: user.id,
        email: user.email ?? null,
        role: "admin",
      },
    };
  }

  return {
    status: "authenticated_non_admin",
    userId: user.id,
  };
}

/**
 * Server-side guard for protected Admin pages and Server Components.
 * Redirects unauthenticated users to `/admin/login`.
 * Redirects authenticated non-admin users to `/admin/login?error=forbidden`.
 */
export async function requireAdmin(): Promise<VerifiedAdmin> {
  const result = await verifyAdminIdentity();

  if (result.status === "unauthenticated") {
    redirect("/admin/login");
  }

  if (result.status === "authenticated_non_admin") {
    redirect("/admin/login?error=forbidden");
  }

  return result.admin;
}

/**
 * Server-side guard for Admin API Route Handlers.
 * Returns { admin: VerifiedAdmin } on success, or { errorResponse: NextResponse } on 401/403 failure.
 */
export async function verifyAdminApi(): Promise<
  { admin: VerifiedAdmin; errorResponse?: never } | { admin?: never; errorResponse: NextResponse }
> {
  const result = await verifyAdminIdentity();

  if (result.status === "unauthenticated") {
    return {
      errorResponse: NextResponse.json(
        { error: "Authentication required. Please sign in to access this resource." },
        { status: 401 }
      ),
    };
  }

  if (result.status === "authenticated_non_admin") {
    return {
      errorResponse: NextResponse.json(
        { error: "Forbidden. Administrative privileges are required." },
        { status: 403 }
      ),
    };
  }

  return { admin: result.admin };
}
