import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

export interface AuthenticatedUser {
  authId: string;
  userId: string;
  schoolId: string;
  role: string;
  email: string;
  fullName: string;
}

/**
 * Verify the JWT from the Authorization header and return the Orbitus user.
 * Use this at the top of every API route handler that requires authentication.
 *
 * Usage:
 * ```ts
 * const { user, error } = await verifyAuth(request);
 * if (error) return error;
 * // user is now AuthenticatedUser
 * ```
 */
export async function verifyAuth(
  request: NextRequest
): Promise<{ user: AuthenticatedUser | null; error: NextResponse | null }> {
  const authHeader = request.headers.get("authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return {
      user: null,
      error: NextResponse.json(
        { error: "Missing or invalid Authorization header" },
        { status: 401 }
      ),
    };
  }

  const token = authHeader.replace("Bearer ", "");

  if (!supabaseUrl || !supabaseServiceKey) {
    return {
      user: null,
      error: NextResponse.json(
        { error: "Server configuration error" },
        { status: 500 }
      ),
    };
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Verify the JWT and get the auth user
  const { data: { user: authUser }, error: authError } = await supabase.auth.getUser(token);

  if (authError || !authUser) {
    return {
      user: null,
      error: NextResponse.json(
        { error: "Invalid or expired token" },
        { status: 401 }
      ),
    };
  }

  // Fetch the Orbitus user profile
  const { data: profile, error: profileError } = await supabase
    .from("users")
    .select("id, school_id, role, email, full_name, is_active")
    .eq("auth_id", authUser.id)
    .single();

  if (profileError || !profile) {
    return {
      user: null,
      error: NextResponse.json(
        { error: "User profile not found. Contact your school administrator." },
        { status: 403 }
      ),
    };
  }

  if (!profile.is_active) {
    return {
      user: null,
      error: NextResponse.json(
        { error: "Account is deactivated" },
        { status: 403 }
      ),
    };
  }

  return {
    user: {
      authId: authUser.id,
      userId: profile.id,
      schoolId: profile.school_id,
      role: profile.role,
      email: profile.email || "",
      fullName: profile.full_name,
    },
    error: null,
  };
}

/**
 * Check if the authenticated user has one of the allowed roles.
 */
export function requireRole(
  user: AuthenticatedUser,
  allowedRoles: string[]
): NextResponse | null {
  if (!allowedRoles.includes(user.role)) {
    return NextResponse.json(
      { error: "Insufficient permissions" },
      { status: 403 }
    );
  }
  return null;
}
