import { apiError, apiOk } from "@/lib/api/errors";
import { requireApiRole } from "@/lib/api/auth";
import { telemetrySchema } from "@/lib/api/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const { schoolId } = await requireApiRole("admin", "driver");
    if (!schoolId) return apiError("Missing school context", 403);

    const parsed = telemetrySchema.safeParse(await req.json());
    if (!parsed.success) return apiError("Invalid telemetry payload", 400);

    const supabase = await createSupabaseServerClient();
    const { data: bus, error: busError } = await supabase
      .from("buses")
      .select("id, bus_code, school_id")
      .eq("bus_code", parsed.data.bus_id)
      .eq("school_id", schoolId)
      .maybeSingle();

    if (busError || !bus) return apiError("Bus not found", 404);

    const { data, error } = await supabase
      .from("bus_telemetry")
      .upsert(
        {
          school_id: schoolId,
          bus_id: bus.id,
          bus_code: bus.bus_code,
          lat: parsed.data.lat,
          lng: parsed.data.lng,
          speed: parsed.data.speed,
          heading: parsed.data.heading,
          delay_minutes: parsed.data.delay_minutes,
          is_offline: parsed.data.is_offline,
        },
        { onConflict: "bus_id" }
      )
      .select()
      .single();

    if (error) return apiError("Failed to ingest telemetry", 500);
    return apiOk({ telemetry: data });
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to ingest telemetry", status === 401 || status === 403 ? status : 500);
  }
}
