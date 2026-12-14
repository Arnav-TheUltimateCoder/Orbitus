import { NextRequest, NextResponse } from "next/server";
import { verifyOAuthJwt, signOAuthJwt, verifyPkceS256 } from "@/lib/oauth/jwt";

async function parseTokenRequest(req: NextRequest): Promise<Record<string, string>> {
  const contentType = req.headers.get("content-type") || "";
  if (contentType.includes("application/x-www-form-urlencoded")) {
    const text = await req.text();
    const params = new URLSearchParams(text);
    const out: Record<string, string> = {};
    params.forEach((v, k) => {
      out[k] = v;
    });
    return out;
  }
  return await req.json();
}

export async function POST(request: NextRequest) {
  try {
    const body = await parseTokenRequest(request);
    const { grant_type, code, redirect_uri, code_verifier, refresh_token } = body;

    if (grant_type === "authorization_code") {
      if (!code) {
        return NextResponse.json({ error: "invalid_request", error_description: "Missing code" }, { status: 400 });
      }

      const claims = verifyOAuthJwt(code);
      if (!claims || claims.typ !== "auth_code") {
        return NextResponse.json({ error: "invalid_grant", error_description: "Invalid or expired authorization code" }, { status: 400 });
      }

      if (claims.redirect_uri && redirect_uri && claims.redirect_uri !== redirect_uri) {
        return NextResponse.json({ error: "invalid_grant", error_description: "redirect_uri mismatch" }, { status: 400 });
      }

      if (claims.code_challenge) {
        if (!code_verifier || !verifyPkceS256(code_verifier, claims.code_challenge)) {
          return NextResponse.json({ error: "invalid_grant", error_description: "PKCE verification failed" }, { status: 400 });
        }
      }

      const accessPayload = {
        typ: "access_token",
        sub: claims.sub,
        email: claims.email,
        school_id: claims.school_id,
        roles: claims.roles || [],
        is_superadmin: Boolean(claims.is_superadmin),
        scope: claims.scope || "orbitus:read orbitus:write",
        aud: claims.aud,
      };

      const accessToken = signOAuthJwt(accessPayload, 3600);
      const nextRefreshToken = signOAuthJwt({ ...accessPayload, typ: "refresh_token" }, 86400 * 30);

      return NextResponse.json({
        access_token: accessToken,
        token_type: "Bearer",
        expires_in: 3600,
        refresh_token: nextRefreshToken,
        scope: accessPayload.scope,
        school_id: claims.school_id,
      });
    }

    if (grant_type === "refresh_token") {
      if (!refresh_token) {
        return NextResponse.json({ error: "invalid_request", error_description: "Missing refresh_token" }, { status: 400 });
      }
      const claims = verifyOAuthJwt(refresh_token);
      if (!claims || claims.typ !== "refresh_token") {
        return NextResponse.json({ error: "invalid_grant", error_description: "Invalid or expired refresh_token" }, { status: 400 });
      }

      const accessPayload = {
        typ: "access_token",
        sub: claims.sub,
        email: claims.email,
        school_id: claims.school_id,
        roles: claims.roles || [],
        is_superadmin: Boolean(claims.is_superadmin),
        scope: claims.scope || "orbitus:read orbitus:write",
        aud: claims.aud,
      };

      const accessToken = signOAuthJwt(accessPayload, 3600);
      return NextResponse.json({
        access_token: accessToken,
        token_type: "Bearer",
        expires_in: 3600,
        scope: accessPayload.scope,
        school_id: claims.school_id,
      });
    }

    return NextResponse.json({ error: "unsupported_grant_type" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json(
      { error: "server_error", error_description: err?.message || "OAuth token error" },
      { status: 500 }
    );
  }
}
