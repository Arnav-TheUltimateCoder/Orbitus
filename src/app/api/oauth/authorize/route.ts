import { NextRequest, NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api/auth";
import { signOAuthJwt } from "@/lib/oauth/jwt";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const responseType = searchParams.get("response_type");
  const clientId = searchParams.get("client_id");
  const redirectUri = searchParams.get("redirect_uri");
  const state = searchParams.get("state") || "";
  const scope = searchParams.get("scope") || "orbitus:read orbitus:write";
  const codeChallenge = searchParams.get("code_challenge") || "";
  const codeChallengeMethod = searchParams.get("code_challenge_method") || "";
  const resource = searchParams.get("resource") || "";

  if (responseType !== "code" || !clientId || !redirectUri) {
    return NextResponse.json(
      { error: "invalid_request", error_description: "response_type=code, client_id, and redirect_uri are required." },
      { status: 400 }
    );
  }

  let ctx;
  try {
    ctx = await requireApiUser();
  } catch {
    const loginUrl = new URL("/login", req.nextUrl.origin);
    loginUrl.searchParams.set("next", req.nextUrl.pathname + req.nextUrl.search);
    return NextResponse.redirect(loginUrl);
  }

  if (!ctx.schoolId) {
    return NextResponse.json(
      { error: "access_denied", error_description: "User has no active school membership." },
      { status: 403 }
    );
  }

  // Issue a short-lived signed authorization code (5 minutes)
  const code = signOAuthJwt(
    {
      typ: "auth_code",
      client_id: clientId,
      redirect_uri: redirectUri,
      sub: ctx.dbUserId,
      email: ctx.user.email || null,
      school_id: ctx.schoolId,
      roles: ctx.roles,
      is_superadmin: ctx.isSuperAdmin,
      scope,
      code_challenge: codeChallenge,
      code_challenge_method: codeChallengeMethod,
      aud: resource || undefined,
    },
    300
  );

  const callback = new URL(redirectUri);
  callback.searchParams.set("code", code);
  if (state) callback.searchParams.set("state", state);

  return NextResponse.redirect(callback);
}
