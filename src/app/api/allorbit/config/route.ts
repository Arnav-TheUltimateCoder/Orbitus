import crypto from "crypto";
import { NextRequest } from "next/server";
import { z } from "zod";
import { apiError, apiOk } from "@/lib/api/errors";
import { requireApiRole } from "@/lib/api/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ALLORBIT_APPS } from "@/lib/allorbit/registry";

const toggleSchema = z.object({
  appId: z.string().min(2).max(64),
  isEnabled: z.boolean(),
});

export async function GET() {
  try {
    const { schoolId } = await requireApiRole(
      "admin",
      "teacher",
      "receptionist",
      "admissions_officer",
      "accountant",
      "driver"
    );
    if (!schoolId) return apiError("Missing school context", 403);

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("allorbit_app_configs")
      .select("app_id, is_enabled, config, updated_at")
      .eq("school_id", schoolId);

    if (error) {
      // Graceful fallback if migration 11 is not yet applied
      return apiOk({ disabledApps: [], source: "registry-default" });
    }

    const disabledApps = (data || [])
      .filter((row: any) => row.is_enabled === false)
      .map((row: any) => row.app_id);

    return apiOk({ disabledApps, configs: data || [], source: "supabase" });
  } catch (err: any) {
    if (err?.status) return apiError(err.message, err.status);
    return apiError("Failed to load AllOrbit configuration", 500);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { user, schoolId } = await requireApiRole("admin");
    if (!schoolId) return apiError("Missing school context", 403);

    const parsed = toggleSchema.safeParse(await req.json());
    if (!parsed.success) return apiError("Invalid AllOrbit configuration payload", 400);

    const { appId, isEnabled } = parsed.data;
    const targetApp = ALLORBIT_APPS.find((a) => a.id === appId);
    if (!targetApp) return apiError("Unknown AllOrbit application", 404);

    const supabase = await createSupabaseServerClient();

    // Enforce dependency safety before disabling
    if (!isEnabled) {
      const { data: existingRows } = await supabase
        .from("allorbit_app_configs")
        .select("app_id, is_enabled")
        .eq("school_id", schoolId);

      const disabledSet = new Set(
        (existingRows || []).filter((r: any) => r.is_enabled === false).map((r: any) => r.app_id)
      );

      const blockingDependents = ALLORBIT_APPS.filter(
        (other) => !disabledSet.has(other.id) && other.dependencies.includes(appId)
      );

      if (blockingDependents.length > 0) {
        return apiError(
          `Cannot disable ${targetApp.name}: required by ${blockingDependents.map((d) => d.shortName).join(", ")}.`,
          409
        );
      }
    }

    const { error: upsertErr } = await supabase
      .from("allorbit_app_configs")
      .upsert(
        {
          school_id: schoolId,
          app_id: appId,
          is_enabled: isEnabled,
          updated_by: user.id,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "school_id,app_id" }
      );

    if (upsertErr) {
      return apiError("AllOrbit configuration table not migrated yet; local fallback active.", 503);
    }

    // Emit traceable domain event (best-effort)
    await supabase.from("allorbit_domain_events").insert({
      school_id: schoolId,
      event_type: isEnabled ? "allorbit.app.enabled" : "allorbit.app.disabled",
      source_app: "orbit-erp",
      correlation_id: crypto.randomUUID(),
      idempotency_key: `cfg:${schoolId}:${appId}:${Date.now()}`,
      payload: { app_id: appId, is_enabled: isEnabled, actor_id: user.id },
      status: "processed",
      processed_at: new Date().toISOString(),
    });

    return apiOk({ appId, isEnabled, persisted: true });
  } catch (err: any) {
    if (err?.status) return apiError(err.message, err.status);
    return apiError("Failed to update AllOrbit configuration", 500);
  }
}
