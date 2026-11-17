import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { sendSchoolRegistrationNotification } from "@/lib/email";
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
      studentCount = 500,
      city = "",
      password,
      authId
    } = body;

    if (!schoolName || !adminName || !adminEmail) {
      return NextResponse.json(
        { error: "School name, administrator name, and official email are required." },
        { status: 400 }
      );
    }

    const cleanEmail = adminEmail.trim().toLowerCase();
    const appUrl = request.nextUrl.origin;

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // 1. Check if school with this email already exists
    const { data: existingSchools } = await supabase
      .from("schools")
      .select("id, name, is_active, config")
      .eq("email", cleanEmail);

    if (existingSchools && existingSchools.length > 0) {
      const existing = existingSchools[0];
      if (existing.is_active) {
        return NextResponse.json(
          { error: "An approved school with this official email already exists. Please log in directly." },
          { status: 400 }
        );
      } else {
        // Already registered and pending
        return NextResponse.json({
          success: true,
          status: "pending_approval",
          redirect: `/approval-pending?school=${encodeURIComponent(existing.name)}&email=${encodeURIComponent(cleanEmail)}`
        });
      }
    }

    // 2. Generate unique slug and approval token
    const baseSlug = schoolName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .substring(0, 40) || "school";
    
    const slug = `${baseSlug}-${crypto.randomBytes(3).toString("hex")}`;
    const approvalToken = crypto.randomUUID();

    // 3. Create unapproved school record (is_active = false)
    const schoolPayload = {
      name: schoolName.trim(),
      slug: slug,
      board: board,
      city: city.trim(),
      phone: adminPhone || null,
      email: cleanEmail,
      is_active: false, // Locked until Arnav Shesh permits!
      config: {
        status: "pending_approval",
        approval_token: approvalToken,
        admin_name: adminName.trim(),
        student_count: studentCount,
        requested_at: new Date().toISOString()
      }
    };

    const { data: insertedSchool, error: schoolInsertError } = await supabase
      .from("schools")
      .insert(schoolPayload)
      .select()
      .single();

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
        password: password,
        options: {
          data: {
            full_name: adminName.trim(),
            role: "admin",
            school_id: insertedSchool.id,
            school_name: schoolName.trim()
          }
        }
      });

      if (!authError && authData.user) {
        resolvedAuthId = authData.user.id;
      }
    }

    // 5. Insert or upsert admin user row in public.users
    const userPayload: Record<string, any> = {
      school_id: insertedSchool.id,
      email: cleanEmail,
      phone: adminPhone || null,
      full_name: adminName.trim(),
      role: "admin",
      is_active: false, // Locked until approval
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
      board: board,
      studentCount: studentCount,
      city: city || "",
      approvalToken: approvalToken,
      appUrl: appUrl
    });

    return NextResponse.json({
      success: true,
      status: "pending_approval",
      redirect: `/approval-pending?school=${encodeURIComponent(schoolName.trim())}&email=${encodeURIComponent(cleanEmail)}`
    });

  } catch (error: any) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: error.message || "An unexpected error occurred during registration." },
      { status: 500 }
    );
  }
}
