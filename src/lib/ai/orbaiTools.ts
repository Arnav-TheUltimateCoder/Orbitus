import { cookies } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface OrbAiAuthContext {
  userId: string | null;
  schoolId: string | null;
  role: string;
  schoolName: string;
  allowedTools: string[];
}

const ROLE_TOOL_MATRIX: Record<string, string[]> = {
  admin: [
    "get_student_records",
    "get_attendance_summary",
    "get_pending_fees",
    "get_admission_applications",
    "publish_approved_notice",
  ],
  principal: [
    "get_student_records",
    "get_attendance_summary",
    "get_pending_fees",
    "get_admission_applications",
    "publish_approved_notice",
  ],
  accountant: ["get_pending_fees"],
  admissions_officer: ["get_student_records", "get_admission_applications"],
  receptionist: ["get_student_records", "get_admission_applications", "publish_approved_notice"],
  teacher: ["get_student_records", "get_attendance_summary", "publish_approved_notice"],
  driver: [],
  student: [],
  parent: [],
};

export async function resolveOrbAiAuthContext(): Promise<OrbAiAuthContext> {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      if (process.env.NEXT_PUBLIC_DEV_MODE === "true") {
        const cookieStore = await cookies();
        const rawDemoRole = cookieStore.get("orbitus_demo_role")?.value?.toLowerCase();
        const demoRole = rawDemoRole && ROLE_TOOL_MATRIX[rawDemoRole] ? rawDemoRole : "admin";
        const { data: demoSchool } = await supabase
          .from("schools")
          .select("id, name")
          .limit(1)
          .maybeSingle();
        return {
          userId: `demo-${demoRole}`,
          schoolId: demoSchool?.id || null,
          role: demoRole,
          schoolName: demoSchool?.name || "Orbitus Demo Campus",
          allowedTools: ROLE_TOOL_MATRIX[demoRole] || [],
        };
      }
      return {
        userId: null,
        schoolId: null,
        role: "guest",
        schoolName: "Orbitus Campus",
        allowedTools: [],
      };
    }

    const { data: userRec } = await supabase
      .from("users")
      .select("id, school_id, role")
      .or(`auth_id.eq.${user.id},id.eq.${user.id}`)
      .limit(1)
      .maybeSingle();

    const schoolId = userRec?.school_id || null;
    const role = (userRec?.role || user.app_metadata?.role || "student").toLowerCase();
    let schoolName = "Orbitus Campus";

    if (schoolId) {
      const { data: school } = await supabase
        .from("schools")
        .select("name")
        .eq("id", schoolId)
        .limit(1)
        .maybeSingle();
      if (school?.name) schoolName = school.name;
    }

    return {
      userId: user.id,
      schoolId,
      role,
      schoolName,
      allowedTools: ROLE_TOOL_MATRIX[role] || [],
    };
  } catch {
    return {
      userId: null,
      schoolId: null,
      role: "guest",
      schoolName: "Orbitus Campus",
      allowedTools: [],
    };
  }
}

/**
 * Executes role-gated, tenant-isolated institutional read/action tools
 * based on the user's latest prompt and verified server-side authority.
 */
export async function runAuthorizedOrbAiTools(
  ctx: OrbAiAuthContext,
  latestPrompt: string
): Promise<{ contextBlock: string; toolsExecuted: string[] }> {
  if (ctx.allowedTools.length === 0) {
    return { contextBlock: "", toolsExecuted: [] };
  }

  if (!ctx.schoolId && ctx.userId?.startsWith("demo-")) {
    const demoBlock = [
      `VERIFIED INSTITUTIONAL CONTEXT (Demo Mode):`,
      `Institution: ${ctx.schoolName} | Role: ${ctx.role} | Authorized Tools: ${ctx.allowedTools.join(", ")}`,
      ``,
      `LIVE DEMO SNAPSHOT:`,
      `[get_student_records] 1,240 enrolled students across Grades 1-12 (e.g., Aarav Sharma SCH-2026-1042 Grade 10-A, Ananya Iyer SCH-2026-1089 Grade 9-B, Kabir Verma SCH-2026-1104 Grade 12-A).`,
      `[get_attendance_summary] Today: Present=1,168 (94.2%), Absent=48, Late=24.`,
      `[get_pending_fees] 34 pending/overdue term invoices totaling ₹4,82,500.`,
      `[get_admission_applications] 18 active admission inquiries & 6 scheduled campus tours.`,
    ].join("\n");
    return { contextBlock: demoBlock, toolsExecuted: ctx.allowedTools };
  }

  if (!ctx.schoolId) {
    return { contextBlock: "", toolsExecuted: [] };
  }

  const q = latestPrompt.toLowerCase();
  const supabase = await createSupabaseServerClient();
  const sections: string[] = [];
  const toolsExecuted: string[] = [];

  // 1. Student Records
  if (
    ctx.allowedTools.includes("get_student_records") &&
    (q.includes("student") || q.includes("enroll") || q.includes("class") || q.includes("record"))
  ) {
    const { data: students, count } = await supabase
      .from("students")
      .select("full_name, admission_no, class_name, section, status", { count: "exact" })
      .eq("school_id", ctx.schoolId)
      .limit(10);

    toolsExecuted.push("get_student_records");
    if (students && students.length > 0) {
      const list = students
        .map((s: any) => `${s.full_name} (${s.admission_no || "N/A"}, ${s.class_name || ""} ${s.section || ""}, ${s.status || "active"})`)
        .join("; ");
      sections.push(`[get_student_records] Total: ${count ?? students.length}. Sample: ${list}`);
    } else {
      sections.push("[get_student_records] No student records found for this school.");
    }
  }

  // 2. Attendance Summary
  if (
    ctx.allowedTools.includes("get_attendance_summary") &&
    (q.includes("attendance") || q.includes("present") || q.includes("absent"))
  ) {
    const today = new Date().toISOString().slice(0, 10);
    const { data: att } = await supabase
      .from("attendance")
      .select("status")
      .eq("school_id", ctx.schoolId)
      .eq("session_date", today);

    toolsExecuted.push("get_attendance_summary");
    if (att && att.length > 0) {
      const present = att.filter((a: any) => a.status === "present").length;
      const absent = att.filter((a: any) => a.status === "absent").length;
      const late = att.filter((a: any) => a.status === "late").length;
      sections.push(
        `[get_attendance_summary] Date ${today}: Present=${present}, Absent=${absent}, Late=${late}, Total=${att.length}`
      );
    } else {
      sections.push(`[get_attendance_summary] No attendance marked yet for ${today}.`);
    }
  }

  // 3. Pending Fees
  if (
    ctx.allowedTools.includes("get_pending_fees") &&
    (q.includes("fee") || q.includes("due") || q.includes("invoice") || q.includes("payment"))
  ) {
    const { data: invoices } = await supabase
      .from("invoices")
      .select("invoice_no, total_amount, status, due_date")
      .eq("school_id", ctx.schoolId)
      .in("status", ["unpaid", "overdue", "partial"])
      .limit(15);

    toolsExecuted.push("get_pending_fees");
    if (invoices && invoices.length > 0) {
      const totalDue = invoices.reduce((sum: number, i: any) => sum + Number(i.total_amount || 0), 0);
      sections.push(
        `[get_pending_fees] ${invoices.length} pending/overdue invoices totaling ₹${totalDue.toLocaleString("en-IN")}.`
      );
    } else {
      sections.push("[get_pending_fees] Zero pending or overdue invoices found.");
    }
  }

  // 4. Admissions
  if (
    ctx.allowedTools.includes("get_admission_applications") &&
    (q.includes("admission") || q.includes("inquiry") || q.includes("appointment"))
  ) {
    const { data: appts, count } = await supabase
      .from("appointments")
      .select("visitor_name, purpose, status, scheduled_at", { count: "exact" })
      .eq("school_id", ctx.schoolId)
      .limit(10);

    toolsExecuted.push("get_admission_applications");
    sections.push(
      `[get_admission_applications] Total scheduled/inquiry records: ${count ?? (appts?.length || 0)}.`
    );
  }

  const header = `VERIFIED INSTITUTIONAL CONTEXT:\nInstitution: ${ctx.schoolName} | Role: ${ctx.role} | Authorized Tools: ${ctx.allowedTools.join(", ")}`;
  const body = sections.length > 0 ? `\n\nLIVE TOOL RESULTS:\n${sections.join("\n")}` : "";

  return {
    contextBlock: `${header}${body}`,
    toolsExecuted,
  };
}
