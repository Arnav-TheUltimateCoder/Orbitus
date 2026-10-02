import { User } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { schoolIdFromClaims } from "@/lib/auth";
import { AppRole, roleFromClaims } from "@/lib/auth";

import { cookies } from "next/headers";

export async function requireApiUser(): Promise<{ user: User | any; schoolId: string | null; role: AppRole }> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    const cookieStore = cookies();
    const demoRole = cookieStore.get("orbitus_demo_role")?.value;
    
    if (demoRole && process.env.NEXT_PUBLIC_DEV_MODE === "true") {
      // Mock user for demo mode
      return { 
        user: { id: "00000000-0000-0000-0000-000000000000", email: "demo@orbitus.local" }, 
        schoolId: "33333333-3333-4333-8333-333333333333", 
        role: demoRole as AppRole 
      };
    }
    throw Object.assign(new Error("Unauthorized"), { status: 401 });
  }

  const role = roleFromClaims(user);
  return { user, schoolId: schoolIdFromClaims(user), role };
}

export async function requireApiRole(...allowed: AppRole[]) {
  const session = await requireApiUser();
  if (!allowed.includes(session.role)) {
    throw Object.assign(new Error("Forbidden"), { status: 403 });
  }
  return session;
}
