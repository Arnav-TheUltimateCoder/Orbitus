import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';

export async function POST(req: Request) {
  try {
    const { chatId, otp } = await req.json();

    if (!chatId || !otp) {
      return NextResponse.json({ error: "chatId and otp are required" }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();
    const identifier = `${chatId}@telegram.orbitus`;

    // Find the latest active OTP for this identifier
    const { data: otps, error: fetchError } = await supabase
      .from('email_otps')
      .select('*')
      .eq('email', identifier)
      .eq('is_consumed', false)
      .order('created_at', { ascending: false })
      .limit(1);

    if (fetchError || !otps || otps.length === 0) {
      return NextResponse.json({ error: "Invalid or expired OTP." }, { status: 401 });
    }

    const record = otps[0];
    
    // Check expiration
    if (new Date() > new Date(record.expires_at)) {
      return NextResponse.json({ error: "OTP has expired." }, { status: 401 });
    }

    // Check attempt limit
    if (record.attempts_count >= record.max_attempts) {
      return NextResponse.json({ error: "Maximum attempts exceeded." }, { status: 429 });
    }

    // Hash the provided OTP with the stored salt
    const computedHash = crypto.createHmac('sha256', record.salt).update(otp).digest('hex');

    // Secure constant-time comparison
    const isMatch = crypto.timingSafeEqual(Buffer.from(computedHash), Buffer.from(record.otp_hash));

    // Increment attempts count regardless of success
    await supabase
      .from('email_otps')
      .update({ attempts_count: record.attempts_count + 1 })
      .eq('id', record.id);

    if (!isMatch) {
      return NextResponse.json({ error: "Incorrect OTP." }, { status: 401 });
    }

    // Mark as consumed
    await supabase
      .from('email_otps')
      .update({ is_consumed: true, consumed_at: new Date().toISOString() })
      .eq('id', record.id);

    // TODO: Issue session / Set HttpOnly cookie for the user based on chatId
    // For now, we simulate a successful login
    // In production, we would map the chatId to a user ID in the identities table
    
    // Set mock demo role for UI testing
    const cookieStore = cookies();
    cookieStore.set('orbitus_demo_role', 'student', { path: '/', maxAge: 86400, sameSite: 'lax' });

    return NextResponse.json({ success: true, message: "OTP verified successfully." });

  } catch (error) {
    console.error("Verify OTP Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
