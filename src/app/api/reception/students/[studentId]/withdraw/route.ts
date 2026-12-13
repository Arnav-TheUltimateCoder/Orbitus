import { NextRequest, NextResponse } from "next/server";
import { requireApiRole } from "@/lib/api/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(
  request: NextRequest,
  { params }: { params: { studentId: string } }
) {
  try {
    const ctx = await requireApiRole("admin", "receptionist", "admissions_officer");
    if (!ctx.schoolId) {
      return NextResponse.json({ error: "Tenant context missing" }, { status: 403 });
    }

    const rawBody = await request.text();
    const pythonApiUrl = process.env.NEXT_PUBLIC_PYTHON_API_URL;
    const supabase = await createSupabaseServerClient();

    if (pythonApiUrl) {
      const { data } = await supabase.auth.getSession();
      const accessToken = data.session?.access_token;
      if (accessToken) {
        const upstream = await fetch(
          `${pythonApiUrl.replace(/\/$/, "")}/api/v1/reception/students/${encodeURIComponent(params.studentId)}/withdraw`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${accessToken}`,
              "X-School-ID": ctx.schoolId,
            },
            body: rawBody,
          }
        );
        const text = await upstream.text();
        return new NextResponse(text, {
          status: upstream.status,
          headers: { "Content-Type": upstream.headers.get("content-type") || "application/json" },
        });
      }
    }

    // Native Next.js + Supabase RPC execution
    const payload = JSON.parse(rawBody);
    const { leaving_date, exit_reason, force = false } = payload;

    if (!leaving_date || !exit_reason) {
      return NextResponse.json({ error: "Leaving date and exit reason are required" }, { status: 400 });
    }
    if (force && !ctx.isSuperAdmin && ctx.role !== "admin") {
      return NextResponse.json({ error: "Only an administrator can confirm clearance exceptions" }, { status: 403 });
    }

    const { data, error } = await supabase.rpc("withdraw_student_v2", {
      p_school_id: ctx.schoolId,
      p_student_id: params.studentId,
      p_leaving_date: leaving_date,
      p_exit_reason: exit_reason,
      p_force: Boolean(force),
    });

    if (error) {
      return NextResponse.json({ error: error.message || "Withdrawal could not be completed" }, { status: 409 });
    }
    if (data && typeof data === "object" && (data as any).requires_force) {
      return NextResponse.json(data);
    }
    return NextResponse.json({ success: true, result: data });
  } catch (err) {
    const status = (err as { status?: number }).status;
    return NextResponse.json(
      { error: status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Withdrawal failed" },
      { status: status === 401 || status === 403 ? status : 500 }
    );
  }
}
