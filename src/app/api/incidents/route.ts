import { apiError, apiOk } from "@/lib/api/errors";
import { requireApiUser } from "@/lib/api/auth";
import { incidentSchema } from "@/lib/api/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const { user, schoolId } = await requireApiUser();
    if (!schoolId) return apiError("Missing school context", 403);

    const parsed = incidentSchema.safeParse(await req.json());
    if (!parsed.success) return apiError("Invalid incident payload", 400);

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("incidents")
      .insert({
        school_id: schoolId,
        reported_by: user.id,
        kind: parsed.data.kind,
        summary: parsed.data.summary,
        details: parsed.data.details ?? {},
        status: "open",
      })
      .select()
      .single();

    if (error) return apiError("Failed to create incident", 500);
    return apiOk({ incident: data }, 201);
  } catch (err) {
    const status = (err as { status?: number }).status === 401 ? 401 : 500;
    return apiError(status === 401 ? "Unauthorized" : "Failed to create incident", status);
  }
}
