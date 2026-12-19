/**
 * Multi-Channel Email Dispatch Service for Orbitus
 * Domain: orbitus.study
 * 
 * Channels:
 * 1. noreply@orbitus.study (Brevo Primary / Resend Failover)
 *    - School registration alerts, approval confirmations, fee/UPI receipts, attendance & bus transit alerts.
 * 2. otp@orbitus.study (Resend Primary / Brevo Failover)
 *    - Login OTPs, password resets, and overflow backup if Brevo daily limit is reached.
 */

import nodemailer from "nodemailer";
import { Resend } from "resend";

export type EmailChannel = "transactional" | "auth";

export interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  channel?: EmailChannel;
  from?: string;
}

export interface SendEmailResult {
  success: boolean;
  provider?: "brevo-smtp" | "brevo-rest" | "resend";
  channel: EmailChannel;
  from: string;
  messageId?: string;
  error?: string;
}

// Channel Default Sender Identities
export const EMAIL_CHANNELS = {
  transactional: {
    from: "Orbitus <noreply@orbitus.study>",
    email: "noreply@orbitus.study",
    primary: "brevo",
    failover: "resend",
  },
  auth: {
    from: "Orbitus Security <otp@orbitus.study>",
    email: "otp@orbitus.study",
    primary: "resend",
    failover: "brevo",
  },
} as const;

/**
 * Universal channel-aware dispatcher with automatic failover between Brevo and Resend.
 */
export async function sendEmail(options: SendEmailOptions): Promise<SendEmailResult> {
  const { to, subject, html, text, channel = "transactional", from } = options;
  const recipients = Array.isArray(to) ? to : [to];

  // Resolve sender identity according to channel specification
  const senderIdentity = from || (
    channel === "auth"
      ? (process.env.RESEND_OTP_FROM_EMAIL || EMAIL_CHANNELS.auth.from)
      : (process.env.BREVO_NOREPLY_FROM_EMAIL || EMAIL_CHANNELS.transactional.from)
  );

  // Helper: Attempt Brevo SMTP
  async function attemptBrevoSmtp(): Promise<{ ok: boolean; id?: string; err?: any }> {
    const brevoPass = process.env.BREVO_SMTP_PASSWORD || process.env.SMTP_PASSWORD;
    if (!brevoPass) return { ok: false, err: "Missing Brevo SMTP password" };

    try {
      const transporter = nodemailer.createTransport({
        host: process.env.BREVO_SMTP_HOST || "smtp-relay.brevo.com",
        port: Number(process.env.BREVO_SMTP_PORT) || 587,
        secure: false,
        auth: {
          user: process.env.BREVO_SMTP_USER || "a9ab5b001@smtp-brevo.com",
          pass: brevoPass,
        },
      });

      const info = await transporter.sendMail({
        from: senderIdentity,
        to: recipients.join(", "),
        subject,
        html,
        text,
      });

      return { ok: true, id: info.messageId };
    } catch (err: any) {
      return { ok: false, err };
    }
  }

  // Helper: Attempt Brevo REST API
  async function attemptBrevoRest(): Promise<{ ok: boolean; id?: string; err?: any }> {
    const brevoApiKey = process.env.BREVO_API_KEY;
    if (!brevoApiKey) return { ok: false, err: "Missing Brevo API Key" };

    try {
      const senderEmail = senderIdentity.includes("<")
        ? senderIdentity.split("<")[1].replace(">", "").trim()
        : senderIdentity;

      const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          accept: "application/json",
          "api-key": brevoApiKey,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          sender: {
            name: channel === "auth" ? "Orbitus Security" : "Orbitus",
            email: senderEmail,
          },
          to: recipients.map((r) => ({ email: r })),
          subject,
          htmlContent: html,
          textContent: text,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        return { ok: true, id: result.messageId };
      }
      const errBody = await response.text();
      return { ok: false, err: errBody };
    } catch (err: any) {
      return { ok: false, err };
    }
  }

  // Helper: Attempt Resend REST API
  async function attemptResend(): Promise<{ ok: boolean; id?: string; err?: any }> {
    const resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) return { ok: false, err: "Missing Resend API Key" };

    try {
      const resend = new Resend(resendApiKey);
      const { data, error } = await resend.emails.send({
        from: senderIdentity,
        to: recipients,
        subject,
        html,
        text,
      });

      if (!error && data?.id) {
        return { ok: true, id: data.id };
      }
      return { ok: false, err: error };
    } catch (err: any) {
      return { ok: false, err };
    }
  }

  // =========================================================================
  // ROUTING LOGIC: Based on Channel Specification
  // =========================================================================

  if (channel === "auth") {
    // Channel: otp@orbitus.study (Resend Primary / Brevo Failover)
    // Sub-second delivery for login OTPs and password resets

    // 1. Resend Primary
    const resendResult = await attemptResend();
    if (resendResult.ok) {
      console.log(`[Email:Auth] Dispatched via Resend (Primary): ${resendResult.id}`);
      return { success: true, provider: "resend", channel, from: senderIdentity, messageId: resendResult.id };
    }
    console.warn("[Email:Auth] Resend failed, initiating Brevo SMTP failover:", resendResult.err);

    // 2. Brevo SMTP Failover
    const brevoSmtpResult = await attemptBrevoSmtp();
    if (brevoSmtpResult.ok) {
      console.log(`[Email:Auth] Dispatched via Brevo SMTP (Failover): ${brevoSmtpResult.id}`);
      return { success: true, provider: "brevo-smtp", channel, from: senderIdentity, messageId: brevoSmtpResult.id };
    }

    // 3. Brevo REST Failover
    const brevoRestResult = await attemptBrevoRest();
    if (brevoRestResult.ok) {
      console.log(`[Email:Auth] Dispatched via Brevo REST (Failover): ${brevoRestResult.id}`);
      return { success: true, provider: "brevo-rest", channel, from: senderIdentity, messageId: brevoRestResult.id };
    }

    console.error("[Email:Auth] All auth email providers failed:", { resendResult, brevoSmtpResult, brevoRestResult });
    return { success: false, channel, from: senderIdentity, error: "Auth email delivery failed across all providers." };

  } else {
    // Channel: noreply@orbitus.study (Brevo Primary / Resend Failover)
    // Institutional notifications, approvals, receipts, attendance & transit

    // 1. Brevo SMTP Primary
    const brevoSmtpResult = await attemptBrevoSmtp();
    if (brevoSmtpResult.ok) {
      console.log(`[Email:Transactional] Dispatched via Brevo SMTP (Primary): ${brevoSmtpResult.id}`);
      return { success: true, provider: "brevo-smtp", channel, from: senderIdentity, messageId: brevoSmtpResult.id };
    }
    console.warn("[Email:Transactional] Brevo SMTP failed, attempting Brevo REST / Resend failover:", brevoSmtpResult.err);

    // 2. Brevo REST Primary Alternative
    const brevoRestResult = await attemptBrevoRest();
    if (brevoRestResult.ok) {
      console.log(`[Email:Transactional] Dispatched via Brevo REST: ${brevoRestResult.id}`);
      return { success: true, provider: "brevo-rest", channel, from: senderIdentity, messageId: brevoRestResult.id };
    }

    // 3. Resend Secondary / Overflow Failover (e.g. if Brevo hits 300/day limit)
    console.warn("[Email:Transactional] Brevo unavailable or quota reached, engaging Resend overflow backup.");
    const resendResult = await attemptResend();
    if (resendResult.ok) {
      console.log(`[Email:Transactional] Dispatched via Resend (Overflow Failover): ${resendResult.id}`);
      return { success: true, provider: "resend", channel, from: senderIdentity, messageId: resendResult.id };
    }

    console.error("[Email:Transactional] All transactional email providers failed.");
    return { success: false, channel, from: senderIdentity, error: "Transactional email delivery failed across all providers." };
  }
}

// ===========================================================================
// CHANNEL 1: noreply@orbitus.study (Brevo Primary / Resend Failover)
// ===========================================================================

export interface SchoolRegistrationPayload {
  schoolName: string;
  adminName: string;
  adminEmail: string;
  adminPhone: string;
  board: string;
  studentCount: number | string;
  city: string;
  approvalToken: string;
  appUrl: string;
}

/**
 * Dispatches school registration notice to Super Admin (arnavshesh@gmail.com).
 */
export async function sendSchoolRegistrationNotification(payload: SchoolRegistrationPayload) {
  const {
    schoolName,
    adminName,
    adminEmail,
    adminPhone,
    board,
    studentCount,
    city,
    approvalToken,
    appUrl,
  } = payload;

  const approveUrl = `${appUrl}/api/institutions/approve?token=${approvalToken}&action=approve`;
  const rejectUrl = `${appUrl}/api/institutions/approve?token=${approvalToken}&action=reject`;
  const superAdminEmail = "arnavshesh@gmail.com";

  // Telegram alert in parallel for instant mobile push
  const telegramBotToken = process.env.TELEGRAM_BOT_TOKEN;
  const telegramChatId = process.env.TELEGRAM_ADMIN_CHAT_ID;

  if (telegramBotToken && telegramChatId) {
    try {
      const tgMessage = 
`🏫 *NEW SCHOOL REGISTRATION REQUEST*

*School:* ${schoolName}
*Admin:* ${adminName}
*Email:* ${adminEmail}
*Phone:* ${adminPhone || "Not provided"}
*Board:* ${board}
*Students:* ${studentCount}
*City:* ${city || "Not provided"}

👉 [Approve Institution](${approveUrl})
❌ [Reject Request](${rejectUrl})`;

      await fetch(`https://api.telegram.org/bot${telegramBotToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: telegramChatId,
          text: tgMessage,
          parse_mode: "Markdown",
          disable_web_page_preview: true,
        }),
      });
    } catch (tgError) {
      console.error("Telegram notification error:", tgError);
    }
  }

  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>New School Registration Request</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0A0A0E; color: #FFFFFF; padding: 32px 16px; margin: 0;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; background-color: #121217; border: 1px solid rgba(255,255,255,0.1); border-radius: 20px; overflow: hidden;">
    <tr>
      <td style="padding: 32px 32px 24px; border-bottom: 1px solid rgba(255,255,255,0.06);">
        <span style="font-size: 13px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #D4AF37;">Orbitus Platform • orbitus.study</span>
        <h1 style="font-size: 24px; font-weight: 600; margin: 8px 0 0; color: #FFFFFF;">New School Registration Request</h1>
      </td>
    </tr>
    <tr>
      <td style="padding: 28px 32px;">
        <p style="font-size: 14px; line-height: 1.6; color: #E4E4E7; margin: 0 0 24px;">
          A new school administrator has submitted an institutional registration request. Please review the details below to authorize access.
        </p>

        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #070709; border-radius: 14px; border: 1px solid rgba(255,255,255,0.05); margin-bottom: 28px;">
          <tr>
            <td style="padding: 14px 20px; border-bottom: 1px solid rgba(255,255,255,0.04); font-size: 13px; color: #A1A1AA; width: 140px;">School Name</td>
            <td style="padding: 14px 20px; border-bottom: 1px solid rgba(255,255,255,0.04); font-size: 13px; font-weight: 600; color: #FFFFFF;">${schoolName}</td>
          </tr>
          <tr>
            <td style="padding: 14px 20px; border-bottom: 1px solid rgba(255,255,255,0.04); font-size: 13px; color: #A1A1AA;">Administrator</td>
            <td style="padding: 14px 20px; border-bottom: 1px solid rgba(255,255,255,0.04); font-size: 13px; font-weight: 600; color: #FFFFFF;">${adminName}</td>
          </tr>
          <tr>
            <td style="padding: 14px 20px; border-bottom: 1px solid rgba(255,255,255,0.04); font-size: 13px; color: #A1A1AA;">Official Email</td>
            <td style="padding: 14px 20px; border-bottom: 1px solid rgba(255,255,255,0.04); font-size: 13px; font-weight: 600; color: #D4AF37;">${adminEmail}</td>
          </tr>
          <tr>
            <td style="padding: 14px 20px; border-bottom: 1px solid rgba(255,255,255,0.04); font-size: 13px; color: #A1A1AA;">Phone Number</td>
            <td style="padding: 14px 20px; border-bottom: 1px solid rgba(255,255,255,0.04); font-size: 13px; color: #FFFFFF;">${adminPhone || "Not provided"}</td>
          </tr>
          <tr>
            <td style="padding: 14px 20px; border-bottom: 1px solid rgba(255,255,255,0.04); font-size: 13px; color: #A1A1AA;">Affiliation Board</td>
            <td style="padding: 14px 20px; border-bottom: 1px solid rgba(255,255,255,0.04); font-size: 13px; color: #FFFFFF;">${board}</td>
          </tr>
          <tr>
            <td style="padding: 14px 20px; border-bottom: 1px solid rgba(255,255,255,0.04); font-size: 13px; color: #A1A1AA;">Students Enrolled</td>
            <td style="padding: 14px 20px; border-bottom: 1px solid rgba(255,255,255,0.04); font-size: 13px; color: #FFFFFF;">~${studentCount}</td>
          </tr>
          <tr>
            <td style="padding: 14px 20px; font-size: 13px; color: #A1A1AA;">City / Region</td>
            <td style="padding: 14px 20px; font-size: 13px; color: #FFFFFF;">${city || "Not provided"}</td>
          </tr>
        </table>

        <table width="100%" border="0" cellspacing="0" cellpadding="0">
          <tr>
            <td style="padding-right: 8px;" width="50%">
              <a href="${approveUrl}" style="display: block; background-color: #D4AF37; color: #000000; font-weight: 700; text-decoration: none; padding: 14px 24px; border-radius: 12px; font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em; text-align: center;">
                Approve Institution
              </a>
            </td>
            <td style="padding-left: 8px;" width="50%">
              <a href="${rejectUrl}" style="display: block; background-color: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); color: #EF4444; font-weight: 700; text-decoration: none; padding: 14px 24px; border-radius: 12px; font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em; text-align: center;">
                Reject Request
              </a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding: 20px 32px; background-color: #0E0E12; border-top: 1px solid rgba(255,255,255,0.06); text-align: center; font-size: 11px; color: #71717A;">
        Orbitus Super Admin Console • Security Gateway • orbitus.study
      </td>
    </tr>
  </table>
</body>
</html>
`;

  await sendEmail({
    to: superAdminEmail,
    subject: `🏫 New School Registration Request — ${schoolName}`,
    html: htmlContent,
    channel: "transactional",
  });

  return { success: true, approveUrl, rejectUrl };
}

/**
 * Dispatches activation notice to approved school administrator.
 */
export async function sendSchoolApprovalConfirmation(adminEmail: string, adminName: string, schoolName: string, appUrl: string) {
  const loginUrl = `${appUrl}/auth/login`;

  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>School Approved</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0A0A0E; color: #FFFFFF; padding: 32px 16px; margin: 0;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; background-color: #121217; border: 1px solid rgba(255,255,255,0.1); border-radius: 20px; overflow: hidden;">
    <tr>
      <td style="padding: 32px 32px 24px; border-bottom: 1px solid rgba(255,255,255,0.06);">
        <span style="font-size: 13px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #10B981;">Access Granted</span>
        <h1 style="font-size: 24px; font-weight: 600; margin: 8px 0 0; color: #FFFFFF;">Your School Has Been Approved!</h1>
      </td>
    </tr>
    <tr>
      <td style="padding: 28px 32px;">
        <p style="font-size: 14px; line-height: 1.6; color: #E4E4E7; margin: 0 0 16px;">
          Hello ${adminName},
        </p>
        <p style="font-size: 14px; line-height: 1.6; color: #A1A1AA; margin: 0 0 24px;">
          The Orbitus Super Admin has reviewed and approved the registration for <strong style="color: #FFFFFF;">${schoolName}</strong>. Your school portal is now active.
        </p>

        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin: 28px 0 16px;">
          <tr>
            <td align="center">
              <a href="${loginUrl}" style="display: block; background-color: #D4AF37; color: #000000; font-weight: 700; text-decoration: none; padding: 14px 28px; border-radius: 12px; font-size: 13px; text-transform: uppercase; letter-spacing: 0.1em; text-align: center;">
                Sign In to Your School Portal
              </a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding: 20px 32px; background-color: #0E0E12; border-top: 1px solid rgba(255,255,255,0.06); text-align: center; font-size: 11px; color: #71717A;">
        Orbitus • Modern School Platform • orbitus.study
      </td>
    </tr>
  </table>
</body>
</html>
`;

  await sendEmail({
    to: adminEmail,
    subject: `🎉 ${schoolName} Approved — Welcome to Orbitus`,
    html: htmlContent,
    channel: "transactional",
  });
}

/**
 * Dispatches a formal Fee / UPI Payment Receipt to parent/student.
 */
export async function sendFeeReceiptNotification(payload: {
  toEmail: string;
  parentName: string;
  studentName: string;
  admissionNo: string;
  amount: number | string;
  transactionId: string;
  paymentMode: string;
  feeType: string;
  schoolName: string;
}) {
  const { toEmail, parentName, studentName, admissionNo, amount, transactionId, paymentMode, feeType, schoolName } = payload;

  const htmlContent = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Payment Receipt</title></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0A0A0E; color: #FFFFFF; padding: 32px 16px; margin: 0;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 580px; margin: 0 auto; background-color: #121217; border: 1px solid rgba(255,255,255,0.1); border-radius: 20px; overflow: hidden;">
    <tr>
      <td style="padding: 28px 32px 20px; border-bottom: 1px solid rgba(255,255,255,0.06);">
        <span style="font-size: 12px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #10B981;">Payment Verified</span>
        <h1 style="font-size: 22px; font-weight: 600; margin: 6px 0 0; color: #FFFFFF;">Fee Receipt — ${schoolName}</h1>
      </td>
    </tr>
    <tr>
      <td style="padding: 28px 32px;">
        <p style="font-size: 14px; color: #E4E4E7; margin: 0 0 20px;">Dear ${parentName}, your payment has been successfully recorded.</p>
        <div style="background-color: #070709; border-radius: 14px; border: 1px solid rgba(255,255,255,0.05); padding: 16px 20px; margin-bottom: 24px;">
          <div style="font-size: 12px; color: #71717A; text-transform: uppercase;">Amount Paid</div>
          <div style="font-size: 28px; font-weight: 700; color: #D4AF37; margin: 4px 0 12px;">₹${amount}</div>
          <div style="font-size: 12px; color: #A1A1AA; line-height: 1.8;">
            Student: <strong style="color: #FFFFFF;">${studentName}</strong> (${admissionNo})<br>
            Purpose: <strong style="color: #FFFFFF;">${feeType}</strong><br>
            Method: <strong style="color: #FFFFFF;">${paymentMode}</strong><br>
            Reference: <span style="font-family: monospace; color: #D4AF37;">${transactionId}</span>
          </div>
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding: 18px 32px; background-color: #0E0E12; border-top: 1px solid rgba(255,255,255,0.06); text-align: center; font-size: 11px; color: #71717A;">
        Orbitus Zero-Fee UPI Settlement • noreply@orbitus.study
      </td>
    </tr>
  </table>
</body>
</html>
`;

  return sendEmail({
    to: toEmail,
    subject: `🧾 Fee Payment Receipt (₹${amount}) — ${studentName}`,
    html: htmlContent,
    channel: "transactional",
  });
}

/**
 * Dispatches real-time student attendance alert to parents.
 */
export async function sendAttendanceAlert(payload: {
  parentEmail: string;
  parentName: string;
  studentName: string;
  date: string;
  status: "absent" | "late";
  schoolName: string;
}) {
  const { parentEmail, parentName, studentName, date, status, schoolName } = payload;
  const isAbsent = status === "absent";

  const htmlContent = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Attendance Alert</title></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0A0A0E; color: #FFFFFF; padding: 32px 16px; margin: 0;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 580px; margin: 0 auto; background-color: #121217; border: 1px solid rgba(255,255,255,0.1); border-radius: 20px; overflow: hidden;">
    <tr>
      <td style="padding: 28px 32px 20px; border-bottom: 1px solid rgba(255,255,255,0.06);">
        <span style="font-size: 12px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: ${isAbsent ? '#EF4444' : '#F59E0B'};">
          Attendance Notice
        </span>
        <h1 style="font-size: 22px; font-weight: 600; margin: 6px 0 0; color: #FFFFFF;">${schoolName}</h1>
      </td>
    </tr>
    <tr>
      <td style="padding: 28px 32px;">
        <p style="font-size: 14px; color: #E4E4E7; margin: 0 0 16px;">Dear ${parentName},</p>
        <p style="font-size: 14px; line-height: 1.6; color: #A1A1AA; margin: 0 0 20px;">
          This is an automated notification to inform you that <strong style="color: #FFFFFF;">${studentName}</strong> has been marked <strong style="color: ${isAbsent ? '#EF4444' : '#F59E0B'}; text-transform: uppercase;">${status}</strong> on <strong style="color: #FFFFFF;">${date}</strong>.
        </p>
        <p style="font-size: 13px; color: #71717A;">If this was a planned leave or an error, please contact the school administration portal.</p>
      </td>
    </tr>
    <tr>
      <td style="padding: 18px 32px; background-color: #0E0E12; border-top: 1px solid rgba(255,255,255,0.06); text-align: center; font-size: 11px; color: #71717A;">
        Orbitus Student Care • noreply@orbitus.study
      </td>
    </tr>
  </table>
</body>
</html>
`;

  return sendEmail({
    to: parentEmail,
    subject: `⚠️ Attendance Notice: ${studentName} marked ${status.toUpperCase()} (${date})`,
    html: htmlContent,
    channel: "transactional",
  });
}

/**
 * Dispatches student bus transit notifications (departure, arrival, delays).
 */
export async function sendTransitAlert(payload: {
  parentEmail: string;
  studentName: string;
  busNumber: string;
  eventType: "boarded" | "dropped" | "delayed";
  stopName: string;
  time: string;
  delayMinutes?: number;
}) {
  const { parentEmail, studentName, busNumber, eventType, stopName, time, delayMinutes } = payload;
  const title = eventType === "boarded" 
    ? `${studentName} Boarded Bus ${busNumber}`
    : eventType === "dropped"
    ? `${studentName} Safely Dropped at ${stopName}`
    : `Bus ${busNumber} Delayed by ~${delayMinutes} Mins`;

  const htmlContent = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Transit Alert</title></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0A0A0E; color: #FFFFFF; padding: 32px 16px; margin: 0;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 580px; margin: 0 auto; background-color: #121217; border: 1px solid rgba(255,255,255,0.1); border-radius: 20px; overflow: hidden;">
    <tr>
      <td style="padding: 28px 32px 20px; border-bottom: 1px solid rgba(255,255,255,0.06);">
        <span style="font-size: 12px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #D4AF37;">Live Bus Transit</span>
        <h1 style="font-size: 20px; font-weight: 600; margin: 6px 0 0; color: #FFFFFF;">${title}</h1>
      </td>
    </tr>
    <tr>
      <td style="padding: 24px 32px;">
        <div style="background-color: #070709; border-radius: 12px; border: 1px solid rgba(255,255,255,0.05); padding: 16px 20px; font-size: 13px; line-height: 1.8; color: #A1A1AA;">
          Student: <strong style="color: #FFFFFF;">${studentName}</strong><br>
          Bus Route: <strong style="color: #FFFFFF;">Bus ${busNumber}</strong><br>
          Location: <strong style="color: #FFFFFF;">${stopName}</strong><br>
          Timestamp: <strong style="color: #D4AF37;">${time}</strong>
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding: 16px 32px; background-color: #0E0E12; border-top: 1px solid rgba(255,255,255,0.06); text-align: center; font-size: 11px; color: #71717A;">
        Orbitus Live Transit Gateway • noreply@orbitus.study
      </td>
    </tr>
  </table>
</body>
</html>
`;

  return sendEmail({
    to: parentEmail,
    subject: `🚌 ${title}`,
    html: htmlContent,
    channel: "transactional",
  });
}

// ===========================================================================
// CHANNEL 2: otp@orbitus.study (Resend Primary / Brevo Failover)
// ===========================================================================

/**
 * Dispatches high-priority login verification OTP via otp@orbitus.study (Resend Primary).
 */
export async function sendLoginOtpEmail(payload: {
  to: string;
  otp: string;
  minutesValid?: number;
  userName?: string;
}) {
  const { to, otp, minutesValid = 5, userName } = payload;

  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Your Orbitus Verification Code</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0A0A0E; color: #FFFFFF; padding: 32px 16px; margin: 0;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 520px; margin: 0 auto; background-color: #121217; border: 1px solid rgba(255,255,255,0.1); border-radius: 24px; overflow: hidden; box-shadow: 0 20px 50px rgba(0,0,0,0.8);">
    <tr>
      <td style="padding: 32px 32px 20px; border-bottom: 1px solid rgba(255,255,255,0.06); text-align: center;">
        <span style="font-size: 11px; font-weight: 700; letter-spacing: 0.25em; text-transform: uppercase; color: #D4AF37;">Orbitus Security Key</span>
        <h1 style="font-size: 22px; font-weight: 600; margin: 8px 0 0; color: #FFFFFF;">Login Verification Code</h1>
      </td>
    </tr>
    <tr>
      <td style="padding: 32px; text-align: center;">
        <p style="font-size: 14px; color: #A1A1AA; margin: 0 0 24px; line-height: 1.6;">
          ${userName ? `Hello ${userName}, use` : "Use"} this single-use code to authenticate your Orbitus session.
        </p>

        <!-- High-Contrast Glowing OTP Box -->
        <div style="background-color: #070709; border: 1px solid rgba(212,175,55,0.3); border-radius: 16px; padding: 20px; margin: 0 auto 24px; max-width: 280px; box-shadow: inset 0 0 25px rgba(212,175,55,0.05), 0 0 30px rgba(212,175,55,0.1);">
          <span style="font-family: 'SF Mono', Monaco, Consolas, monospace; font-size: 36px; font-weight: 700; letter-spacing: 0.35em; color: #FFFFFF; display: inline-block; padding-left: 0.35em;">
            ${otp}
          </span>
        </div>

        <p style="font-size: 12px; color: #71717A; margin: 0 0 16px;">
          ⏱️ This code expires in <strong style="color: #FFFFFF;">${minutesValid} minutes</strong>.
        </p>
        <p style="font-size: 11px; color: #52525B; margin: 0; line-height: 1.5;">
          Never share this code with anyone. Orbitus administrators will never ask for your verification code.
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding: 16px 32px; background-color: #0E0E12; border-top: 1px solid rgba(255,255,255,0.06); text-align: center; font-size: 11px; color: #71717A;">
        Orbitus Security Guard • otp@orbitus.study
      </td>
    </tr>
  </table>
</body>
</html>
`;

  return sendEmail({
    to,
    subject: `🔐 Your Orbitus Verification Code: ${otp}`,
    html: htmlContent,
    text: `Your Orbitus verification code is: ${otp}. It expires in ${minutesValid} minutes.`,
    channel: "auth",
  });
}

/**
 * Dispatches secure password reset link via otp@orbitus.study (Resend Primary).
 */
export async function sendPasswordResetEmail(payload: {
  to: string;
  resetUrl: string;
  minutesValid?: number;
  userName?: string;
}) {
  const { to, resetUrl, minutesValid = 15, userName } = payload;

  const htmlContent = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Reset Your Password</title></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0A0A0E; color: #FFFFFF; padding: 32px 16px; margin: 0;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 520px; margin: 0 auto; background-color: #121217; border: 1px solid rgba(255,255,255,0.1); border-radius: 24px; overflow: hidden;">
    <tr>
      <td style="padding: 32px 32px 20px; border-bottom: 1px solid rgba(255,255,255,0.06); text-align: center;">
        <span style="font-size: 11px; font-weight: 700; letter-spacing: 0.25em; text-transform: uppercase; color: #EF4444;">Security Notice</span>
        <h1 style="font-size: 22px; font-weight: 600; margin: 8px 0 0; color: #FFFFFF;">Password Reset Request</h1>
      </td>
    </tr>
    <tr>
      <td style="padding: 32px; text-align: center;">
        <p style="font-size: 14px; color: #A1A1AA; margin: 0 0 24px; line-height: 1.6;">
          ${userName ? `Hello ${userName}, we` : "We"} received a request to reset your Orbitus account credentials. Click below to choose a new password.
        </p>

        <a href="${resetUrl}" style="display: inline-block; background-color: #D4AF37; color: #000000; font-weight: 700; text-decoration: none; padding: 14px 32px; border-radius: 12px; font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 24px;">
          Reset Password
        </a>

        <p style="font-size: 12px; color: #71717A; margin: 0 0 12px;">
          This link will expire in <strong style="color: #FFFFFF;">${minutesValid} minutes</strong>.
        </p>
        <p style="font-size: 11px; color: #52525B; margin: 0;">
          If you did not make this request, you can safely ignore this email.
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding: 16px 32px; background-color: #0E0E12; border-top: 1px solid rgba(255,255,255,0.06); text-align: center; font-size: 11px; color: #71717A;">
        Orbitus Security Guard • otp@orbitus.study
      </td>
    </tr>
  </table>
</body>
</html>
`;

  return sendEmail({
    to,
    subject: `🔑 Orbitus Password Reset Request`,
    html: htmlContent,
    channel: "auth",
  });
}

// ===========================================================================
// SUBSCRIPTION LIFECYCLE EMAILS (noreply@orbitus.study)
// ===========================================================================

export type SubscriptionEmailStage =
  | "renewal_window"
  | "grace_period"
  | "read_only"
  | "suspended"
  | "archive_notice";

export interface SubscriptionLifecycleEmailPayload {
  to: string;
  schoolName: string;
  stage: SubscriptionEmailStage;
  planName: string;
  studentCount: number;
  annualCampusFee: number;
  perStudentAnnualFee: number;
  studentLicenceCharge: number;
  totalAnnualFee: number;
  periodEnd: string;
  daysLabel: string;
  manageUrl?: string;
  isTest?: boolean;
}

const STAGE_EMAIL_META: Record<
  SubscriptionEmailStage,
  { badge: string; accent: string; heading: string; subjectPrefix: string; body: string }
> = {
  renewal_window: {
    badge: "Renewal Window Open",
    accent: "#D4AF37",
    heading: "Your Annual Licence Is Ready to Renew",
    subjectPrefix: "Renewal Reminder",
    body: "Your current annual term is approaching expiry. Review your itemized renewal quote below to continue with zero downtime.",
  },
  grace_period: {
    badge: "Grace Period Active",
    accent: "#F59E0B",
    heading: "Renewal Past Due — Full Access Continues",
    subjectPrefix: "Grace Period Notice",
    body: "Your annual licence has passed its renewal date. Full campus access remains enabled through day 30 so exams and attendance are never disrupted.",
  },
  read_only: {
    badge: "Read-Only Mode",
    accent: "#EF4444",
    heading: "Account Switched to Read-Only Mode",
    subjectPrefix: "Action Required — Read-Only",
    body: "Your subscription is more than 30 days past due. Staff can still view and export existing records, while new entries and OrbAI Work Mode are paused until renewal.",
  },
  suspended: {
    badge: "Subscription Suspended",
    accent: "#DC2626",
    heading: "Staff Access Paused — Renewal Required",
    subjectPrefix: "Urgent — Account Suspended",
    body: "Your subscription is more than 60 days past due. Only the School Owner, Principal, or Accountant can sign in to renew or download a full institutional archive. No records have been deleted.",
  },
  archive_notice: {
    badge: "Retention Notice",
    accent: "#9CA3AF",
    heading: "Institutional Data Retention & Export Notice",
    subjectPrefix: "Archive & Retention Notice",
    body: "Your school records remain safely stored in encrypted retention with zero silent deletion. You may download your full archive or reactivate your licence at any time.",
  },
};

export async function sendSubscriptionLifecycleEmail(
  payload: SubscriptionLifecycleEmailPayload
): Promise<SendEmailResult> {
  const {
    to,
    schoolName,
    stage,
    planName,
    studentCount,
    annualCampusFee,
    perStudentAnnualFee,
    studentLicenceCharge,
    totalAnnualFee,
    periodEnd,
    daysLabel,
    manageUrl = "https://orbitus.study/manage",
    isTest = false,
  } = payload;

  const meta = STAGE_EMAIL_META[stage];
  const testPrefix = isTest ? "[TEST] " : "";
  const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;

  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${meta.heading}</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #FAF7F0; color: #18181B; padding: 32px 16px; margin: 0;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; background-color: #FFFFFF; border: 1px solid #E7E2D6; border-radius: 20px; overflow: hidden;">
    <tr>
      <td style="padding: 28px 32px 22px; border-bottom: 1px solid #F0ECE1;">
        <span style="display: inline-block; font-size: 11px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: ${meta.accent};">
          ${testPrefix}${meta.badge}
        </span>
        <h1 style="font-size: 22px; font-weight: 600; margin: 8px 0 0; color: #18181B;">${meta.heading}</h1>
        <p style="font-size: 13px; color: #52525B; margin: 6px 0 0;">${schoolName} • ${daysLabel}</p>
      </td>
    </tr>
    <tr>
      <td style="padding: 28px 32px;">
        <p style="font-size: 14px; line-height: 1.6; color: #3F3F46; margin: 0 0 22px;">
          ${meta.body}
        </p>

        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #FAF7F0; border: 1px solid #E7E2D6; border-radius: 14px; margin-bottom: 24px;">
          <tr>
            <td style="padding: 12px 18px; border-bottom: 1px solid #ECE7DA; font-size: 12px; color: #52525B;">Selected Plan</td>
            <td style="padding: 12px 18px; border-bottom: 1px solid #ECE7DA; font-size: 12px; font-weight: 600; color: #18181B; text-align: right;">${planName}</td>
          </tr>
          <tr>
            <td style="padding: 12px 18px; border-bottom: 1px solid #ECE7DA; font-size: 12px; color: #52525B;">Enrolled Students</td>
            <td style="padding: 12px 18px; border-bottom: 1px solid #ECE7DA; font-size: 12px; font-family: monospace; font-weight: 600; color: #18181B; text-align: right;">${studentCount.toLocaleString("en-IN")}</td>
          </tr>
          <tr>
            <td style="padding: 12px 18px; border-bottom: 1px solid #ECE7DA; font-size: 12px; color: #52525B;">Annual Campus Fee</td>
            <td style="padding: 12px 18px; border-bottom: 1px solid #ECE7DA; font-size: 12px; font-family: monospace; color: #18181B; text-align: right;">${fmt(annualCampusFee)}</td>
          </tr>
          <tr>
            <td style="padding: 12px 18px; border-bottom: 1px solid #ECE7DA; font-size: 12px; color: #52525B;">Student Licence (${fmt(perStudentAnnualFee)} × ${studentCount.toLocaleString("en-IN")})</td>
            <td style="padding: 12px 18px; border-bottom: 1px solid #ECE7DA; font-size: 12px; font-family: monospace; color: #18181B; text-align: right;">${fmt(studentLicenceCharge)}</td>
          </tr>
          <tr>
            <td style="padding: 12px 18px; border-bottom: 1px solid #ECE7DA; font-size: 12px; color: #52525B;">Term End Date</td>
            <td style="padding: 12px 18px; border-bottom: 1px solid #ECE7DA; font-size: 12px; font-family: monospace; color: #18181B; text-align: right;">${periodEnd}</td>
          </tr>
          <tr>
            <td style="padding: 14px 18px; font-size: 13px; font-weight: 700; color: #18181B;">Annual Renewal Total</td>
            <td style="padding: 14px 18px; font-size: 15px; font-family: monospace; font-weight: 700; color: #946E1E; text-align: right;">${fmt(totalAnnualFee)}</td>
          </tr>
        </table>

        <table width="100%" border="0" cellspacing="0" cellpadding="0">
          <tr>
            <td align="center">
              <a href="${manageUrl}" style="display: inline-block; background-color: #18181B; color: #FFFFFF; font-weight: 600; text-decoration: none; padding: 13px 28px; border-radius: 999px; font-size: 13px;">
                Open Subscription Portal →
              </a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding: 18px 32px; background-color: #FAF7F0; border-top: 1px solid #ECE7DA; text-align: center; font-size: 11px; color: #71717A;">
        Orbitus Institutional Licensing • orbitus.study/manage • noreply@orbitus.study
      </td>
    </tr>
  </table>
</body>
</html>
`;

  const textContent = `${testPrefix}${meta.heading}\n${schoolName} (${daysLabel})\n\n${meta.body}\n\nPlan: ${planName}\nStudents: ${studentCount}\nAnnual Campus Fee: ${fmt(annualCampusFee)}\nStudent Licence: ${fmt(studentLicenceCharge)}\nAnnual Total: ${fmt(totalAnnualFee)}\nTerm End: ${periodEnd}\n\nManage: ${manageUrl}`;

  return sendEmail({
    to,
    subject: `${testPrefix}${meta.subjectPrefix}: ${schoolName} (${planName} — ${fmt(totalAnnualFee)}/yr)`,
    html: htmlContent,
    text: textContent,
    channel: "transactional",
  });
}
