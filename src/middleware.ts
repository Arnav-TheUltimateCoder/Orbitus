import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { User } from "@supabase/supabase-js";
import { checkAntiLeech, applyNoStoreSecurityHeaders } from "@/lib/security/antiLeech";

const PUBLIC_API = new Set([
  "/api/health",
  "/api/public/tenant-branding",
  "/api/auth/send-otp",
  "/api/auth/verify-otp",
  "/api/webhooks/telegram",
  "/api/institutions/register",
  "/api/institutions/approve",
  "/api/institutions/status",
]);

const SHARED_AUTHENTICATED_ROUTES = [
  "/dashboard",
  "/profile",
  "/settings",
  "/notices",
  "/chat",
  "/workspace",
];

function matchesRouteList(pathname: string, routes: string[]) {
  return routes.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (
    process.env.NEXT_PUBLIC_MAINTENANCE_MODE === "true" &&
    !pathname.startsWith("/maintenance")
  ) {
    return NextResponse.redirect(new URL("/maintenance", request.url));
  }

  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let user: User | null = null;
  let supabaseClient: any = null;

  if (url && key) {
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
      data: { user: verifiedUser },
    } = await supabase.auth.getUser();
    user = verifiedUser;
    supabaseClient = supabase;
  }

  const isApi = pathname.startsWith("/api/");
  const isPublicApi = PUBLIC_API.has(pathname);

  const leechBlock = checkAntiLeech(request, pathname);
  if (leechBlock) {
    return applyNoStoreSecurityHeaders(leechBlock, pathname);
  }

  const PUBLIC_ROUTES = [
    "/",
    "/portals",
    "/safety",
    "/apps",
    "/privacy",
    "/terms",
    "/support",
    "/download",
    "/downloads",
    "/maintenance",
    "/forbidden",
    "/register",
    "/approval-pending",
    "/tenant-status",
  ];
  const isAuthRoute = pathname.startsWith("/auth/");
  const isWorkerRoute =
    pathname === "/OneSignalSDKWorker.js" ||
    pathname.endsWith(".js") ||
    pathname.endsWith(".json");
  const isPublicRoute = PUBLIC_ROUTES.includes(pathname) || isAuthRoute || isWorkerRoute;

  // ==========================================
  // SaaS SUBDOMAIN ROUTING & TENANT DETECTION
  // ==========================================
  const hostname = (request.headers.get("host") || "").toLowerCase();
  const normalizedHost = hostname.replace(/:\d+$/, "");

  const rootDomains = [
    "localhost",
    "orbitus.local",
    "orbitus.com",
    "www.orbitus.com",
    "orbitus.study",
    "www.orbitus.study",
  ];

  let tenantSlug: string | null = null;
  const isRootDomain = rootDomains.includes(normalizedHost);

  if (!isRootDomain) {
    const tenantDomain = normalizedHost.endsWith(".orbitus.study")
      ? ".orbitus.study"
      : normalizedHost.endsWith(".localhost")
        ? ".localhost"
        : normalizedHost.endsWith(".orbitus.com")
          ? ".orbitus.com"
          : null;

    if (tenantDomain) tenantSlug = normalizedHost.slice(0, -tenantDomain.length);
  }

  const fallbackSlug = request.headers.get("x-tenant-slug")?.toLowerCase().trim();
  if (!tenantSlug && fallbackSlug && /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(fallbackSlug)) {
    tenantSlug = fallbackSlug;
  }

  if (
    tenantSlug &&
    tenantSlug !== "www" &&
    tenantSlug !== "app" &&
    !pathname.startsWith("/tenant-status") &&
    !pathname.startsWith("/_next/") &&
    !isWorkerRoute
  ) {
    const tenantHeaders = new Headers(request.headers);
    tenantHeaders.set("x-tenant-slug", tenantSlug);
    const nextResponse = NextResponse.next({ request: { headers: tenantHeaders } });
    response.cookies.getAll().forEach(({ name, value, ...options }) => {
      nextResponse.cookies.set(name, value, options);
    });
    response = nextResponse;
    response.headers.set("x-tenant-slug", tenantSlug);
    response.cookies.set("orbitus_tenant_slug", tenantSlug, { path: "/" });

    if (!isApi && !isAuthRoute) {
      let branding: any = null;
      const backendUrl = process.env.NEXT_PUBLIC_PYTHON_API_URL;

      if (backendUrl) {
        try {
          const brandingResponse = await fetch(
            `${backendUrl.replace(/\/$/, "")}/api/public/tenant-branding?slug=${encodeURIComponent(tenantSlug)}`,
            {
              cache: "no-store",
              headers: { "x-tenant-slug": tenantSlug },
              signal: AbortSignal.timeout(2500),
            }
          );
          if (brandingResponse.ok) {
            branding = await brandingResponse.json();
          }
        } catch {
          branding = null;
        }
      }

      if (!branding && supabaseClient) {
        try {
          const { data: rpcBranding } = await supabaseClient.rpc("get_school_branding_by_slug", {
            p_slug: tenantSlug,
          });
          if (rpcBranding) branding = rpcBranding;
        } catch {
          branding = null;
        }
      }

      if (!branding || branding.status !== "active") {
        const statusUrl = new URL("/tenant-status", request.url);
        statusUrl.searchParams.set("slug", tenantSlug);
        statusUrl.searchParams.set("status", branding?.status || "not_found");
        if (branding?.school_name) statusUrl.searchParams.set("school", branding.school_name);
        if (branding?.theme_accent) statusUrl.searchParams.set("accent", branding.theme_accent);
        if (branding?.logo_url) statusUrl.searchParams.set("logo", branding.logo_url);
        const statusResponse = NextResponse.rewrite(statusUrl, { request: { headers: tenantHeaders } });
        response.cookies.getAll().forEach(({ name, value, ...options }) => {
          statusResponse.cookies.set(name, value, options);
        });
        return statusResponse;
      }
    }
  }

  // ==========================================
  // AUTHENTICATION & ROUTE GUARDS
  // ==========================================

  // SuperAdmin Guard for Platform Routes
  if (pathname.startsWith("/platform") || pathname.startsWith("/api/v1/platform")) {
    if (!user || user.email?.toLowerCase() !== "arnavshesh@gmail.com") {
      if (isApi) {
        return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
      }
      return NextResponse.redirect(new URL("/forbidden", request.url));
    }
  }

  // Block Beta/Dev Routes in Production
  if (process.env.NODE_ENV === "production") {
    if (pathname.startsWith("/beta") || pathname.startsWith("/loading-preview")) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  const isDevSandbox = process.env.NEXT_PUBLIC_DEV_MODE === "true";
  const demoRole = isDevSandbox ? request.cookies.get("orbitus_demo_role")?.value : null;

  if (isApi && !isPublicApi && !user && !demoRole) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  if (!isApi && !isPublicRoute && !user && !demoRole) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  // Role-based page guards for authenticated users (never block /api/* or shared routes)
  if (user && !isApi && !isPublicRoute && user.email?.toLowerCase() !== "arnavshesh@gmail.com") {
    let role =
      (user.app_metadata?.role as string | undefined) ||
      (user.user_metadata?.role as string | undefined) ||
      null;

    if (!role && supabaseClient) {
      try {
        const { data: userRec } = await supabaseClient
          .from("users")
          .select("role")
          .or(`auth_id.eq.${user.id},id.eq.${user.id}`)
          .limit(1)
          .maybeSingle();
        role = userRec?.role || null;
      } catch {}
    }

    const receptionistRoutes = [
      ...SHARED_AUTHENTICATED_ROUTES,
      "/allorbit",
      "/students",
      "/visitors",
      "/appointments",
      "/vault",
      "/directory",
    ];
    const admissionsRoutes = [
      ...SHARED_AUTHENTICATED_ROUTES,
      "/allorbit",
      "/students",
      "/appointments",
      "/vault",
      "/directory",
    ];
    const accountantRoutes = [
      ...SHARED_AUTHENTICATED_ROUTES,
      "/allorbit",
      "/accounting",
      "/fees",
      "/reports",
      "/manage",
      "/directory",
    ];

    if (role === "receptionist" && !matchesRouteList(pathname, receptionistRoutes)) {
      return NextResponse.redirect(new URL("/forbidden", request.url));
    }

    if (role === "admissions_officer" && !matchesRouteList(pathname, admissionsRoutes)) {
      return NextResponse.redirect(new URL("/forbidden", request.url));
    }

    if (role === "accountant" && !matchesRouteList(pathname, accountantRoutes)) {
      return NextResponse.redirect(new URL("/forbidden", request.url));
    }

    const teacherRoutes = [
      ...SHARED_AUTHENTICATED_ROUTES,
      "/allorbit",
      "/ai",
      "/vault",
      "/students",
      "/academics",
      "/assignments",
      "/attendance",
      "/classes",
      "/exam-maker",
      "/incidents",
      "/ptm",
      "/resources",
      "/substitutes",
      "/directory",
    ];
    const studentRoutes = [
      ...SHARED_AUTHENTICATED_ROUTES,
      "/ai",
      "/study",
      "/vault",
      "/academics",
      "/assignments",
      "/attendance",
      "/canteen",
      "/clubs",
      "/fees",
      "/houses",
      "/lost-found",
      "/permission-slips",
      "/resources",
      "/safety",
    ];

    if (role === "teacher" && !matchesRouteList(pathname, teacherRoutes)) {
      return NextResponse.redirect(new URL("/forbidden", request.url));
    }

    if (role === "student" && !matchesRouteList(pathname, studentRoutes)) {
      return NextResponse.redirect(new URL("/forbidden", request.url));
    }

    if (
      role === "parent" &&
      (pathname.startsWith("/accounting") ||
        pathname.startsWith("/visitors") ||
        pathname.startsWith("/appointments") ||
        pathname.startsWith("/students") ||
        pathname.startsWith("/directory"))
    ) {
      return NextResponse.redirect(new URL("/forbidden", request.url));
    }
  }

  // ==========================================
  // CENTRAL LICENSE & ACCESS GUARD
  // ==========================================
  if (user && supabaseClient && !isPublicRoute && !pathname.startsWith("/forbidden")) {
    try {
      const deviceFingerprint =
        request.headers.get("x-device-fingerprint") ||
        request.headers.get("user-agent") ||
        "orbitus-web-client";
      const clientIp =
        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        request.headers.get("x-real-ip") ||
        null;

      const rpcClient =
        typeof (supabaseClient as any).schema === "function"
          ? (supabaseClient as any).schema("control_plane")
          : supabaseClient;

      let licenseCheck: any = null;
      let rpcError: any = null;

      try {
        const res = await rpcClient.rpc("verify_access", {
          p_email: user.email,
          p_app_id: "orbitus",
          p_device_fingerprint: deviceFingerprint.slice(0, 128),
          p_endpoint: pathname,
          p_ip: clientIp,
        });
        licenseCheck = res.data;
        rpcError = res.error;
      } catch (err) {
        rpcError = err;
      }

      if (rpcError && typeof (supabaseClient as any).rpc === "function") {
        try {
          const fallback = await (supabaseClient as any).rpc("verify_access", {
            p_email: user.email,
            p_app_id: "orbitus",
            p_device_fingerprint: deviceFingerprint.slice(0, 128),
            p_endpoint: pathname,
            p_ip: clientIp,
          });
          if (!fallback.error) {
            licenseCheck = fallback.data;
            rpcError = null;
          }
        } catch {
          // Keep existing rpcError
        }
      }

      if (!rpcError && licenseCheck && licenseCheck.allowed === false) {
        if (isApi) {
          return NextResponse.json(
            {
              success: false,
              error: "License access denied",
              reason: licenseCheck.reason,
              plan: licenseCheck.plan,
            },
            { status: 403 }
          );
        }
        const redirectUrl = new URL("/forbidden", request.url);
        redirectUrl.searchParams.set("reason", licenseCheck.reason || "unpaid_user");
        return NextResponse.redirect(redirectUrl);
      }
    } catch (guardErr) {
      console.warn("[Access Guard Warning]", guardErr);
    }
  }

  if (user && pathname === "/auth/login") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return applyNoStoreSecurityHeaders(response, pathname);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
