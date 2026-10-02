import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const client_id = searchParams.get("client_id");
  const redirect_uri = searchParams.get("redirect_uri");
  const response_type = searchParams.get("response_type");

  if (!client_id || !redirect_uri || response_type !== "code") {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  // MOCK FLOW: In production, we'd check if user is logged in, show consent UI, then generate auth_code.
  // For now, we instantly approve and redirect back with a mock auth code.
  
  const mockAuthCode = "orbitus_auth_code_" + Math.random().toString(36).substring(7);
  
  const callbackUrl = new URL(redirect_uri);
  callbackUrl.searchParams.set("code", mockAuthCode);
  
  return NextResponse.redirect(callbackUrl);
}
