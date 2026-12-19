import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { calculatePlanQuote } from "@/lib/billing/plans";
import { canRoleManageSubscription } from "@/lib/billing/subscription";
import {
  sendSubscriptionLifecycleEmail,
  type SubscriptionEmailStage,
} from "@/lib/email";

const TEST_RECIPIENT = "arnavshesh@gmail.com";

const ALL_STAGES: { stage: SubscriptionEmailStage; daysLabel: string; offsetDays: number }[] = [
  { stage: "renewal_window", daysLabel: "30 days remaining", offsetDays: 30 },
  { stage: "grace_period", daysLabel: "14 days past due", offsetDays: -14 },
  { stage: "read_only", daysLabel: "45 days past due", offsetDays: -45 },
  { stage: "suspended", daysLabel: "75 days past due", offsetDays: -75 },
  { stage: "archive_notice", daysLabel: "180 days past due", offsetDays: -180 },
];

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const isDevSandbox = process.env.NEXT_PUBLIC_DEV_MODE === "true";
    const demoRole = isDevSandbox ? cookieStore.get("orbitus_demo_role")?.value : null;

    let role: string | null = demoRole || null;
    let authenticated = Boolean(demoRole);

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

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
        authenticated = true;
        role =
          (user.app_metadata?.role as string | undefined) ||
          (user.user_metadata?.role as string | undefined) ||
          role;

        const admin = createSupabaseAdminClient() || supabase;
        const { data: userRec } = await admin
          .from("users")
          .select("role")
          .or(`auth_id.eq.${user.id},id.eq.${user.id}`)
          .limit(1)
          .maybeSingle();

        if (userRec?.role) role = userRec.role;
      }
    }

    if (!authenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!canRoleManageSubscription(role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const quoteRes = calculatePlanQuote(body.planId || "plus", body.studentCount || 2000);
    if (!quoteRes.ok) {
      return NextResponse.json({ error: quoteRes.error }, { status: 400 });
    }
    const q = quoteRes.quote;

    const results = [];
    const now = Date.now();
    for (const item of ALL_STAGES) {
      const periodEnd = new Date(now + item.offsetDays * 86_400_000).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });

      const res = await sendSubscriptionLifecycleEmail({
        to: TEST_RECIPIENT,
        schoolName: body.schoolName || "Orbitus Demo Academy",
        stage: item.stage,
        planName: q.planName,
        studentCount: q.studentCount,
        annualCampusFee: q.annualCampusFee ?? 0,
        perStudentAnnualFee: q.perStudentAnnualFee ?? 0,
        studentLicenceCharge: q.studentLicenceCharge ?? 0,
        totalAnnualFee: q.totalAnnualFee ?? 0,
        periodEnd,
        daysLabel: item.daysLabel,
        manageUrl: `${request.nextUrl.origin}/manage`,
        isTest: true,
      });

      results.push({
        stage: item.stage,
        success: res.success,
        provider: res.provider || null,
        messageId: res.messageId || null,
        error: res.error || null,
      });
    }

    const sentCount = results.filter((r) => r.success).length;
    return NextResponse.json({
      success: sentCount > 0,
      recipient: TEST_RECIPIENT,
      sentCount,
      total: results.length,
      results,
    });
  } catch (err) {
    console.error("[Test Lifecycle Emails Error]", err);
    return NextResponse.json({ error: "Failed to dispatch test emails." }, { status: 500 });
  }
}
