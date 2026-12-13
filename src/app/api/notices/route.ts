import { apiError, apiOk } from "@/lib/api/errors";
import { requireApiRole, requireApiUser } from "@/lib/api/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

const ALLOWED_CATEGORIES = new Set(["general", "urgent", "academic", "transport", "event", "administrative"]);
const ALLOWED_PRIORITIES = new Set(["low", "normal", "high", "urgent", "critical"]);

export async function GET() {
  try {
    const { schoolId } = await requireApiUser();
    if (!schoolId) return apiOk({ notices: [] });

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("notices")
      .select("id, school_id, title, content, category, priority, target_roles, published_by, published_at, created_at, publisher:users!published_by(id, full_name, email)")
      .eq("school_id", schoolId)
      .order("created_at", { ascending: false });

    if (error) {
      const { data: simpleData } = await supabase
        .from("notices")
        .select("*")
        .eq("school_id", schoolId)
        .order("created_at", { ascending: false });
      return apiOk({ notices: simpleData ?? [] });
    }
    return apiOk({ notices: data ?? [] });
  } catch (err) {
    const status = (err as { status?: number }).status;
    if (status === 401) return apiError("Unauthorized", 401);
    return apiOk({ notices: [] });
  }
}

export async function POST(req: Request) {
  try {
    const { schoolId, dbUserId } = await requireApiRole("admin", "teacher", "receptionist");
    if (!schoolId) return apiError("Missing school context", 403);

    const supabase = await createSupabaseServerClient();
    const body = await req.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const content = typeof body.content === "string" ? body.content.trim() : "";
    const rawPriority = typeof body.priority === "string" ? body.priority.toLowerCase() : "normal";
    const rawCategory = typeof body.category === "string" ? body.category.toLowerCase() : "academic";
    const targetAudience = typeof body.target_audience === "string" ? body.target_audience.toLowerCase() : "all";

    if (!title || !content) {
      return NextResponse.json({ error: "Title and content are required" }, { status: 400 });
    }

    if (body.school_id && body.school_id !== schoolId) {
      return NextResponse.json({ error: "School context mismatch" }, { status: 403 });
    }

    const mappedCategory = rawCategory === "transit" ? "transport" : ALLOWED_CATEGORIES.has(rawCategory) ? rawCategory : "general";
    const mappedPriority = ALLOWED_PRIORITIES.has(rawPriority) ? rawPriority : "normal";

    const { data: notice, error: dbError } = await supabase
      .from("notices")
      .insert({
        school_id: schoolId,
        title,
        content,
        category: mappedCategory,
        priority: mappedPriority,
        target_roles: targetAudience === "all" ? ["all"] : [targetAudience],
        published_by: dbUserId,
        published_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (dbError || !notice) {
      console.error("Failed to insert notice:", dbError);
      return NextResponse.json({ error: dbError?.message || "Failed to create notice in database" }, { status: 500 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://orbitus.study";
    const noticeUrl = `${appUrl}/notices`;

    // Dispatch OneSignal Web Push
    const osAppId = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID;
    const osRestKey = process.env.ONESIGNAL_REST_API_KEY;
    if (osAppId && osRestKey && osRestKey !== "YOUR_ONESIGNAL_REST_API_KEY") {
      try {
        const osPayload: any = {
          app_id: osAppId,
          contents: { en: content.substring(0, 100) + (content.length > 100 ? "..." : "") },
          headings: { en: `[${mappedPriority.toUpperCase()}] ${title}` },
          url: noticeUrl,
        };
        if (targetAudience !== "all") {
          osPayload.filters = [{ field: "tag", key: "role", relation: "=", value: targetAudience }];
        } else {
          osPayload.included_segments = ["Subscribed Users"];
        }
        await fetch("https://onesignal.com/api/v1/notifications", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Basic ${osRestKey}` },
          body: JSON.stringify(osPayload),
        });
      } catch (e) {
        console.error("OneSignal error:", e);
      }
    }

    // Dispatch Telegram Admin Notification
    const telegramToken = process.env.TELEGRAM_BOT_TOKEN;
    const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID;
    if (telegramToken && adminChatId) {
      try {
        const tgMessage = `📢 *New Circular Published*\n\n*Title:* ${title}\n*Priority:* ${mappedPriority}\n*Audience:* ${targetAudience}\n\n${content.substring(0, 200)}...\n\n[View on Orbitus](${noticeUrl})`;
        await fetch(`https://api.telegram.org/bot${telegramToken}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: adminChatId, text: tgMessage, parse_mode: "Markdown" }),
        });
      } catch (e) {
        console.error("Telegram error:", e);
      }
    }

    return NextResponse.json({ success: true, notice });
  } catch (error) {
    console.error("Publish notice error:", error);
    const status = (error as { status?: number }).status;
    return NextResponse.json(
      { error: status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to publish notice" },
      { status: status === 401 || status === 403 ? status : 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { schoolId } = await requireApiRole("admin", "teacher");
    if (!schoolId) return apiError("Missing school context", 403);

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return apiError("Notice id is required", 400);

    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("notices").delete().eq("id", id).eq("school_id", schoolId);
    if (error) return apiError("Failed to delete notice", 500);
    return apiOk({ deleted: true });
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(
      status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to delete notice",
      status === 401 || status === 403 ? status : 500
    );
  }
}
