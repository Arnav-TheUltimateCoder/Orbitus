import { User } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { schoolIdFromClaims } from "@/lib/auth";
import { AppRole, roleFromClaims } from "@/lib/auth";

export async function requireApiUser(): Promise<{ user: User; schoolId: string | null; role: AppRole }> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw Object.assign(new Error("Unauthorized"), { status: 401 });
  }

  const role = roleFromClaims(user);
  if (role === "auth" || role === "landing" || role === "roles" || role === "register") {
    throw Object.assign(new Error("Forbidden"), { status: 403 });
  }

  return { user, schoolId: schoolIdFromClaims(user), role };

}

export async function requireApiRole(...allowed: AppRole[]) {
  const session = await requireApiUser();
  if (!allowed.includes(session.role)) {
    throw Object.assign(new Error("Forbidden"), { status: 403 });
  }
  return session;
}
