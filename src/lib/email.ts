/**
 * Brevo & Supabase Notification Service for Orbitus
 * Dispatches transactional notifications for school registrations and approvals.
 */

import nodemailer from "nodemailer";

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

  // 2. Dispatch Email via Brevo SMTP (matching Supabase Brevo setup)
  const brevoSmtpPass = process.env.BREVO_SMTP_PASSWORD || process.env.SMTP_PASSWORD;
  const brevoApiKey = process.env.BREVO_API_KEY;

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
              <span style="font-size: 13px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #D4AF37;">Orbitus Platform</span>
              <h1 style="font-size: 24px; font-weight: 600; margin: 8px 0 0; color: #FFFFFF;">New School Registration Request</h1>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding: 28px 32px;">
        <p style="font-size: 14px; line-height: 1.6; color: #A1A1AA; margin: 0 0 20px;">
          A new school administrator has submitted a registration request on Orbitus. Until permitted by you, their portal remains locked.
        </p>
        
        <table width="100%" border="0" cellspacing="0" cellpadding="8" style="background-color: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 14px; margin-bottom: 28px; font-size: 13px;">
          <tr>
            <td style="color: #71717A; width: 35%;">School Name:</td>
            <td style="color: #FFFFFF; font-weight: 600;">${schoolName}</td>
          </tr>
          <tr>
            <td style="color: #71717A;">Administrator:</td>
            <td style="color: #FFFFFF; font-weight: 600;">${adminName}</td>
          </tr>
          <tr>
            <td style="color: #71717A;">Official Email:</td>
            <td style="color: #D4AF37; font-weight: 600;">${adminEmail}</td>
          </tr>
          <tr>
            <td style="color: #71717A;">Contact Phone:</td>
            <td style="color: #FFFFFF;">${adminPhone || "N/A"}</td>
          </tr>
          <tr>
            <td style="color: #71717A;">Curriculum Board:</td>
            <td style="color: #FFFFFF;">${board}</td>
          </tr>
          <tr>
            <td style="color: #71717A;">Est. Student Count:</td>
            <td style="color: #FFFFFF;">${studentCount}</td>
          </tr>
          <tr>
            <td style="color: #71717A;">City:</td>
            <td style="color: #FFFFFF;">${city || "N/A"}</td>
          </tr>
        </table>

        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-top: 10px;">
          <tr>
            <td align="center" style="padding-bottom: 12px;">
              <a href="${approveUrl}" style="display: block; background-color: #D4AF37; color: #000000; font-weight: 700; text-decoration: none; padding: 14px 28px; border-radius: 12px; font-size: 13px; text-transform: uppercase; letter-spacing: 0.1em; text-align: center;">
                Approve & Activate Institution
              </a>
            </td>
          </tr>
          <tr>
            <td align="center">
              <a href="${rejectUrl}" style="display: inline-block; color: #EF4444; font-size: 12px; text-decoration: none; font-weight: 600; padding: 8px 16px;">
                Reject Request
              </a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding: 20px 32px; background-color: #0E0E12; border-top: 1px solid rgba(255,255,255,0.06); text-align: center; font-size: 11px; color: #71717A;">
        Orbitus Super Admin Console • Security Gateway
      </td>
    </tr>
  </table>
</body>
</html>
`;

  // Try sending via Brevo SMTP (matching credentials configured in Supabase)
  if (brevoSmtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: "smtp-relay.brevo.com",
        port: 587,
        secure: false,
        auth: {
          user: "a9ab5b001@smtp-brevo.com",
          pass: brevoSmtpPass,
        },
      });

      await transporter.sendMail({
        from: '"Orbitus" <arnavshesh@gmail.com>',
        to: superAdminEmail,
        subject: `🏫 New School Registration Request — ${schoolName}`,
        html: htmlContent,
      });

      console.log("Brevo SMTP email dispatched successfully to Super Admin.");
      return { success: true, approveUrl, rejectUrl };
    } catch (smtpErr) {
      console.error("Brevo SMTP dispatch error:", smtpErr);
    }
  }

  // Fallback to Brevo REST API if API Key is set
  if (brevoApiKey) {
    try {
      const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "accept": "application/json",
          "api-key": brevoApiKey,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          sender: { name: "Orbitus", email: superAdminEmail },
          to: [{ email: superAdminEmail, name: "Arnav Shesh" }],
          subject: `🏫 New School Registration Request — ${schoolName}`,
          htmlContent: htmlContent,
        }),
      });

      if (response.ok) {
        console.log("Brevo REST email dispatched successfully to Super Admin.");
        return { success: true, approveUrl, rejectUrl };
      }
    } catch (emailError) {
      console.error("Brevo REST API error:", emailError);
    }
  }

  console.log("--------------------------------------------------");
  console.log("[BREVO NOTICE] To send via Brevo SMTP, set BREVO_SMTP_PASSWORD in .env.local.");
  console.log("Approval URL:", approveUrl);
  console.log("Reject URL:", rejectUrl);
  console.log("--------------------------------------------------");

  return { success: true, approveUrl, rejectUrl };
}

export async function sendSchoolApprovalConfirmation(adminEmail: string, adminName: string, schoolName: string, appUrl: string) {
  const brevoSmtpPass = process.env.BREVO_SMTP_PASSWORD || process.env.SMTP_PASSWORD;
  const brevoApiKey = process.env.BREVO_API_KEY;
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
        Orbitus • Modern School Platform
      </td>
    </tr>
  </table>
</body>
</html>
`;

  if (brevoSmtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: "smtp-relay.brevo.com",
        port: 587,
        secure: false,
        auth: {
          user: "a9ab5b001@smtp-brevo.com",
          pass: brevoSmtpPass,
        },
      });

      await transporter.sendMail({
        from: '"Orbitus" <arnavshesh@gmail.com>',
        to: adminEmail,
        subject: `🎉 ${schoolName} Approved — Welcome to Orbitus`,
        html: htmlContent,
      });

      console.log(`Approval confirmation email sent via Brevo SMTP to ${adminEmail}`);
      return;
    } catch (e) {
      console.error("Error sending approval confirmation via Brevo SMTP:", e);
    }
  }

  if (brevoApiKey) {
    try {
      await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "accept": "application/json",
          "api-key": brevoApiKey,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          sender: { name: "Orbitus", email: "arnavshesh@gmail.com" },
          to: [{ email: adminEmail, name: adminName }],
          subject: `🎉 ${schoolName} Approved — Welcome to Orbitus`,
          htmlContent: htmlContent,
        }),
      });
      console.log(`Approval confirmation email sent via Brevo API to ${adminEmail}`);
    } catch (e) {
      console.error("Error sending approval confirmation email:", e);
    }
  }
}
