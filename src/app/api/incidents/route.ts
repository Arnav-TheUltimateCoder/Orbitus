import crypto from "crypto";
import { apiError, apiOk } from "@/lib/api/errors";
import { requireApiUser } from "@/lib/api/auth";
import { incidentSchema } from "@/lib/api/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const ALLOWED_CATEGORIES = new Set(["transport", "medical", "safety", "infrastructure", "welfare", "other"]);
const ALLOWED_SEVERITIES = new Set(["low", "medium", "high", "critical"]);

export async function GET() {
  try {
    const { schoolId } = await requireApiUser();
    if (!schoolId) return apiError("Missing school context", 403);

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("incidents")
      .select("*")
      .eq("school_id", schoolId)
      .order("created_at", { ascending: false });

    if (error) return apiError("Failed to load incidents", 500);
    return apiOk({ incidents: data ?? [] });
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(
      status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to load incidents",
      status === 401 || status === 403 ? status : 500
    );
  }
}

export async function POST(req: Request) {
  try {
    const { dbUserId, schoolId } = await requireApiUser();
    if (!schoolId) return apiError("Missing school context", 403);

    const rawBody = await req.json();
    const parsed = incidentSchema.safeParse(rawBody);
    if (!parsed.success) return apiError("Invalid incident payload", 400);

    const rawCategory = parsed.data.kind.toLowerCase();
    const category = ALLOWED_CATEGORIES.has(rawCategory) ? rawCategory : "other";
    const rawSeverity = typeof rawBody.severity === "string" ? rawBody.severity.toLowerCase() : "medium";
    const severity = ALLOWED_SEVERITIES.has(rawSeverity) ? rawSeverity : "medium";
    const incidentNo = `INC-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("incidents")
      .insert({
        school_id: schoolId,
        incident_no: incidentNo,
        category,
        severity,
        title: parsed.data.summary.slice(0, 140),
        description: parsed.data.summary,
        location: typeof rawBody.location === "string" ? rawBody.location : null,
        reported_by: dbUserId,
        status: "open",
      })
      .select()
      .single();

    if (error) return apiError("Failed to create incident", 500);
    return apiOk({ incident: data }, 201);
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(
      status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to create incident",
      status === 401 || status === 403 ? status : 500
    );
  }
}
