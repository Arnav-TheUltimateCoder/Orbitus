import { NextRequest, NextResponse } from "next/server";
import { verifyAuth } from "@/lib/api-auth";

/**
 * GET /api/auth/me
 * Returns the authenticated user's Orbitus profile.
 * Used by the frontend to verify session and load user context.
 */
export async function GET(request: NextRequest) {
  const { user, error } = await verifyAuth(request);
  if (error) return error;

  return NextResponse.json({
    id: user!.userId,
    authId: user!.authId,
    schoolId: user!.schoolId,
    role: user!.role,
    email: user!.email,
    fullName: user!.fullName,
  });
}
