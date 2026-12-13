import { User } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AppRole, DASHBOARD_ROLES, roleFromClaims, schoolIdFromClaims } from "@/lib/auth";

export interface ApiUserContext {
  user: User;
  dbUserId: string;
  schoolId: string | null;
  role: AppRole;
  roles: string[];
  isSuperAdmin: boolean;
}

export async function requireApiUser(requestedSchoolId?: string | null): Promise<ApiUserContext> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw Object.assign(new Error("Unauthorized"), { status: 401 });
  }

  const email = (user.email || "").trim().toLowerCase();
  const isSuperAdmin = email === "arnavshesh@gmail.com";

  // Query public.users by auth_id / id / email
  const orFilter = email
    ? `auth_id.eq.${user.id},id.eq.${user.id},email.eq.${email}`
    : `auth_id.eq.${user.id},id.eq.${user.id}`;

  const { data: userRecs } = await supabase
    .from("users")
    .select("id, school_id, role, is_superadmin, is_active")
    .or(orFilter)
    .limit(1);

  const dbUser = userRecs?.[0];
  const dbUserId = dbUser?.id || user.id;
  const effectiveSuperAdmin = isSuperAdmin || Boolean(dbUser?.is_superadmin);

  // Query active memberships & membership_roles
  let resolvedSchoolId: string | null = requestedSchoolId || null;
  const resolvedRoles = new Set<string>();

  if (dbUser?.id) {
    const { data: memberships } = await supabase
      .from("memberships")
      .select("id, school_id, is_default, status")
      .eq("user_id", dbUser.id)
      .eq("status", "active");

    if (memberships && memberships.length > 0) {
      const targetMembership =
        (resolvedSchoolId
          ? memberships.find((m: any) => m.school_id === resolvedSchoolId)
          : memberships.find((m: any) => m.is_default)) || memberships[0];

      if (targetMembership) {
        resolvedSchoolId = targetMembership.school_id;
        const { data: memRoles } = await supabase
          .from("membership_roles")
          .select("roles(name)")
          .eq("membership_id", targetMembership.id);

        for (const row of memRoles || []) {
          const rName = (row as any)?.roles?.name;
          if (typeof rName === "string") resolvedRoles.add(rName);
        }
      }
    }
  }

  if (!resolvedSchoolId) {
    resolvedSchoolId = dbUser?.school_id || schoolIdFromClaims(user);
  }

  if (dbUser?.role) resolvedRoles.add(dbUser.role);
  const claimRole = (user.app_metadata?.role || user.user_metadata?.role) as string | undefined;
  if (claimRole) resolvedRoles.add(claimRole);
  if (effectiveSuperAdmin) resolvedRoles.add("admin");

  const primaryRole: AppRole =
    effectiveSuperAdmin
      ? "admin"
      : (Array.from(resolvedRoles).find((r) => (DASHBOARD_ROLES as readonly string[]).includes(r)) as AppRole | undefined) ||
        roleFromClaims(user);

  return {
    user,
    dbUserId,
    schoolId: resolvedSchoolId,
    role: primaryRole,
    roles: Array.from(resolvedRoles),
    isSuperAdmin: effectiveSuperAdmin,
  };
}

export async function requireApiRole(...allowed: AppRole[]) {
  const session = await requireApiUser();
  if (session.isSuperAdmin) return session;
  const hasAllowed =
    allowed.includes(session.role) ||
    session.roles.some((r) => allowed.includes(r as AppRole));

  if (!hasAllowed) {
    throw Object.assign(new Error("Forbidden"), { status: 403 });
  }
  return session;
}
