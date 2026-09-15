import { apiError, apiOk } from "@/lib/api/errors";
import { requireApiRole } from "@/lib/api/auth";
import { attendanceSchema } from "@/lib/api/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const { schoolId, user } = await requireApiRole("admin", "teacher");
    if (!schoolId) return apiError("Missing school context", 403);

    const parsed = attendanceSchema.safeParse(await req.json());
    if (!parsed.success) return apiError("Invalid attendance payload", 400);

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("attendance")
      .upsert(
        {
          school_id: schoolId,
          student_id: parsed.data.student_id,
          marked_by: user.id,
          status: parsed.data.status,
          session_date: parsed.data.session_date,
          notes: parsed.data.notes,
        },
        { onConflict: "student_id,session_date" }
      )
      .select()
      .single();

    if (error) return apiError("Failed to save attendance", 500);
    return apiOk({ attendance: data }, 201);
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to save attendance", status === 401 || status === 403 ? status : 500);
  }
}
