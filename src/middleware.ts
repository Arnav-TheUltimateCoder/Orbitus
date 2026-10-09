import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_API = new Set(["/api/health"]);

export async function middleware(request: NextRequest) {
  if (
    process.env.NEXT_PUBLIC_MAINTENANCE_MODE === "true" &&
    !request.nextUrl.pathname.startsWith("/maintenance")
  ) {
    return NextResponse.redirect(new URL("/maintenance", request.url));
  }

  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    const isApi = request.nextUrl.pathname.startsWith("/api/");
    const isPublic = PUBLIC_API.has(request.nextUrl.pathname);
    if (isApi && !isPublic && process.env.NEXT_PUBLIC_DEV_MODE !== "true") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    return response;
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isApi = pathname.startsWith("/api/");
  const isPublicApi = PUBLIC_API.has(pathname);
  
  // Public routes that don't require authentication
  const PUBLIC_ROUTES = ["/", "/maintenance", "/forbidden", "/register", "/download"];
  const isAuthRoute = pathname.startsWith("/auth/");
  const isWorkerRoute = pathname === "/OneSignalSDKWorker.js" || pathname.endsWith(".js") || pathname.endsWith(".json");
  const isPublicRoute = PUBLIC_ROUTES.includes(pathname) || isAuthRoute || isWorkerRoute;

  // ==========================================
  // SaaS SUBDOMAIN ROUTING & TENANT DETECTION
  // ==========================================
  const hostname = request.headers.get("host") || "";
  
  // Define your core application domains (where subdomains shouldn't be extracted)
  const rootDomains = ["localhost:3000", "orbitus.local:3000", "orbitus.com", "www.orbitus.com"];
  
  let tenantSlug = null;
  const isRootDomain = rootDomains.includes(hostname);

  if (!isRootDomain) {
    // Extract subdomain: e.g. "greenvalley.orbitus.com" -> "greenvalley"
    // Also handles ports: "greenvalley.localhost:3000" -> "greenvalley"
    const hostParts = hostname.split(".");
    if (hostParts.length >= 2) {
      tenantSlug = hostParts[0]; // Gets the first part as the slug
    }
  }

  // Inject tenant slug into headers for Server/Client components to read
  if (tenantSlug && tenantSlug !== "www" && tenantSlug !== "app") {
    response.headers.set("x-tenant-slug", tenantSlug);
    // Optionally: You could rewrite to a hidden /[tenantSlug] route here if your Next.js app folder supported it
    // return NextResponse.rewrite(new URL(`/${tenantSlug}${pathname}`, request.url));
  }

  // ==========================================
  // AUTHENTICATION & ROUTE GUARDS
  // ==========================================
  
  // SuperAdmin Guard for Platform Routes
  if (pathname.startsWith("/platform") || pathname.startsWith("/api/v1/platform")) {
    if (!user || user.email !== "arnavshesh@gmail.com") {
      // Redirect unauthorized users to a forbidden/403 page
      return NextResponse.redirect(new URL("/forbidden", request.url));
    }
  }

  // Block Beta/Dev Routes in Production
  if (process.env.NODE_ENV === "production") {
    if (pathname.startsWith("/beta") || pathname.startsWith("/loading-preview")) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  const hasDemoCookie = request.cookies.get("orbitus_demo_role")?.value;
  const hasSession = Boolean(user || hasDemoCookie);

  // Expose tenant slug to client if present
  if (tenantSlug) {
    // Setting a cookie makes it easily readable by client-side hooks like useCampusStore
    response.cookies.set("orbitus_tenant_slug", tenantSlug, { path: "/" });
  }

  if (isApi && !isPublicApi && !hasSession) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  // Enforce session for all non-public routes
  if (!isApi && !isPublicRoute && !hasSession) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  // If already logged in, redirect away from login page to dashboard
  if (hasSession && pathname === "/auth/login") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};

