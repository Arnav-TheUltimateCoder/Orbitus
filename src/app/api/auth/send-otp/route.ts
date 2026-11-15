import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function POST(req: Request) {
  try {
    const { chatId } = await req.json();

    if (!chatId) {
      return NextResponse.json({ error: "chatId is required" }, { status: 400 });
    }

    // Generate a secure 6-digit random code
    const otp = crypto.randomInt(100000, 999999).toString();

    // Telegram Bot API call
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

      if (!data.ok) {
        console.error("Telegram API Error:", data.description);
        // Continue anyway in dev if we want to test locally without breaking
        if (process.env.NODE_ENV === 'production') {
          return NextResponse.json({ error: data.description }, { status: 500 });
        }
      }
    } else {
      console.warn("TELEGRAM_BOT_TOKEN is not set. OTP generated but not sent via Telegram:", otp);
    }

    // Hash the OTP for secure storage
    const salt = crypto.randomBytes(16).toString('hex');
    const otpHash = crypto.createHmac('sha256', salt).update(otp).digest('hex');

    const supabase = await createSupabaseServerClient();
    
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 5 * 60 * 1000); // 5 minutes
    const resendAfter = new Date(now.getTime() + 60 * 1000); // 1 minute cooldown

    // Store in email_otps, using chatId@telegram.orbitus to satisfy the email field constraint
    const identifier = `${chatId}@telegram.orbitus`;

    const { error: dbError } = await supabase.from('email_otps').insert({
      email: identifier,
      otp_hash: otpHash,
      salt: salt,
      purpose: 'login',
      expires_at: expiresAt.toISOString(),
      resend_after: resendAfter.toISOString(),
      max_attempts: 3
    });

    if (dbError) {
      console.error("Database error saving OTP:", dbError);
      return NextResponse.json({ error: "Failed to store OTP securely." }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: "OTP dispatched successfully" });

  } catch (error) {
    console.error("Send OTP Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
