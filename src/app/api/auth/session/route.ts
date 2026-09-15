import { roleFromClaims, schoolIdFromClaims } from "@/lib/auth";
import { apiError, apiOk } from "@/lib/api/errors";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return apiError("Unauthorized", 401);
  }

  return apiOk({
    user: {
      id: user.id,
      email: user.email,
      role: roleFromClaims(user),
      schoolId: schoolIdFromClaims(user),
    },
  });
}
