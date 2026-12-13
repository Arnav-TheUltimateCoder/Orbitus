import { apiError, apiOk } from "@/lib/api/errors";
import { requireApiUser } from "@/lib/api/auth";

export async function GET() {
  try {
    const ctx = await requireApiUser();
    return apiOk({
      user: {
        id: ctx.dbUserId,
        authId: ctx.user.id,
        email: ctx.user.email,
        role: ctx.role,
        roles: ctx.roles,
        schoolId: ctx.schoolId,
        isSuperAdmin: ctx.isSuperAdmin,
      },
    });
  } catch (err) {
    const status = (err as { status?: number }).status === 401 ? 401 : 500;
    return apiError(status === 401 ? "Unauthorized" : "Failed to inspect session", status);
  }
}
