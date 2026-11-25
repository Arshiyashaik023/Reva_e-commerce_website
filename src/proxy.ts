import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

/**
 * Next.js 16 Request Interception Proxy.
 * Protects administrative routes and synchronizes Supabase session cookies.
 *
 * NOTE: The proxy serves as the first line of defense; protected Server Components
 * and API route handlers also enforce server-side validation via `requireAdmin()`.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Intercept only administrative paths.
  if (!pathname.startsWith("/admin") && !pathname.startsWith("/api/admin")) {
    return NextResponse.next();
  }

  // Allow the logout endpoint so any session can be safely terminated
  if (pathname === "/api/admin/auth/logout") {
    return NextResponse.next();
  }

  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !anonKey) {
    return supabaseResponse;
  }

  // 1. Initialize Supabase SSR client attached to request/response cookies
  const supabase = createServerClient(supabaseUrl, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  // 2. Perform verified session and claim inspection
  let isAuthenticated = false;
  let isAdmin = false;

  try {
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();

    if (!claimsError && claimsData?.claims) {
      isAuthenticated = true;
      const appMeta = claimsData.claims.app_metadata as Record<string, unknown> | undefined;
      isAdmin = appMeta?.role === "admin";
    } else {
      // Secondary verification via Auth server endpoint
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (!userError && userData?.user) {
        isAuthenticated = true;
        isAdmin = userData.user.app_metadata?.role === "admin";
      }
    }
  } catch {
    isAuthenticated = false;
    isAdmin = false;
  }

  // Helper to preserve Set-Cookie headers on redirects
  const redirectWithCookies = (destinationUrl: URL): NextResponse => {
    const redirectResponse = NextResponse.redirect(destinationUrl);
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie.name, cookie.value, cookie);
    });
    return redirectResponse;
  };

  // 3. Handle /admin/login
  if (pathname === "/admin/login") {
    // If already authenticated with verified admin claim, redirect straight to dashboard
    if (isAuthenticated && isAdmin) {
      return redirectWithCookies(new URL("/admin", request.url));
    }
    // Allow access to login form
    return supabaseResponse;
  }

  // 4. Handle protected /api/admin/* endpoints
  if (pathname.startsWith("/api/admin")) {
    if (!isAuthenticated) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in to access this resource." },
        { status: 401 }
      );
    }
    if (!isAdmin) {
      return NextResponse.json(
        { error: "Forbidden. Administrative privileges required." },
        { status: 403 }
      );
    }
    return supabaseResponse;
  }

  // 5. Handle protected /admin and subroutes
  if (!isAuthenticated) {
    const loginUrl = new URL("/admin/login", request.url);
    return redirectWithCookies(loginUrl);
  }

  if (!isAdmin) {
    const forbiddenUrl = new URL("/admin/login", request.url);
    forbiddenUrl.searchParams.set("error", "forbidden");
    return redirectWithCookies(forbiddenUrl);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
  ],
};
