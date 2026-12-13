import { apiError, apiOk } from "@/lib/api/errors";
import { requireApiRole } from "@/lib/api/auth";
import { telemetrySchema } from "@/lib/api/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const { schoolId } = await requireApiRole("admin", "driver");
    if (!schoolId) return apiError("Missing school context", 403);

    const parsed = telemetrySchema.safeParse(await req.json());
    if (!parsed.success) return apiError("Invalid location payload", 400);

    const supabase = await createSupabaseServerClient();
    const { data: bus, error: busError } = await supabase
      .from("buses")
      .select("id, bus_number, school_id")
      .eq("bus_number", parsed.data.bus_id)
      .eq("school_id", schoolId)
      .maybeSingle();

    if (busError || !bus) return apiError("Bus not found", 404);

    const { data: route } = await supabase
      .from("routes")
      .select("id")
      .eq("bus_id", bus.id)
      .eq("school_id", schoolId)
      .limit(1)
      .maybeSingle();

    if (!route?.id) return apiError("Active route not found for bus", 404);

    const { data, error } = await supabase
      .from("bus_telemetry")
      .insert({
        route_id: route.id,
        lat: parsed.data.lat,
        lng: parsed.data.lng,
        speed: parsed.data.speed,
        heading: parsed.data.heading,
        delay_minutes: parsed.data.delay_minutes,
        is_offline: parsed.data.is_offline,
        is_simulated: false,
      })
      .select()
      .single();

    if (error) return apiError("Failed to record location update", 500);
    return apiOk({ update: data });
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(
      status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to record location update",
      status === 401 || status === 403 ? status : 500
    );
  }
}
