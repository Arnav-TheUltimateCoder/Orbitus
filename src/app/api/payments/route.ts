import { apiError, apiOk } from "@/lib/api/errors";
import { requireApiRole } from "@/lib/api/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const { schoolId, dbUserId, role } = await requireApiRole("admin", "accountant", "parent", "student");
    if (!schoolId) return apiError("Missing school context", 403);

    const supabase = await createSupabaseServerClient();
    let query = supabase
      .from("invoices")
      .select("id, invoice_no, student_id, total_amount, status, due_date, students(full_name, admission_no), invoice_items(id, title, category, amount)")
      .eq("school_id", schoolId)
      .order("created_at", { ascending: false });

    if (role === "student") {
      const { data: stu } = await supabase
        .from("students")
        .select("id")
        .eq("school_id", schoolId)
        .eq("user_id", dbUserId)
        .maybeSingle();
      if (!stu?.id) return apiOk({ invoices: [] });
      query = query.eq("student_id", stu.id);
    } else if (role === "parent") {
      const { data: links } = await supabase
        .from("student_parents")
        .select("student_id")
        .eq("parent_id", dbUserId);
      const studentIds = (links || []).map((l: any) => l.student_id);
      if (studentIds.length === 0) return apiOk({ invoices: [] });
      query = query.in("student_id", studentIds);
    }

    const { data, error } = await query;
    if (error) return apiError("Failed to load invoices", 500);
    return apiOk({ invoices: data ?? [] });
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(
      status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to load invoices",
      status === 401 || status === 403 ? status : 500
    );
  }
}
