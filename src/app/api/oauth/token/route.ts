import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { client_id, client_secret, code, grant_type } = body;

    if (grant_type !== "authorization_code" || !code) {
      return NextResponse.json({ error: "invalid_grant" }, { status: 400 });
    }

    // Verify client credentials and auth code in DB here.
    // MOCK RESPONSE
    
    return NextResponse.json({
      access_token: "mock_jwt_access_token_123",
      token_type: "Bearer",
      expires_in: 3600,
      scope: "read:deadlines read:syllabus",
      student_id: "mock_student_id"
    });
    
  } catch (error) {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
