import { NextResponse } from "next/server";
import crypto from "crypto";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const chatId = typeof body.chatId === "string" ? body.chatId.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const otp = typeof body.otp === "string" ? body.otp.trim() : "";

    if ((!chatId && !email) || !otp) {
      return NextResponse.json({ error: "Email or chatId and otp are required" }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();
    const identifier = email || `${chatId}@telegram.orbitus`;

    const { data: otps, error: fetchError } = await supabase.rpc("get_latest_otp_challenge", {
      p_identifier: identifier,
    });

    const record = Array.isArray(otps) ? otps[0] : otps;
    if (fetchError || !record) {
      return NextResponse.json({ error: "Invalid or expired OTP." }, { status: 401 });
    }

    if (new Date() > new Date(record.expires_at)) {
      return NextResponse.json({ error: "OTP has expired." }, { status: 401 });
    }

    if (record.attempts_count >= record.max_attempts) {
      return NextResponse.json({ error: "Maximum attempts exceeded." }, { status: 429 });
    }

    const computedHash = crypto.createHmac("sha256", record.salt).update(otp).digest("hex");
    const computedBuf = Buffer.from(computedHash, "utf8");
    const storedBuf = Buffer.from(record.otp_hash, "utf8");
    const isMatch = computedBuf.length === storedBuf.length && crypto.timingSafeEqual(computedBuf, storedBuf);

    await supabase.rpc("finish_otp_challenge", {
      p_id: record.id,
      p_consumed: isMatch,
    });

    if (!isMatch) {
      return NextResponse.json({ error: "Incorrect OTP." }, { status: 401 });
    }

    if (process.env.NEXT_PUBLIC_DEV_MODE === "true") {
      const cookieStore = cookies();
      cookieStore.set("orbitus_demo_role", "student", { path: "/", maxAge: 86400, sameSite: "lax" });
    }

    return NextResponse.json({ success: true, message: "OTP verified successfully." });
  } catch (error) {
    console.error("Verify OTP Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
