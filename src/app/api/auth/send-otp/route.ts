import { NextResponse } from "next/server";
import crypto from "crypto";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { sendLoginOtpEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const chatId = typeof body.chatId === "string" ? body.chatId.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!chatId && !email) {
      return NextResponse.json({ error: "Either email or chatId is required" }, { status: 400 });
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    const salt = crypto.randomBytes(16).toString("hex");
    const otpHash = crypto.createHmac("sha256", salt).update(otp).digest("hex");

    const now = new Date();
    const expiresAt = new Date(now.getTime() + 5 * 60 * 1000);
    const resendAfter = new Date(now.getTime() + 60 * 1000);
    const identifier = email || `${chatId}@telegram.orbitus`;

    const supabase = await createSupabaseServerClient();
    const { error: dbError } = await supabase.rpc("create_otp_challenge", {
      p_identifier: identifier,
      p_otp_hash: otpHash,
      p_salt: salt,
      p_expires_at: expiresAt.toISOString(),
      p_resend_after: resendAfter.toISOString(),
    });

    if (dbError) {
      console.error("Database error saving OTP:", dbError);
      return NextResponse.json({ error: "Failed to store OTP securely." }, { status: 500 });
    }

    if (email) {
      const emailRes = await sendLoginOtpEmail({
        to: email,
        otp,
        minutesValid: 5,
      });
      if (!emailRes.success) {
        console.warn("Email OTP delivery failed:", emailRes.error);
        if (process.env.NODE_ENV === "production") {
          return NextResponse.json({ error: emailRes.error || "Failed to deliver email OTP." }, { status: 500 });
        }
      }
      return NextResponse.json({
        success: true,
        channel: "email",
        message: "Verification code sent to your email address",
      });
    }

    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (token) {
      const message = `*Orbitus School Security*\n\nYour one-time verification code is:\n\`${otp}\`\n\n_Valid for 5 minutes. Do not share this with anyone._`;
      const telegramRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: "Markdown",
        }),
      });
      const data = await telegramRes.json();
      if (!data.ok && process.env.NODE_ENV === "production") {
        return NextResponse.json({ error: data.description }, { status: 500 });
      }
    }

    return NextResponse.json({ success: true, channel: "telegram", message: "OTP dispatched successfully" });
  } catch (error) {
    console.error("Send OTP Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
