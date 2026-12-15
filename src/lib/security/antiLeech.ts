import { NextResponse, type NextRequest } from "next/server";
import { rateLimit } from "@/lib/api/rateLimit";

const ALLOWED_BROWSER_HOSTS = new Set([
  "orbitus.study",
  "www.orbitus.study",
  "orbitus.com",
  "www.orbitus.com",
  "orbitus.onrender.com",
  "localhost",
  "127.0.0.1",
]);

function isTrustedOrigin(originOrReferer: string): boolean {
  try {
    const parsed = new URL(originOrReferer);
    const host = parsed.hostname.toLowerCase();
    return (
      ALLOWED_BROWSER_HOSTS.has(host) ||
      host.endsWith(".orbitus.study") ||
      host.endsWith(".orbitus.com") ||
      host.endsWith(".localhost")
    );
  } catch {
    return false;
  }
}

/**
 * Blocks cross-site data leeching / hotlinking and bursts of scraping requests.
 */
export function checkAntiLeech(request: NextRequest, pathname: string): NextResponse | null {
  if (!pathname.startsWith("/api/")) return null;

  // Block oversized JSON/API payloads (> 1 MB) to prevent payload-flooding DoS
  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > 1_048_576 && !pathname.startsWith("/api/students/import")) {
    return NextResponse.json(
      { success: false, error: "Payload too large" },
      { status: 413 }
    );
  }

  // Allow external webhooks (Telegram, NPCI/Orbitus) and public health/branding
  if (
    pathname.startsWith("/api/webhooks/") ||
    pathname === "/api/health" ||
    pathname === "/api/public/tenant-branding"
  ) {
    return null;
  }

  // Block cross-site browser requests from unknown 3rd-party domains
  const origin = request.headers.get("origin");
  if (origin && !isTrustedOrigin(origin)) {
    return NextResponse.json(
      { success: false, error: "Forbidden: untrusted origin" },
      { status: 403 }
    );
  }

  const referer = request.headers.get("referer");
  if (!origin && referer && !isTrustedOrigin(referer)) {
    return NextResponse.json(
      { success: false, error: "Forbidden: cross-site leeching blocked" },
      { status: 403 }
    );
  }

  // Adaptive anti-scraping rate limit on sensitive bulk-data endpoints
  const isSensitiveDataRoute =
    pathname.startsWith("/api/students") ||
    pathname.startsWith("/api/accounting") ||
    pathname.startsWith("/api/payments") ||
    pathname.startsWith("/api/reception");

  if (isSensitiveDataRoute) {
    const clientIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";
    const limitCheck = rateLimit(`anti-leech:${clientIp}:${pathname}`, 60, 60_000);
    if (!limitCheck.ok) {
      return NextResponse.json(
        { success: false, error: "Rate limit exceeded. Automated scraping blocked." },
        { status: 429 }
      );
    }
  }

  return null;
}

/**
 * Prevents intermediate proxies, CDNs, or shared browsers from caching school data.
 */
export function applyNoStoreSecurityHeaders(response: NextResponse, pathname: string): NextResponse {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(self), geolocation=(self)");

  if (pathname.startsWith("/api/")) {
    response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
    response.headers.set("Pragma", "no-cache");
  }

  return response;
}
