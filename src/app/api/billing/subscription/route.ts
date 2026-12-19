import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { calculatePlanQuote, getOrbitusPlans } from "@/lib/billing/plans";
import {
  canRoleManageSubscription,
  evaluateSubscriptionLifecycle,
  getLifecycleStages,
} from "@/lib/billing/subscription";

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const isDevSandbox = process.env.NEXT_PUBLIC_DEV_MODE === "true";
    const demoRole = isDevSandbox ? cookieStore.get("orbitus_demo_role")?.value : null;

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    let userId: string | null = null;
    let role: string | null = demoRole || null;
    let schoolId: string | null = null;

    if (supabaseUrl && supabaseAnonKey) {
      const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll() {},
        },
      });
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        userId = user.id;
        role =
          (user.app_metadata?.role as string | undefined) ||
          (user.user_metadata?.role as string | undefined) ||
          role;

        const admin = createSupabaseAdminClient() || supabase;
        const { data: userRec } = await admin
          .from("users")
          .select("role, school_id")
          .or(`auth_id.eq.${user.id},id.eq.${user.id}`)
          .limit(1)
          .maybeSingle();

        if (userRec?.role) role = userRec.role;
        if (userRec?.school_id) schoolId = userRec.school_id;
      }
    }

    if (!userId && !demoRole) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!canRoleManageSubscription(role)) {
      return NextResponse.json(
        { error: "Only School Owner, Principal, Administrator, or Accountant can access subscription management." },
        { status: 403 }
      );
    }

    const plans = getOrbitusPlans();
    const stages = getLifecycleStages();

    // Optional server-side quote preview via query params
    const requestedPlan = request.nextUrl.searchParams.get("planId");
    const requestedStudents = request.nextUrl.searchParams.get("studentCount");

    let schoolSummary: {
      id: string | null;
      name: string;
      status: string;
      board: string | null;
      city: string | null;
      planId: string | null;
      studentCount: number | null;
      periodStart: string | null;
      periodEnd: string | null;
      isDemoPreview: boolean;
    } | null = null;

    if (schoolId && supabaseUrl) {
      const admin = createSupabaseAdminClient();
      if (admin) {
        const { data: school } = await admin
          .from("schools")
          .select("id, name, status, board, city, config")
          .eq("id", schoolId)
          .maybeSingle();

        if (school) {
          const cfg = (school.config ?? {}) as Record<string, any>;
          schoolSummary = {
            id: school.id,
            name: school.name,
            status: school.status || "active",
            board: school.board || null,
            city: school.city || null,
            planId: cfg.plan_id || null,
            studentCount: typeof cfg.student_count === "number" ? cfg.student_count : null,
            periodStart: cfg.subscription_period_start || cfg.requested_at || null,
            periodEnd: cfg.subscription_period_end || null,
            isDemoPreview: false,
          };
        }
      }
    }

    if (!schoolSummary) {
      const now = new Date();
      const previewEnd = new Date(now.getTime() + 42 * 86_400_000);
      schoolSummary = {
        id: null,
        name: "Your Institution (Preview)",
        status: "preview",
        board: "CBSE",
        city: null,
        planId: "plus",
        studentCount: 2000,
        periodStart: new Date(now.getTime() - 323 * 86_400_000).toISOString(),
        periodEnd: previewEnd.toISOString(),
        isDemoPreview: true,
      };
    }

    const activePlanId = requestedPlan || schoolSummary.planId;
    const activeStudentCount = requestedStudents || schoolSummary.studentCount;

    const evaluation = evaluateSubscriptionLifecycle({
      planId: activePlanId,
      studentCount: activeStudentCount,
      periodStart: schoolSummary.periodStart,
      periodEnd: schoolSummary.periodEnd,
    });

    const previewQuote =
      requestedPlan && requestedStudents
        ? calculatePlanQuote(requestedPlan, requestedStudents)
        : null;

    return NextResponse.json({
      success: true,
      role,
      school: schoolSummary,
      evaluation,
      quote: previewQuote && previewQuote.ok ? previewQuote.quote : evaluation.quote,
      plans,
      stages,
    });
  } catch (err) {
    console.error("[Subscription API Error]", err);
    return NextResponse.json({ error: "Unable to load subscription details." }, { status: 500 });
  }
}
