import { NextRequest, NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const requestedSchool = request.headers.get("x-school-id");
    const ctx = await requireApiUser(requestedSchool);
    if (!ctx.schoolId) {
      return NextResponse.json({ error: "Tenant context missing" }, { status: 403 });
    }

    const rawText = await request.text();
    const pythonApiUrl = process.env.NEXT_PUBLIC_PYTHON_API_URL;
    const supabase = await createSupabaseServerClient();

    if (pythonApiUrl) {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      if (accessToken) {
        const upstream = await fetch(`${pythonApiUrl.replace(/\/$/, "")}/api/v1/sync/batch`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
            "X-School-ID": ctx.schoolId,
          },
          body: rawText,
        });
        const text = await upstream.text();
        return new NextResponse(text, {
          status: upstream.status,
          headers: { "Content-Type": upstream.headers.get("content-type") || "application/json" },
        });
      }
    }

    // Native Next.js + Supabase idempotent batch processor
    let batch: { mutations?: any[] };
    try {
      batch = JSON.parse(rawText);
    } catch {
      return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
    }

    const mutations = Array.isArray(batch.mutations) ? batch.mutations.slice(0, 200) : [];
    const processed: string[] = [];
    const skipped: string[] = [];
    const errors: { mutation_id: string; error: string }[] = [];

    for (const mutation of mutations) {
      const mutationId = typeof mutation?.mutation_id === "string" ? mutation.mutation_id : "";
      const entityType = mutation?.entity_type;
      const payload = mutation?.payload || {};

      if (mutationId.length < 16 || mutationId.length > 128 || !["attendance", "notice", "grade"].includes(entityType)) {
        errors.push({ mutation_id: mutationId || "unknown", error: "Invalid mutation envelope" });
        continue;
      }

      const { data: existing } = await supabase
        .from("sync_receipts")
        .select("mutation_id")
        .eq("tenant_id", ctx.schoolId)
        .eq("mutation_id", mutationId)
        .limit(1);

      if (existing && existing.length > 0) {
        skipped.push(mutationId);
        continue;
      }

      try {
        if (entityType === "attendance") {
          if (!ctx.isSuperAdmin && !["admin", "teacher"].includes(ctx.role)) {
            throw new Error("Insufficient role for attendance sync");
          }
          const studentId = payload.student_id;
          const sessionDate = payload.session_date;
          const status = payload.status;
          if (!studentId || !sessionDate || !["present", "absent", "late", "excused"].includes(status)) {
            throw new Error("Invalid attendance mutation");
          }
          const { error: attErr } = await supabase
            .from("attendance")
            .upsert(
              {
                school_id: ctx.schoolId,
                student_id: studentId,
                marked_by: ctx.dbUserId,
                session_date: sessionDate,
                status,
              },
              { onConflict: "student_id,session_date" }
            );
          if (attErr) throw new Error(attErr.message);
        } else if (entityType === "notice") {
          if (!ctx.isSuperAdmin && !["admin", "teacher", "receptionist"].includes(ctx.role)) {
            throw new Error("Insufficient role for notice sync");
          }
          const title = typeof payload.title === "string" ? payload.title.trim() : "";
          const content = typeof payload.content === "string" ? payload.content.trim() : "";
          if (!title || !content) {
            throw new Error("Invalid notice mutation");
          }
          const { error: noticeErr } = await supabase.from("notices").insert({
            school_id: ctx.schoolId,
            title,
            content,
            category: "general",
            priority: ["low", "normal", "high", "urgent", "critical"].includes(payload.priority) ? payload.priority : "normal",
            target_roles: [payload.target_audience || "all"],
            published_by: ctx.dbUserId,
            published_at: new Date().toISOString(),
          });
          if (noticeErr) throw new Error(noticeErr.message);
        }

        const { error: receiptErr } = await supabase.from("sync_receipts").insert({
          mutation_id: mutationId,
          tenant_id: ctx.schoolId,
          user_id: ctx.dbUserId,
          entity_type: entityType,
          payload,
        });
        if (receiptErr) throw new Error(receiptErr.message);

        processed.push(mutationId);
      } catch (err: any) {
        errors.push({ mutation_id: mutationId, error: err?.message || "Sync processing failed" });
      }
    }

    return NextResponse.json({ processed, skipped, errors });
  } catch (err) {
    const status = (err as { status?: number }).status;
    return NextResponse.json(
      { error: status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Sync failed" },
      { status: status === 401 || status === 403 ? status : 500 }
    );
  }
}
