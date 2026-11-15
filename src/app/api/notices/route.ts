import { apiError, apiOk } from "@/lib/api/errors";
import { requireApiUser } from "@/lib/api/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    await requireApiUser();
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("notices")
      .select("*, created_by_user:users(id, full_name, email)")
      .order("created_at", { ascending: false });

    if (error) {
      // Fallback if relation join fails
      const { data: simpleData, error: simpleError } = await supabase
        .from("notices")
        .select("*")
        .order("created_at", { ascending: false });
      
      if (!simpleError && simpleData) {
        return apiOk({ notices: simpleData });
      }
      return apiOk({ notices: [] });
    }
    return apiOk({ notices: data ?? [] });
  } catch (err) {
    return apiOk({ notices: [] });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireApiUser();
    const supabase = await createSupabaseServerClient();
    
    const body = await req.json();
    const { title, content, priority, target_audience, target_grade, attachment_url, school_id } = body;

    if (!title || !content || !priority || !target_audience || !school_id) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    let authorId = user.user.id;
    if (authorId === "00000000-0000-0000-0000-000000000000") {
      // In demo mode, fetch the first admin in this school to bypass FK constraint
      const { data: adminUser } = await supabase
        .from('users')
        .select('id')
        .eq('school_id', school_id)
        .eq('role', 'admin')
        .limit(1)
        .single();
      
      if (adminUser) {
        authorId = adminUser.id;
      } else {
        return NextResponse.json({ error: "Please add at least one user to the Directory to publish notices." }, { status: 400 });
      }
    }

    // Insert into Supabase
    const { data: notice, error: dbError } = await supabase
      .from("notices")
      .insert({
        title,
        body: content,
        priority,
        target_audience,
        target_grade,
        attachment_url,
        school_id,
        created_by: authorId
      })
      .select()
      .single();

    if (dbError) {
      console.error("Failed to insert notice:", dbError);
      return NextResponse.json({ error: "Failed to create notice in database" }, { status: 500 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://orbitus.local";
    const noticeUrl = `${appUrl}/notices`;

    // Dispatch OneSignal Web Push
    const osAppId = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID;
    const osRestKey = process.env.ONESIGNAL_REST_API_KEY;

    if (osAppId && osRestKey && osRestKey !== "YOUR_ONESIGNAL_REST_API_KEY") {
      try {
        const osPayload: any = {
          app_id: osAppId,
          contents: { en: content.substring(0, 100) + (content.length > 100 ? "..." : "") },
          headings: { en: `[${priority.toUpperCase()}] ${title}` },
          url: noticeUrl,
        };

        // If emergency or urgent, ignore category preferences and send to all (or role filtered)
        if (priority === "emergency" || priority === "urgent" || priority === "critical") {
          if (target_audience !== "all") {
            osPayload.filters = [
              { field: "tag", key: "role", relation: "=", value: target_audience }
            ];
          } else {
            osPayload.included_segments = ["Subscribed Users"];
          }
        } else {
          // Standard priority: Apply category tag filter if category exists, and combine with role if needed
          const category = body.category; // Optional category passed in body
          
          if (category) {
            osPayload.filters = [
              { field: "tag", key: category, relation: "=", value: "1" }
            ];
            
            // Combine with role filter if not "all"
            if (target_audience !== "all") {
              osPayload.filters.push({ operator: "AND" });
              osPayload.filters.push({ field: "tag", key: "role", relation: "=", value: target_audience });
            }
          } else {
             if (target_audience !== "all") {
               osPayload.filters = [
                 { field: "tag", key: "role", relation: "=", value: target_audience }
               ];
             } else {
               osPayload.included_segments = ["Subscribed Users"];
             }
          }
        }

        await fetch("https://onesignal.com/api/v1/notifications", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Basic ${osRestKey}`
          },
          body: JSON.stringify(osPayload)
        });
      } catch (e) {
        console.error("OneSignal error:", e);
      }
    }

    // Dispatch Telegram Admin Notification
    const telegramToken = process.env.TELEGRAM_BOT_TOKEN;
    const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID; // Can be a channel ID like @orbitus_announcements

    if (telegramToken && adminChatId) {
      try {
        const tgMessage = `📢 *New Circular Published*\n\n*Title:* ${title}\n*Priority:* ${priority}\n*Audience:* ${target_audience}\n\n${content.substring(0, 200)}...\n\n[View on Orbitus](${noticeUrl})`;
        await fetch(`https://api.telegram.org/bot${telegramToken}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: adminChatId,
            text: tgMessage,
            parse_mode: "Markdown"
          })
        });
      } catch (e) {
        console.error("Telegram error:", e);
      }
    }

    return NextResponse.json({ success: true, notice });
  } catch (error) {
    console.error("Publish notice error:", error);
    const status = (error as { status?: number }).status === 401 ? 401 : 500;
    return NextResponse.json({ error: "Failed to publish notice" }, { status });
  }
}
