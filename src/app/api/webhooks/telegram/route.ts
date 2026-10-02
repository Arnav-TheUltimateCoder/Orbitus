import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    // 1. Verify incoming Telegram secret token header (security)
    const secretToken = req.headers.get("x-telegram-bot-api-secret-token");
    if (secretToken !== process.env.TELEGRAM_WEBHOOK_SECRET) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const update = await req.json();

    // Check if the update contains a text message
    if (!update.message || !update.message.text) {
      return NextResponse.json({ ok: true });
    }

    const chatId = update.message.chat.id;
    const text: string = update.message.text.trim();

    // 2. Handle /start <token_or_admission_no>
    if (text.startsWith("/start")) {
      const parts = text.split(" ");
      const linkParam = parts[1]; // e.g., "GR-2024-418" or a temporary registration token

      const botToken = process.env.TELEGRAM_BOT_TOKEN;

      if (!linkParam) {
        // Normal /start with no parameters
        if (botToken) {
          await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: chatId,
              text: "👋 Welcome to *Orbitus*!\n\nTo link this account to your student or faculty profile, click the Telegram Connect button inside your Orbitus portal.",
              parse_mode: "Markdown",
            }),
          });
        }
        return NextResponse.json({ ok: true });
      }

      // 3. Link the chatId to the user profile in Supabase
      const supabase = await createSupabaseServerClient();

      // Look up student by admission number, registration code, or user ID
      // Assuming 'students' table has 'telegram_chat_id' or we will map it elsewhere.
      const { data: student, error } = await supabase
        .from("students")
        .update({ telegram_chat_id: chatId.toString() })
        .eq("admission_no", linkParam)
        .select("first_name, admission_no")
        .single();

      let replyMessage = "";

      if (error || !student) {
        replyMessage = `⚠️ *Account Link Failed*\n\nWe couldn't match registration code \`${linkParam}\`. Please verify your code in the Orbitus portal.`;
      } else {
        replyMessage = `✅ *Account Linked Successfully!*\n\nWelcome, *${student.first_name}* (\`${student.admission_no}\`). You will now receive instant attendance notices, campus passes, and login OTPs right here.`;
      }

      if (botToken) {
        await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: chatId,
            text: replyMessage,
            parse_mode: "Markdown",
          }),
        });
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Webhook processing error:", error);
    return NextResponse.json({ ok: true }); // Return 200 so Telegram stops retrying bad payloads
  }
}
