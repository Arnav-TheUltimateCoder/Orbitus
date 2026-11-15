import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email");

  if (!email) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  const supabase = createClient(supabaseUrl, supabaseKey);

  const { data: schools } = await supabase
    .from("schools")
    .select("id, name, is_active, config")
    .eq("email", email.trim().toLowerCase());

  if (!schools || schools.length === 0) {
    return NextResponse.json({ found: false, status: "not_found" });
  }

  const school = schools[0];
  const isApproved = school.is_active === true;

  return NextResponse.json({
    found: true,
    schoolName: school.name,
    isApproved: isApproved,
    status: isApproved ? "approved" : (school.config?.status || "pending_approval")
  });
}
