import { apiError, apiOk } from "@/lib/api/errors";
import { requireApiRole } from "@/lib/api/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const { schoolId } = await requireApiRole("admin", "receptionist", "admissions_officer");
    if (!schoolId) return apiError("Missing school context", 403);

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("appointments")
      .select("id, visitor_name, purpose, staff_name, appointment_date, appointment_time, status, created_at")
      .eq("school_id", schoolId)
      .order("appointment_date", { ascending: false });

    if (error) return apiError("Failed to load appointments", 500);
    return apiOk({ appointments: data ?? [] });
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(
      status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to load appointments",
      status === 401 || status === 403 ? status : 500
    );
  }
}

export async function POST(req: Request) {
  try {
    const { schoolId, dbUserId } = await requireApiRole("admin", "receptionist", "admissions_officer");
    if (!schoolId) return apiError("Missing school context", 403);

    const body = await req.json();
    const visitorName = typeof body.visitorName === "string" ? body.visitorName.trim() : "";
    const purpose = typeof body.purpose === "string" ? body.purpose.trim() : "";
    const staffName = typeof body.staffName === "string" ? body.staffName.trim() : "";
    const date = typeof body.date === "string" ? body.date.trim() : "";
    const time = typeof body.time === "string" ? body.time.trim() : "";

    if (!visitorName || !purpose || !staffName || !date || !time) {
      return apiError("Visitor, purpose, staff, date, and time are required", 400);
    }

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("appointments")
      .insert({
        school_id: schoolId,
        visitor_name: visitorName,
        purpose,
        staff_name: staffName,
        appointment_date: date,
        appointment_time: time,
        status: "Scheduled",
        created_by: dbUserId,
      })
      .select()
      .single();

    if (error) return apiError("Failed to schedule appointment", 500);
    return apiOk({ appointment: data }, 201);
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(
      status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to schedule appointment",
      status === 401 || status === 403 ? status : 500
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const { schoolId } = await requireApiRole("admin", "receptionist", "admissions_officer");
    if (!schoolId) return apiError("Missing school context", 403);

    const body = await req.json();
    const id = typeof body.id === "string" ? body.id : "";
    const allowed = new Set(["Scheduled", "Arrived", "Completed", "Cancelled"]);
    const statusVal = typeof body.status === "string" && allowed.has(body.status) ? body.status : "";
    if (!id || !statusVal) return apiError("Valid appointment id and status are required", 400);

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("appointments")
      .update({ status: statusVal, updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("school_id", schoolId)
      .select()
      .single();

    if (error) return apiError("Failed to update appointment", 500);
    return apiOk({ appointment: data });
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(
      status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to update appointment",
      status === 401 || status === 403 ? status : 500
    );
  }
}
