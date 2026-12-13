import crypto from "crypto";
import { apiError, apiOk } from "@/lib/api/errors";
import { requireApiRole } from "@/lib/api/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const { schoolId } = await requireApiRole("admin", "receptionist", "admissions_officer");
    if (!schoolId) return apiError("Missing school context", 403);

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("visitors")
      .select("id, name, phone, purpose, category, host_staff, vehicle_number, gate_pass_no, check_in, check_out, status, created_at")
      .eq("school_id", schoolId)
      .order("created_at", { ascending: false });

    if (error) return apiError("Failed to load visitors", 500);
    return apiOk({ visitors: data ?? [] });
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(
      status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to load visitors",
      status === 401 || status === 403 ? status : 500
    );
  }
}

export async function POST(req: Request) {
  try {
    const { schoolId, dbUserId } = await requireApiRole("admin", "receptionist", "admissions_officer");
    if (!schoolId) return apiError("Missing school context", 403);

    const body = await req.json();
    const name = typeof body.visitorName === "string" ? body.visitorName.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const hostStaff = typeof body.hostStaff === "string" ? body.hostStaff.trim() : "";
    const purpose = typeof body.purpose === "string" ? body.purpose.trim() : "School visit";
    const category = typeof body.category === "string" ? body.category.trim() : "Parent";
    const vehicleNumber = typeof body.vehicleNumber === "string" ? body.vehicleNumber.trim() : null;

    if (!name || !phone || !hostStaff) {
      return apiError("Visitor name, phone, and host staff are required", 400);
    }

    const gatePassNo = `PASS-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("visitors")
      .insert({
        school_id: schoolId,
        name,
        phone,
        purpose,
        category,
        host_staff: hostStaff,
        vehicle_number: vehicleNumber,
        gate_pass_no: gatePassNo,
        status: "active",
        check_in: new Date().toISOString(),
        created_by: dbUserId,
      })
      .select()
      .single();

    if (error) return apiError(error.message || "Failed to register visitor pass", 500);
    return apiOk({ visitor: data }, 201);
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(
      status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to register visitor pass",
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
    const nextStatus = body.status === "completed" ? "completed" : body.status === "denied" ? "denied" : "active";
    if (!id) return apiError("Visitor pass id is required", 400);

    const supabase = await createSupabaseServerClient();
    const updatePayload: Record<string, any> = { status: nextStatus };
    if (nextStatus === "completed") updatePayload.check_out = new Date().toISOString();

    const { data, error } = await supabase
      .from("visitors")
      .update(updatePayload)
      .eq("id", id)
      .eq("school_id", schoolId)
      .select()
      .single();

    if (error) return apiError("Failed to update visitor status", 500);
    return apiOk({ visitor: data });
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(
      status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to update visitor status",
      status === 401 || status === 403 ? status : 500
    );
  }
}
