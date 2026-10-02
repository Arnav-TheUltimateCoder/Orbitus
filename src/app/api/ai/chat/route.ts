import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { messages, provider = "groq" } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: "Invalid messages format" }, { status: 400 });
    }

    if (provider === "gemini") {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return NextResponse.json({ error: "GEMINI_API_KEY is not configured" }, { status: 500 });
      }

      // Convert standard OpenAI messages to Gemini format
      const geminiMessages = messages.map((m: any) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }]
      }));

      const geminiResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: "You are the Orbitus AI Study Assistant. You are strictly locked to answering questions related to education, studying, academics, and school-related topics. If a user asks about anything outside of academic subjects or campus life, you must politely decline to answer and remind them of your purpose." }]
          },
          contents: geminiMessages,
          generationConfig: { temperature: 0.7 },
        }),
      });

      if (!geminiResponse.ok) {
        const errorData = await geminiResponse.json();
        throw new Error(errorData.error?.message || "Gemini API error");
      }

      const data = await geminiResponse.json();
      const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn't generate a response.";
      return NextResponse.json({ reply });
    }

    // Default to Groq
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "GROQ_API_KEY is not configured" }, { status: 500 });
    }

    const groqResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-20b", // Updated to supported OSS model
        messages: [
          {
            role: "system",
            content: "You are the Orbitus AI Study Assistant. You are strictly locked to answering questions related to education, studying, academics, and school-related topics. If a user asks about anything outside of academic subjects or campus life, you must politely decline to answer and remind them of your purpose."
          },
          ...messages
        ],
        temperature: 0.7,
      }),
    });

    if (!groqResponse.ok) {
      const errorData = await groqResponse.json();
      throw new Error(errorData.error?.message || "Groq API error");
    }

    const data = await groqResponse.json();
    return NextResponse.json({
      reply: data.choices[0].message.content
    });

  } catch (error: any) {
    console.error("AI Chat Error:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch response" }, { status: 500 });
  }
}
