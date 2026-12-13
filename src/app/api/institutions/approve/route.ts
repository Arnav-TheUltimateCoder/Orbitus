import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { sendSchoolApprovalConfirmation } from "@/lib/email";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");
  const action = searchParams.get("action") || "approve";
  const appUrl = request.nextUrl.origin;

  if (!token) {
    return new NextResponse(renderHtml("Missing Token", "No approval token was provided in the request.", false), {
      status: 400,
      headers: { "Content-Type": "text/html" },
    });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  const supabase = createSupabaseAdminClient() || createClient(supabaseUrl, supabaseKey);

  try {
    const normalizedAction = action === "reject" ? "reject" : "approve";
    const { data: result, error: rpcError } = await supabase.rpc("approve_institution_by_token", {
      p_token: token,
      p_action: normalizedAction,
    });

    if (rpcError) {
      console.error("Error approving school via RPC:", rpcError);
      return new NextResponse(renderHtml("Database Error", rpcError.message || "Failed to update institution status.", false), {
        status: 500,
        headers: { "Content-Type": "text/html" },
      });
    }

    if (!result || !result.found) {
      return new NextResponse(
        renderHtml("Invalid Request", "No institution found matching this token, or it has already been processed.", false),
        { status: 404, headers: { "Content-Type": "text/html" } }
      );
    }

    if (result.action === "approved") {
      if (result.admin_email) {
        await sendSchoolApprovalConfirmation(
          result.admin_email,
          result.admin_name || "Administrator",
          result.school_name,
          appUrl
        );
      }

      return new NextResponse(
        renderHtml(
          "Institution Approved & Activated",
          `<strong>${result.school_name}</strong> has been officially permitted and activated on Orbitus.<br><br>The administrator (${result.admin_email || "registered email"}) has been notified to log in.`,
          true
        ),
        { status: 200, headers: { "Content-Type": "text/html" } }
      );
    }

    return new NextResponse(
      renderHtml(
        "Registration Rejected",
        `The registration request for <strong>${result.school_name}</strong> has been rejected.`,
        false
      ),
      { status: 200, headers: { "Content-Type": "text/html" } }
    );
  } catch (err: any) {
    console.error("Approval endpoint error:", err);
    return new NextResponse(renderHtml("Error", err.message || "An unexpected error occurred.", false), {
      status: 500,
      headers: { "Content-Type": "text/html" },
    });
  }
}

function renderHtml(title: string, message: string, isSuccess: boolean) {
  const accentColor = isSuccess ? "#D4AF37" : "#EF4444";
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} — Orbitus</title>
  <style>
    body {
      background-color: #070709;
      color: #FFFFFF;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      margin: 0;
      padding: 24px;
    }
    .card {
      max-width: 500px;
      width: 100%;
      background: #0E0E12;
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 24px;
      padding: 40px;
      text-align: center;
      box-shadow: 0 20px 50px rgba(0,0,0,0.6);
    }
    .badge {
      display: inline-block;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.15em;
      font-weight: 700;
      color: ${accentColor};
      border: 1px solid ${accentColor}40;
      background: ${accentColor}10;
      padding: 6px 14px;
      border-radius: 100px;
      margin-bottom: 20px;
    }
    h1 {
      font-size: 24px;
      font-weight: 600;
      margin: 0 0 16px;
      letter-spacing: -0.02em;
    }
    p {
      color: #A1A1AA;
      font-size: 14px;
      line-height: 1.6;
      margin: 0 0 28px;
    }
    .btn {
      display: inline-block;
      background: #FFFFFF;
      color: #000000;
      font-weight: 700;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      padding: 12px 28px;
      border-radius: 12px;
      text-decoration: none;
      transition: opacity 0.2s;
    }
    .btn:hover {
      opacity: 0.9;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">Super Admin Action</div>
    <h1>${title}</h1>
    <p>${message}</p>
    <a href="/auth/login" class="btn">Return to Platform</a>
  </div>
</body>
</html>
  `;
}
