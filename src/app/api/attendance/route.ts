import { apiError, apiOk } from "@/lib/api/errors";
import { requireApiRole } from "@/lib/api/auth";
import { attendanceSchema } from "@/lib/api/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: Request) {
  try {
    const { schoolId } = await requireApiRole("admin", "teacher", "receptionist", "admissions_officer");
    if (!schoolId) return apiError("Missing school context", 403);

    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date") || new Date().toISOString().slice(0, 10);

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("attendance")
      .select("student_id, status, section_id, session_date, notes")
      .eq("school_id", schoolId)
      .eq("session_date", date);

    if (error) return apiError("Failed to load attendance", 500);
    return apiOk({ date, records: data ?? [] });
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(
      status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to load attendance",
      status === 401 || status === 403 ? status : 500
    );
  }
}

export async function POST(req: Request) {
  try {
    const { schoolId, dbUserId } = await requireApiRole("admin", "teacher");
    if (!schoolId) return apiError("Missing school context", 403);

    const body = await req.json();
    const supabase = await createSupabaseServerClient();

    // Support both batch `{ records: [...] }` and single-student upsert
    if (Array.isArray(body.records)) {
      const rowsToUpsert: any[] = [];
      for (const item of body.records) {
        const parsed = attendanceSchema.safeParse(item);
        if (!parsed.success) return apiError("Invalid attendance record in batch", 400);
        const sectionId = typeof item.section_id === "string" && UUID_RE.test(item.section_id) ? item.section_id : null;
        rowsToUpsert.push({
          school_id: schoolId,
          student_id: parsed.data.student_id,
          section_id: sectionId,
          marked_by: dbUserId,
          status: parsed.data.status,
          session_date: parsed.data.session_date || new Date().toISOString().slice(0, 10),
          notes: parsed.data.notes || null,
        });
      }

      if (rowsToUpsert.length === 0) return apiOk({ count: 0, attendance: [] }, 200);

      const { data, error } = await supabase
        .from("attendance")
        .upsert(rowsToUpsert, { onConflict: "student_id,session_date" })
        .select();

      if (error) {
        console.error("Batch attendance upsert error:", error.message);
        return apiError("Failed to save attendance", 500);
      }
      return apiOk({ count: data?.length ?? rowsToUpsert.length, attendance: data ?? [] }, 201);
    }

    const parsed = attendanceSchema.safeParse(body);
    if (!parsed.success) return apiError("Invalid attendance payload", 400);

    const sectionId = typeof body.section_id === "string" && UUID_RE.test(body.section_id) ? body.section_id : null;
    const { data, error } = await supabase
      .from("attendance")
      .upsert(
        {
          school_id: schoolId,
          student_id: parsed.data.student_id,
          section_id: sectionId,
          marked_by: dbUserId,
          status: parsed.data.status,
          session_date: parsed.data.session_date || new Date().toISOString().slice(0, 10),
          notes: parsed.data.notes || null,
        },
        { onConflict: "student_id,session_date" }
      )
      .select()
      .single();

    if (error) return apiError("Failed to save attendance", 500);
    return apiOk({ attendance: data }, 201);
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(
      status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to save attendance",
      status === 401 || status === 403 ? status : 500
    );
  }
}
