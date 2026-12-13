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
          `${pythonApiUrl.replace(/\/$/, "")}/api/v1/admin/students/${encodeURIComponent(params.studentId)}/transfer-division`,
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
    const { academic_year_id, effective_date, new_class_id, new_section_id, new_roll_no, exit_reason } = payload;

    if (!academic_year_id || !effective_date || !new_class_id || !new_section_id) {
      return NextResponse.json({ error: "Academic year, effective date, class, and section are required" }, { status: 400 });
    }

    let resolvedRollNo = Number(new_roll_no);
    if (!Number.isFinite(resolvedRollNo) || resolvedRollNo <= 0) {
      const { data: activeRows } = await supabase
        .from("enrollments")
        .select("roll_no")
        .eq("school_id", ctx.schoolId)
        .eq("academic_year_id", academic_year_id)
        .eq("class_id", new_class_id)
        .eq("section_id", new_section_id)
        .eq("status", "active");
      const maxRoll = (activeRows || []).reduce((max: number, r: any) => Math.max(max, Number(r.roll_no) || 0), 0);
      resolvedRollNo = maxRoll + 1;
    }

    const { data, error } = await supabase.rpc("transfer_student_division_v2", {
      p_school_id: ctx.schoolId,
      p_student_id: params.studentId,
      p_academic_year_id: academic_year_id,
      p_effective_date: effective_date,
      p_new_class_id: new_class_id,
      p_new_section_id: new_section_id,
      p_new_roll_no: resolvedRollNo,
      p_exit_reason: exit_reason || "Division changed",
    });

    if (error) {
      return NextResponse.json({ error: error.message || "Division transfer could not be completed" }, { status: 409 });
    }
    return NextResponse.json({ success: true, result: data });
  } catch (err) {
    const status = (err as { status?: number }).status;
    return NextResponse.json(
      { error: status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Division transfer failed" },
      { status: status === 401 || status === 403 ? status : 500 }
    );
  }
}
