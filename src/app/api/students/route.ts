import { apiError, apiOk } from "@/lib/api/errors";
import { requireApiRole } from "@/lib/api/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    await requireApiRole("admin", "teacher");
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("students")
      .select("id, full_name, grade, admission_no, digital_id, section_id")
      .order("full_name");

    if (error) return apiError("Failed to load students", 500);
    return apiOk({ students: data ?? [] });
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to load students", status === 401 || status === 403 ? status : 500);
  }
}
