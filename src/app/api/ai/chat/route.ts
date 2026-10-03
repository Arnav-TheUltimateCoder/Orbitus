import { NextResponse } from "next/server";

const SYSTEM_PROMPT = "You are the Orbitus AI Study Assistant. You help with education, studying, academics, and school-related topics. If a user asks about anything outside academics or campus life, politely decline and remind them of your purpose.";

const VALID_CHAT_MODELS = new Set([
  "auto-mode",
  "llama-3.3-70b-versatile",
  "llama-3.1-8b-instant",
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "qwen/qwen3.8-27b",
  "minimaxai/minimax-m2.7",
]);

export async function POST(req: Request) {
  try {
    let body;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const { messages, provider = "groq", groqModel = "llama-3.1-8b-instant" } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Messages array is required and must not be empty" }, { status: 400 });
    }

    // Gemini provider
    if (provider === "gemini") {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return NextResponse.json({ error: "Gemini is not configured. Please switch to Groq." }, { status: 503 });
      }

      const geminiMessages = messages.map((m: any) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);

      try {
        const geminiResponse = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
              contents: geminiMessages,
              generationConfig: { temperature: 0.7 },
            }),
            signal: controller.signal,
          }
        );
        clearTimeout(timeout);

        if (!geminiResponse.ok) {
          const errText = await geminiResponse.text();
          let errMsg = "Gemini API error";
          try { errMsg = JSON.parse(errText)?.error?.message || errMsg; } catch {}
          return NextResponse.json({ error: errMsg }, { status: geminiResponse.status });
        }

        const data = await geminiResponse.json();
        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn't generate a response.";
        return NextResponse.json({ reply });
      } catch (err: any) {
        clearTimeout(timeout);
        if (err.name === "AbortError") {
          return NextResponse.json({ error: "Request timed out. Please try again." }, { status: 504 });
        }
        throw err;
      }
    }

    // Groq provider (default)
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "GROQ_API_KEY is not configured. AI features are unavailable." }, { status: 503 });
    }

    // Resolve model
    let actualModel = groqModel === "auto-mode" ? "llama-3.3-70b-versatile" : groqModel;
    actualModel = actualModel.replace("-tools", "");

    // Validate model is a chat model (not whisper, not safety, not TTS)
    if (!VALID_CHAT_MODELS.has(actualModel)) {
      actualModel = "llama-3.1-8b-instant"; // fallback to safe default
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    try {
      const groqResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: actualModel,
          messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
          temperature: 0.7,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!groqResponse.ok) {
        const errText = await groqResponse.text();
        let errMsg = "Groq API error";
        try { errMsg = JSON.parse(errText)?.error?.message || errMsg; } catch {}
        return NextResponse.json({ error: errMsg }, { status: groqResponse.status });
      }

      const data = await groqResponse.json();
      const reply = data.choices?.[0]?.message?.content;
      if (!reply) {
        return NextResponse.json({ error: "Empty response from AI model" }, { status: 502 });
      }
      return NextResponse.json({ reply });
    } catch (err: any) {
      clearTimeout(timeout);
      if (err.name === "AbortError") {
        return NextResponse.json({ error: "Request timed out. Please try again." }, { status: 504 });
      }
      throw err;
    }
  } catch (error: any) {
    console.error("AI Chat Error:", error);
    return NextResponse.json(
      { error: error.message || "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
