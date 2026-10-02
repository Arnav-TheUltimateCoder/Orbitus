import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { event, payload } = body;

    if (event === "deadline.created") {
      // In production, we'd fetch all Momentum webhook subscriptions for this student
      // and dispatch the payload.
      
      const MOMENTUM_WEBHOOK_URL = "https://momentum-me49.onrender.com/api/webhooks/orbitus";
      
      // MOCK Dispatch
      console.log(`[Webhook Dispatcher] Sending ${event} to ${MOMENTUM_WEBHOOK_URL}`);
      
      // await fetch(MOMENTUM_WEBHOOK_URL, {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify({ event, data: payload })
      // });

      return NextResponse.json({ success: true, message: "Webhook dispatched" });
    }

    return NextResponse.json({ success: false, message: "Unknown event" }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
