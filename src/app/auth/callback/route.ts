import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

async function syncMembership(supabase: any, userId: string, schoolId: string, roleName: string) {
  try {
    const { data: mem } = await supabase
      .from("memberships")
      .upsert(
        { user_id: userId, school_id: schoolId, status: "active", is_default: true },
        { onConflict: "user_id,school_id" }
      )
      .select("id")
      .single();

    if (mem?.id) {
      const { data: roleRow } = await supabase
        .from("roles")
        .select("id")
        .eq("name", roleName)
        .limit(1)
        .maybeSingle();

      if (roleRow?.id) {
        await supabase
          .from("membership_roles")
          .upsert({ membership_id: mem.id, role_id: roleRow.id }, { onConflict: "membership_id,role_id" });
      }
    }
  } catch {}
}

function getPublicOrigin(request: NextRequest, fallbackOrigin: string): string {
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }

  const host = request.headers.get("host")?.trim();
  if (host && !host.startsWith("localhost") && !host.startsWith("127.0.0.1") && !host.startsWith("0.0.0.0")) {
    return `https://${host}`;
  }

  return process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL || fallbackOrigin;
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const requestUrl = new URL(request.url);
  const origin = getPublicOrigin(request, requestUrl.origin);
  const code = requestUrl.searchParams.get("code");
  const error = requestUrl.searchParams.get("error");
  const errorDescription = requestUrl.searchParams.get("error_description");
  const flow = requestUrl.searchParams.get("flow");

  if (error) {
    const errorRedirectUrl = new URL("/auth/login", origin);
    errorRedirectUrl.searchParams.set("error", errorDescription || error);
    return NextResponse.redirect(errorRedirectUrl);
  }

  if (code) {
    const response = NextResponse.redirect(new URL("/dashboard", origin));

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || "",
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => {
              request.cookies.set(name, value);
              response.cookies.set(name, value, options);
            });
          },
        },
      }
    );

    const { data, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);

    if (exchangeError) {
      const errorRedirectUrl = new URL("/auth/login", origin);
      errorRedirectUrl.searchParams.set("error", exchangeError.message);
      return NextResponse.redirect(errorRedirectUrl);
    }

    const user = data.session?.user;
    const userEmail = user?.email?.trim().toLowerCase();
    const userName = (user?.user_metadata?.full_name || user?.user_metadata?.name || user?.user_metadata?.user_name || "") as string;
    const provider = (user?.app_metadata?.provider || "oauth") as string;

    if (flow === "signup") {
      const regUrl = new URL("/register", origin);
      if (userEmail) regUrl.searchParams.set("email", userEmail);
      if (userName) regUrl.searchParams.set("name", userName);
      regUrl.searchParams.set("provider", provider);
      return NextResponse.redirect(regUrl);
    }

    if (userEmail === "arnavshesh@gmail.com") {
      if (user?.id) {
        const { data: schools } = await supabase
          .from("schools")
          .select("id")
          .eq("email", userEmail)
          .limit(1);

        const schoolId = schools?.[0]?.id || "914422de-86ed-4936-885b-402b6627f119";
        await supabase
          .from("users")
          .upsert(
            {
              id: user.id,
              auth_id: user.id,
              school_id: schoolId,
              email: userEmail,
              full_name: userName || "Arnav Shesh",
              role: "admin",
              is_superadmin: true,
              is_active: true,
            },
            { onConflict: "id" }
          );
        await syncMembership(supabase, user.id, schoolId, "admin");
      }

      return response;
    }

    if (userEmail) {
      const { data: schools } = await supabase
        .from("schools")
        .select("id, name, is_active, config")
        .eq("email", userEmail);

      if (schools && schools.length > 0) {
        const school = schools[0];
        if (!school.is_active) {
          const pendingUrl = new URL("/approval-pending", origin);
          pendingUrl.searchParams.set("school", school.name);
          pendingUrl.searchParams.set("email", userEmail);
          return NextResponse.redirect(pendingUrl);
        }

        if (user?.id) {
          await supabase
            .from("users")
            .upsert(
              {
                id: user.id,
                auth_id: user.id,
                school_id: school.id,
                email: userEmail,
                full_name: userName || school.config?.admin_name || userEmail.split("@")[0],
                role: "admin",
                is_active: true,
              },
              { onConflict: "id" }
            );
          await syncMembership(supabase, user.id, school.id, "admin");
        }

        return response;
      }

      const { data: userRecords } = await supabase
        .from("users")
        .select("id, school_id, role, is_active")
        .eq("email", userEmail);

      if (userRecords && userRecords.length > 0) {
        const userRec = userRecords[0];
        if (!userRec.is_active) {
          const pendingUrl = new URL("/approval-pending", origin);
          pendingUrl.searchParams.set("email", userEmail);
          return NextResponse.redirect(pendingUrl);
        }

        if (user?.id && userRec.school_id) {
          await syncMembership(supabase, userRec.id, userRec.school_id, userRec.role || "student");
        }
        return response;
      }

      const regUrl = new URL("/register", origin);
      regUrl.searchParams.set("email", userEmail);
      if (userName) regUrl.searchParams.set("name", userName);
      regUrl.searchParams.set("provider", provider);
      return NextResponse.redirect(regUrl);
    }

    return response;
  }

  return NextResponse.redirect(new URL("/auth/login", origin));
}
