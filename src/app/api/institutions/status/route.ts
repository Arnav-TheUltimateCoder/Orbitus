import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email");

  if (!email) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  const supabase = createSupabaseAdminClient() || createClient(supabaseUrl, supabaseKey);

  const { data, error } = await supabase.rpc("get_institution_status_by_email", {
    p_email: email.trim().toLowerCase(),
  });

  if (error || !data) {
    return NextResponse.json({ found: false, status: "not_found" });
  }

  return NextResponse.json(data);
}
