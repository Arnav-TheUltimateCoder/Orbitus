import { NextRequest, NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api/auth";

export async function GET(request: NextRequest) {
  try {
    const requestedSchool = request.headers.get("x-school-id");
    const ctx = await requireApiUser(requestedSchool);

    return NextResponse.json({
      id: ctx.dbUserId,
      authId: ctx.user.id,
      schoolId: ctx.schoolId,
      role: ctx.role,
      roles: ctx.roles,
      email: ctx.user.email || "",
      fullName: ctx.user.user_metadata?.full_name || ctx.user.email || "",
      isSuperAdmin: ctx.isSuperAdmin,
    });
  } catch (err) {
    const status = (err as { status?: number }).status === 401 ? 401 : 403;
    return NextResponse.json(
      { error: status === 401 ? "Unauthorized" : "Forbidden" },
      { status }
    );
  }
}
