import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const error = requestUrl.searchParams.get("error");
  const errorDescription = requestUrl.searchParams.get("error_description");
  const flow = requestUrl.searchParams.get("flow");

  // Handle OAuth provider error redirect
  if (error) {
    const errorRedirectUrl = new URL("/auth/login", requestUrl.origin);
    errorRedirectUrl.searchParams.set("error", errorDescription || error);
    return NextResponse.redirect(errorRedirectUrl);
  }

  if (code) {
    const response = NextResponse.redirect(new URL("/dashboard", requestUrl.origin));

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
      const errorRedirectUrl = new URL("/auth/login", requestUrl.origin);
      errorRedirectUrl.searchParams.set("error", exchangeError.message);
      return NextResponse.redirect(errorRedirectUrl);
    }

    const user = data.session?.user;
    const userEmail = user?.email?.trim().toLowerCase();
    const userName = (user?.user_metadata?.full_name || user?.user_metadata?.name || user?.user_metadata?.user_name || "") as string;
    const provider = (user?.app_metadata?.provider || "oauth") as string;

    // If user initiated OAuth from the registration page, always forward to registration with their details pre-filled!
    if (flow === "signup") {
      const regUrl = new URL("/register", requestUrl.origin);
      if (userEmail) regUrl.searchParams.set("email", userEmail);
      if (userName) regUrl.searchParams.set("name", userName);
      regUrl.searchParams.set("provider", provider);
      return NextResponse.redirect(regUrl);
    }

    // Super Admin direct pass for normal sign-in flow
    if (userEmail === "arnavshesh@gmail.com") {
      response.cookies.set("orbitus_demo_role", "admin", { path: "/", maxAge: 86400, sameSite: "lax" });
      
      // Ensure Super Admin record in public.users is active and up to date
      if (user?.id) {
        const { data: schools } = await supabase
          .from("schools")
          .select("id")
          .eq("email", userEmail)
          .limit(1);
        
        const schoolId = schools?.[0]?.id || "914422de-86ed-4936-885b-402b6627f119";
        await supabase
          .from("users")
          .upsert({
            id: user.id,
            auth_id: user.id,
            school_id: schoolId,
            email: userEmail,
            full_name: userName || "Arnav Shesh",
            role: "admin",
            is_active: true
          }, { onConflict: "id" });
      }

      return response;
    }

    if (userEmail) {
      // 1. Check if user is associated with an active school in database
      const { data: schools } = await supabase
        .from("schools")
        .select("id, name, is_active, config")
        .eq("email", userEmail);

      if (schools && schools.length > 0) {
        const school = schools[0];
        if (!school.is_active) {
          // School is registered but pending approval by Arnav Shesh
          const pendingUrl = new URL("/approval-pending", requestUrl.origin);
          pendingUrl.searchParams.set("school", school.name);
          pendingUrl.searchParams.set("email", userEmail);
          return NextResponse.redirect(pendingUrl);
        }

        // School is approved! Upsert user record and proceed to dashboard
        if (user?.id) {
          await supabase
            .from("users")
            .upsert({
              id: user.id,
              auth_id: user.id,
              school_id: school.id,
              email: userEmail,
              full_name: userName || school.config?.admin_name || userEmail.split("@")[0],
              role: "admin",
              is_active: true
            }, { onConflict: "id" });
        }

        const role = user?.user_metadata?.role || "admin";
        response.cookies.set("orbitus_demo_role", role, { path: "/", maxAge: 86400, sameSite: "lax" });
        return response;
      }

      // 2. Check if user exists in public.users table (e.g. staff member)
      const { data: userRecords } = await supabase
        .from("users")
        .select("id, school_id, role, is_active")
        .eq("email", userEmail);

      if (userRecords && userRecords.length > 0) {
        const userRec = userRecords[0];
        if (!userRec.is_active) {
          const pendingUrl = new URL("/approval-pending", requestUrl.origin);
          pendingUrl.searchParams.set("email", userEmail);
          return NextResponse.redirect(pendingUrl);
        }

        response.cookies.set("orbitus_demo_role", userRec.role || "student", { path: "/", maxAge: 86400, sameSite: "lax" });
        return response;
      }

      // 3. User authenticated via OAuth but has NOT registered their school yet!
      // Forward to registration with name and email pre-filled so they don't have to retype them
      const regUrl = new URL("/register", requestUrl.origin);
      regUrl.searchParams.set("email", userEmail);
      if (userName) regUrl.searchParams.set("name", userName);
      regUrl.searchParams.set("provider", provider);
      return NextResponse.redirect(regUrl);
    }

    return response;
  }

  return NextResponse.redirect(new URL("/auth/login", requestUrl.origin));
}
