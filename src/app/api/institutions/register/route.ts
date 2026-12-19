import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { sendSchoolRegistrationNotification } from "@/lib/email";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { calculatePlanQuote } from "@/lib/billing/plans";
import crypto from "crypto";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      schoolName,
      adminName,
      adminEmail,
      adminPhone,
      board = "CBSE",
      planId,
      plan,
      studentCount,
      city = "",
      password,
      authId,
    } = body;

    if (!schoolName || !adminName || !adminEmail) {
      return NextResponse.json(
        { error: "School name, administrator name, and official email are required." },
        { status: 400 }
      );
    }

    // Always validate plan & student count and recalculate total server-side.
    // Any client-provided total, annualCampusFee, or studentLicenceCharge is ignored.
    const quoteResult = calculatePlanQuote(planId ?? plan, studentCount);
    if (!quoteResult.ok) {
      return NextResponse.json({ error: quoteResult.error }, { status: 400 });
    }
    const quote = quoteResult.quote;

    const cleanEmail = adminEmail.trim().toLowerCase();
    const appUrl = request.nextUrl.origin;

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const supabase = createSupabaseAdminClient() || createClient(supabaseUrl, supabaseKey);

    // 1. Check if school with this email already exists via RPC
    const { data: existingStatus } = await supabase.rpc("get_institution_status_by_email", {
      p_email: cleanEmail,
    });

    if (existingStatus?.found) {
      if (existingStatus.isApproved) {
        return NextResponse.json(
          { error: "An approved school with this official email already exists. Please log in directly." },
          { status: 400 }
        );
      } else {
        return NextResponse.json({
          success: true,
          status: "pending_approval",
          redirect: `/approval-pending?school=${encodeURIComponent(existingStatus.schoolName || schoolName)}&email=${encodeURIComponent(cleanEmail)}`,
        });
      }
    }

    // 2. Generate unique slug and approval token
    const baseSlug =
      schoolName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")
        .substring(0, 40) || "school";

    const slug = `${baseSlug}-${crypto.randomBytes(3).toString("hex")}`;
    const approvalToken = crypto.randomUUID();
    const schoolId = crypto.randomUUID();

    // 3. Create unapproved school record (is_active = false, status = 'pending')
    const schoolPayload = {
      id: schoolId,
      name: schoolName.trim(),
      slug,
      subdomain_slug: slug,
      board,
      city: city.trim(),
      phone: adminPhone || null,
      email: cleanEmail,
      is_active: false,
      status: "pending",
      config: {
        status: "pending_approval",
        approval_token: approvalToken,
        admin_name: adminName.trim(),
        admin_email: cleanEmail,
        plan_id: quote.planId,
        plan_name: quote.planName,
        student_count: quote.studentCount,
        annual_campus_fee: quote.annualCampusFee,
        per_student_annual_fee: quote.perStudentAnnualFee,
        student_licence_charge: quote.studentLicenceCharge,
        total_annual_fee: quote.totalAnnualFee,
        pricing_status: quote.pricingStatus,
        requested_at: new Date().toISOString(),
      },
    };

    const { error: schoolInsertError } = await supabase
      .from("schools")
      .insert(schoolPayload);

    if (schoolInsertError) {
      console.error("Error creating school record:", schoolInsertError);
      return NextResponse.json(
        { error: "Failed to record institution registration. Please try again." },
        { status: 500 }
      );
    }

    // 4. Register Supabase Auth user if password provided and not already registered
    let resolvedAuthId = authId || null;
    if (password && !resolvedAuthId) {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            full_name: adminName.trim(),
            role: "admin",
            school_id: schoolId,
            school_name: schoolName.trim(),
          },
        },
      });

      if (!authError && authData.user) {
        resolvedAuthId = authData.user.id;
      }
    }

    // 5. Insert or upsert admin user row in public.users
    const userPayload: Record<string, any> = {
      school_id: schoolId,
      email: cleanEmail,
      phone: adminPhone || null,
      full_name: adminName.trim(),
      role: "admin",
      is_active: false,
    };

    if (resolvedAuthId) {
      userPayload.id = resolvedAuthId;
      userPayload.auth_id = resolvedAuthId;
    }

    const { error: userInsertError } = resolvedAuthId
      ? await supabase.from("users").upsert(userPayload, { onConflict: "auth_id" })
      : await supabase.from("users").insert(userPayload);

    if (userInsertError) {
      console.warn("Notice: user profile row insert error:", userInsertError.message);
    }

    // 6. Dispatch email notification to arnavshesh@gmail.com and Telegram alert
    await sendSchoolRegistrationNotification({
      schoolName: schoolName.trim(),
      adminName: adminName.trim(),
      adminEmail: cleanEmail,
      adminPhone: adminPhone || "",
      board,
      studentCount: quote.studentCount,
      city: city || "",
      approvalToken,
      appUrl,
    });

    return NextResponse.json({
      success: true,
      status: "pending_approval",
      schoolId,
      quote,
      redirect: `/approval-pending?school=${encodeURIComponent(schoolName.trim())}&email=${encodeURIComponent(cleanEmail)}`,
    });
  } catch (error: any) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: error.message || "An unexpected error occurred during registration." },
      { status: 500 }
    );
  }
}
