/**
 * Dual Email Dispatch Service for Orbitus (Brevo + Resend)
 * Primary Domain: orbitus.study
 * Primary Engine: Brevo SMTP Relay & Brevo REST API
 * Secondary / Fallback Engine: Resend REST API
 */

import nodemailer from "nodemailer";
import { Resend } from "resend";

export interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
}

export interface SendEmailResult {
  success: boolean;
  provider?: "brevo-smtp" | "brevo-rest" | "resend";
  messageId?: string;
  error?: string;
}

/**
 * Universal email dispatcher with Brevo as Primary Engine and Resend as Fallback Engine.
 */
export async function sendEmail(options: SendEmailOptions): Promise<SendEmailResult> {
  const { to, subject, html, text, from } = options;
  const recipients = Array.isArray(to) ? to : [to];

  const defaultSenderEmail = process.env.BREVO_SENDER_EMAIL || "notifications@orbitus.study";
  const defaultFrom = from || `"Orbitus" <${defaultSenderEmail}>`;

  // 1. PRIMARY ENGINE: Brevo SMTP Relay
  const brevoPass = process.env.BREVO_SMTP_PASSWORD || process.env.SMTP_PASSWORD;
  if (brevoPass) {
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
        from: defaultFrom,
        to: recipients.join(", "),
        subject,
        html,
        text,
      });

      console.log(`[Email] Dispatched via Brevo SMTP (Primary): ${info.messageId}`);
      return { success: true, provider: "brevo-smtp", messageId: info.messageId };
    } catch (smtpErr: any) {
      console.warn("[Email] Brevo SMTP error, attempting Brevo REST / Resend fallback:", smtpErr?.message || smtpErr);
    }
  }

  // 2. PRIMARY FALLBACK: Brevo REST API
  const brevoApiKey = process.env.BREVO_API_KEY;
  if (brevoApiKey) {
    try {
      const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          accept: "application/json",
          "api-key": brevoApiKey,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          sender: {
            name: "Orbitus",
            email: defaultSenderEmail,
          },
          to: recipients.map((r) => ({ email: r })),
          subject,
          htmlContent: html,
          textContent: text,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        console.log(`[Email] Dispatched via Brevo REST API: ${result.messageId}`);
        return { success: true, provider: "brevo-rest", messageId: result.messageId };
      }
      console.warn("[Email] Brevo REST API returned non-ok, initiating Resend fallback.");
    } catch (restErr: any) {
      console.warn("[Email] Brevo REST API error, initiating Resend fallback:", restErr?.message || restErr);
    }
  }

  // 3. SECONDARY ENGINE / RESILIENT FALLBACK: Resend API
  const resendApiKey = process.env.RESEND_API_KEY;
  if (resendApiKey) {
    try {
      const resend = new Resend(resendApiKey);
      const resendFrom = from || process.env.RESEND_FROM_EMAIL || `Orbitus <${defaultSenderEmail}>`;

      const { data, error } = await resend.emails.send({
        from: resendFrom,
        to: recipients,
        subject,
        html,
        text,
      });

      if (!error && data?.id) {
        console.log(`[Email] Dispatched via Resend (Fallback): ${data.id}`);
        return { success: true, provider: "resend", messageId: data.id };
      }

      console.warn("[Email] Resend fallback returned error:", error);
    } catch (resendErr: any) {
      console.error("[Email] Resend fallback exception:", resendErr?.message || resendErr);
    }
  }

  console.warn("[Email] All configured email delivery providers failed or are unconfigured.");
  return { success: false, error: "No email provider succeeded." };
}

interface SchoolRegistrationEmailPayload {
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

export async function sendSchoolRegistrationNotification(payload: SchoolRegistrationEmailPayload) {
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

  // 1. Dispatch Instant Telegram Push Alert if Bot is configured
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
      console.log("Telegram registration notification dispatched.");
    } catch (tgError) {
      console.error("Telegram notification error:", tgError);
    }
  }

  // 2. Dispatch Email via Resend + Brevo Pipeline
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
        <table width="100%" border="0" cellspacing="0" cellpadding="0">
          <tr>
            <td>
              <span style="font-size: 13px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #D4AF37;">Orbitus Platform • orbitus.study</span>
              <h1 style="font-size: 24px; font-weight: 600; margin: 8px 0 0; color: #FFFFFF;">New School Registration Request</h1>
            </td>
          </tr>
        </table>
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
  });

  return { success: true, approveUrl, rejectUrl };
}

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
  });
}
