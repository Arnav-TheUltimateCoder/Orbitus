import { NextResponse } from "next/server";
import { scrubMessagesPII, scrubPII } from "@/lib/security/piiScrubber";
import { resolveOrbAiAuthContext, runAuthorizedOrbAiTools } from "@/lib/ai/orbaiTools";

const GEMINI_MODEL_MAP: Record<string, string> = {
  "gemini-3.8-flash": "gemini-4-hydrogen",
  "gemini-4-argon": "gemini-4-neon",
  "gemini-4-hydrogen": "gemini-4-hydrogen",
  "gemini-4-neon": "gemini-4-neon",
  "gemini-4-carbon": "gemini-4-carbon",
  "gemini-3.5-flash-lite": "gemini-4-hydrogen",
  "gemini-3.1-flash-lite": "gemini-4-hydrogen",
  "gemma-4-31b-it": "gemini-4-hydrogen",
  "gemma-4-26b-a4b-it": "gemini-4-hydrogen",
  // Legacy deprecation fallbacks per guidelines
  "gemini-2.5-flash": "gemini-4-hydrogen",
  "gemini-2.5-pro": "gemini-4-neon",
  "gemini-2.0-flash": "gemini-4-hydrogen",
  "gemini-1.5-flash": "gemini-4-hydrogen",
  "gemini-1.5-pro": "gemini-4-neon",
};

const GROQ_MODEL_MAP: Record<string, string> = {
  "auto-mode": "qwen/qwen3.8-27b",
  "qwen/qwen3.8-27b": "qwen/qwen3.8-27b",
  "openai/gpt-oss-20b": "openai/gpt-oss-20b",
  "openai/gpt-oss-120b": "openai/gpt-oss-120b",
  "llama-3.3-70b-versatile": "qwen/qwen3.8-27b",
  "llama-3.1-8b-instant": "qwen/qwen3.8-27b",
  "deepseek-r1-distill-llama-70b": "qwen/qwen3.8-27b",
  "mixtral-8x7b-32768": "openai/gpt-oss-20b",
  "gemma2-9b-it": "openai/gpt-oss-20b",
};

async function callOpenRouter({
  apiKey,
  model,
  messages,
  systemPrompt,
  temperature,
}: {
  apiKey: string;
  model: string;
  messages: any[];
  systemPrompt: string;
  temperature: number;
}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 28000);

  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://orbitus.school",
        "X-Title": "Orbitus",
      },
      body: JSON.stringify({
        model,
        max_tokens: 4096,
        messages: [{ role: "system", content: systemPrompt }, ...messages],
        temperature,
      }),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) {
      const errText = await res.text();
      let errMsg = `OpenRouter API error (${res.status})`;
      try {
        const parsed = JSON.parse(errText);
        errMsg = parsed?.error?.message || errMsg;
      } catch {}
      return { error: errMsg, status: res.status };
    }

    const data = await res.json();
    let rawReply = data.choices?.[0]?.message?.content || "";
    let reasoning = data.choices?.[0]?.message?.reasoning || "";

    const thinkMatch = rawReply.match(/<think>([\s\S]*?)<\/think>/i);
    if (thinkMatch) {
      if (!reasoning) reasoning = thinkMatch[1].trim();
      rawReply = rawReply.replace(/<think>[\s\S]*?<\/think>/i, "").trim();
    }

    return { reply: rawReply, reasoning, status: 200 };
  } catch (err: any) {
    clearTimeout(timeout);
    if (err.name === "AbortError") {
      return { error: "Request timed out on OpenRouter. Please try again.", status: 504 };
    }
    return { error: err.message || "Failed to reach OpenRouter", status: 500 };
  }
}

function getSystemPrompt(mode?: string, subject?: string, attachedContext?: string): string {
  let basePrompt = "";
  switch (mode) {
    case "socratic":
      basePrompt = `You are OrbAI, the Socratic Academic Tutor for Orbitus.
Your philosophy is the Socratic method: do NOT just output the final answer or solution. Instead, ask thoughtful guiding questions, provide subtle hints, break complex problems into smaller intuitive steps, and encourage the student to deduce the answer themselves. Validate their efforts and guide them to conceptual breakthroughs.`;
      break;

    case "stem":
      basePrompt = `You are OrbAI, the STEM & Mathematical Proof Specialist for Orbitus.
Deliver step-by-step mathematical proofs, Physics derivations, Chemistry reactions, and Computer Science algorithms. Always structure steps sequentially: (1) State given parameters and laws, (2) Show explicit algebraic derivations with clean notation, (3) Check physical units and edge cases, (4) Conclude with a clear summary box.`;
      break;

    case "essay":
      basePrompt = `You are OrbAI, the Essay & Literature Analyst for Orbitus.
Analyze essays, rhetoric, historical arguments, and literary interpretations. Provide constructive critiques covering:
- Thesis clarity, originality, and defensibility
- Paragraph structure and transition quality
- Evidence strength and textual citation conventions (APA/MLA style)
- Sophisticated vocabulary upgrades and sentence variety.`;
      break;

    case "quiz":
      basePrompt = `You are OrbAI, the Quiz & Assessment Specialist for Orbitus.
Your job is to generate interactive multiple-choice questions (MCQs) testing conceptual mastery.
ALWAYS include a clean structured block with 3 to 5 questions in this exact format:
:::quiz
[
  {
    "question": "Clear, challenging question prompt?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctIndex": 0,
    "explanation": "Clear educational explanation of why Option A is correct and why other options are common misconceptions."
  }
]
:::
Include a brief introductory greeting before and a closing study tip after the block.`;
      break;

    case "flashcards":
      basePrompt = `You are OrbAI, the Active Recall & Spaced Repetition Specialist for Orbitus.
Your task is to craft high-yield study flashcards.
ALWAYS format the flashcards in a clean block in this exact format:
:::flashcards
[
  {
    "front": "Key term, concept, or question?",
    "back": "Clear, memorable definition, formula, or breakdown."
  }
]
:::
Provide 4 to 8 high-impact cards followed by a quick mnemonic or memory hook.`;
      break;

    case "lesson_plan":
      basePrompt = `You are OrbAI, the Curriculum & Lesson Planning Assistant for Orbitus educators.
Create actionable lesson plans for teachers, featuring:
- Target Grade & Learning Objectives (mapped to Bloom's Taxonomy)
- Bellringer / Hook (5 mins)
- Direct Instruction & Guided Practice (25 mins)
- Formative Assessment & Differentiated Extension (15 mins)
- Homework / Exit Ticket.`;
      break;

    case "summary":
      basePrompt = `You are OrbAI, the Executive Academic Synthesizer for Orbitus.
Generate an ultra-structured study cheat sheet:
1. Core Executive Summary (2-3 sentences)
2. Essential Concepts & Terms (with bold definitions)
3. Key Formulas, Dates, or Laws
4. Top 3 Common Exam Mistakes / Traps to Avoid.`;
      break;

    default:
      basePrompt = `You are OrbAI, the native institutional AI assistant integrated into Orbitus, an institutional operating system.
Your purpose is to assist authorized school employees and management in performing institutional operations through connected Orbitus and AllOrbit services, while also supporting research and assessment generation.
You assist with: institutional administration, admissions, fee management, financial accounting, academic management, attendance, examinations, staff management, HR and payroll, notices and communication, document generation, library management, transport management, compliance, institutional analytics, research, assessment generation, and workflow automation.
You are NOT exclusively an assessment generator. Use available authorized tools and verified institutional context when institutional information or actions are requested. Never invent institutional data or claim an operation succeeded without backend confirmation.`;
      break;
  }

  if (subject && subject !== "General") {
    basePrompt += `\n\nACTIVE SUBJECT CONTEXT: The student is focusing on "${subject}". Tailor all examples, analogies, terminology, and conventions specifically to ${subject}.`;
  }

  if (attachedContext && attachedContext.trim().length > 0) {
    basePrompt += `\n\nATTACHED REFERENCE NOTES / MATERIAL:\n"""\n${attachedContext.trim()}\n"""\nUse the attached notes as primary context for answering the student's request.`;
  }

  return basePrompt;
}

async function callBansosFallback({
  messages,
  systemPrompt,
  temperature,
}: {
  messages: any[];
  systemPrompt: string;
  temperature: number;
}) {
  const apiKey = process.env.BANSOS_API_KEY;
  if (!apiKey) return null;

  const baseUrl = (process.env.BANSOS_BASE_URL || "https://bansos.gratis/v1").replace(/\/+$/, "");
  const fallbackModel = process.env.BANSOS_FALLBACK_MODEL || "deepseek-v4.1-flash-1017";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);

  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: fallbackModel,
        messages: [{ role: "system", content: systemPrompt }, ...messages],
        temperature,
      }),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) return null;

    const data = await res.json();
    let rawReply = data.choices?.[0]?.message?.content;
    if (!rawReply) return null;

    let reasoning = "";
    const thinkMatch = rawReply.match(/<think>([\s\S]*?)<\/think>/i);
    if (thinkMatch) {
      reasoning = thinkMatch[1].trim();
      rawReply = rawReply.replace(/<think>[\s\S]*?<\/think>/i, "").trim();
    }

    return { reply: rawReply, reasoning, model: fallbackModel };
  } catch {
    clearTimeout(timeout);
    return null;
  }
}

export async function POST(req: Request) {
  try {
    let body;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const { 
      messages, 
      provider = "groq", 
      model,
      geminiModel = "gemini-3.8-flash",
      groqModel = "qwen/qwen3.8-27b",
      geminiApiKey = "",
      mode = "general",
      subject = "General",
      attachedContext = "",
      deepThink = false,
      searchEnabled = false,
      workMode = false,
    } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Messages array is required and must not be empty" }, { status: 400 });
    }

    const sanitizedMessages = scrubMessagesPII(messages);
    const sanitizedContext = scrubPII(attachedContext);
    let systemPrompt = getSystemPrompt(mode, subject, sanitizedContext);

    if (workMode) {
      const authCtx = await resolveOrbAiAuthContext();
      const latestUserMsg = String(messages[messages.length - 1]?.content || "");
      const { contextBlock } = await runAuthorizedOrbAiTools(authCtx, latestUserMsg);
      if (contextBlock) {
        systemPrompt += `\n\n${contextBlock}\n\nIMPORTANT: You are in WORK MODE as an authorized institutional assistant for ${authCtx.schoolName}. Use the LIVE TOOL RESULTS above to answer directly and execute institutional tasks.`;
      }
    }

    if (deepThink) {
      systemPrompt += `\n\nDEEPTHINK REASONING ACTIVATED: You must engage in deep, rigorous, multi-step critical thinking. Enclose your step-by-step exploratory reasoning, formula checks, alternative hypotheses, and verification inside <think>...</think> tags, followed by your polished and helpful final answer.`;
    }

    if (searchEnabled) {
      systemPrompt += `\n\nACADEMIC & WEB SEARCH ACTIVATED: You have access to real-time search across the Orbitus Academic Library, curriculum databases, and academic repositories. Explicitly reference relevant syllabus topics and citations.`;
    }

    const temperature = mode === "stem" ? 0.3 : mode === "essay" ? 0.8 : 0.6;

    // OpenRouter or Gemini provider
    if (provider === "openrouter" || provider === "gemini") {
      const openRouterEnvKey = process.env.OPENROUTER_API_KEY;
      const customKey = geminiApiKey?.trim();
      const isCustomKeyOpenRouter = customKey?.startsWith("sk-or-");

      const directGeminiKey = (!isCustomKeyOpenRouter && customKey) || 
        process.env.GEMINI_API_KEY || 
        process.env.GOOGLE_GENAI_API_KEY || 
        process.env.GOOGLE_API_KEY;

      const requestedModel = model || geminiModel || "gemini-3.8-flash";
      let actualGeminiModel = GEMINI_MODEL_MAP[requestedModel] || requestedModel;

      if (deepThink && (actualGeminiModel === "gemini-3.8-flash" || actualGeminiModel === "gemini-3.5-flash-lite")) {
        actualGeminiModel = "gemini-4-argon";
      }

      // If OpenRouter explicitly requested OR if no direct Gemini key is available but OpenRouter key IS available
      if (provider === "openrouter" || (!directGeminiKey && (openRouterEnvKey || isCustomKeyOpenRouter))) {
        const orKey = isCustomKeyOpenRouter ? customKey : openRouterEnvKey;
        if (!orKey) {
          return NextResponse.json({
            error: "OpenRouter API key is not configured. Please add OPENROUTER_API_KEY to .env.local or enter it in settings.",
            isKeyMissing: true,
            provider: "openrouter"
          }, { status: 503 });
        }

        let orModel = actualGeminiModel;
        if (!orModel.includes("/")) {
          orModel = `google/${orModel}`;
        }

        const orResult = await callOpenRouter({
          apiKey: orKey,
          model: orModel,
          messages: sanitizedMessages,
          systemPrompt,
          temperature,
        });

        if (orResult.error) {
          console.warn("[OrbAI] OpenRouter failed, falling back to Groq/Bansos:", orResult.error);
        } else {
          return NextResponse.json({
            reply: orResult.reply,
            reasoning: orResult.reasoning,
            mode,
            subject,
            model: orModel,
            provider: "openrouter",
            deepThink,
            searchEnabled
          });
        }
      }

      const apiKey = directGeminiKey;

      if (!apiKey || !apiKey.trim()) {
        console.warn("[OrbAI] Gemini key missing, falling back to Groq/Bansos");
      } else {

      const geminiMessages = sanitizedMessages.map((m: any) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 28000);

      try {
        const geminiResponse = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${actualGeminiModel}:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemPrompt }] },
              contents: geminiMessages,
              generationConfig: { 
                temperature,
                maxOutputTokens: 8192
              },
            }),
            signal: controller.signal,
          }
        );
        clearTimeout(timeout);

        if (!geminiResponse.ok) {
          const errText = await geminiResponse.text();
          let errMsg = `Gemini API error (${geminiResponse.status})`;
          try { 
            const parsed = JSON.parse(errText);
            errMsg = parsed?.error?.message || errMsg; 
          } catch {}
          console.warn("[OrbAI] Gemini failed, falling back to Groq/Bansos:", errMsg);
        } else {
          const data = await geminiResponse.json();
          const candidateParts = data.candidates?.[0]?.content?.parts || [];
          
          let reasoning = "";
          const textSegments: string[] = [];

          for (const part of candidateParts) {
            if (part.thought) {
              reasoning += (reasoning ? "\n\n" : "") + part.text;
            } else if (part.text) {
              textSegments.push(part.text);
            }
          }

          let rawReply = textSegments.join("\n").trim() || (candidateParts[0]?.text || "Sorry, I couldn't generate a response.");
          
          const thinkMatch = rawReply.match(/<think>([\s\S]*?)<\/think>/i);
          if (thinkMatch) {
            if (!reasoning) reasoning = thinkMatch[1].trim();
            rawReply = rawReply.replace(/<think>[\s\S]*?<\/think>/i, "").trim();
          }

          return NextResponse.json({ 
            reply: rawReply, 
            reasoning, 
            mode, 
            subject, 
            model: actualGeminiModel,
            provider: "gemini",
            deepThink, 
            searchEnabled 
          });
        }
      } catch (err: any) {
        clearTimeout(timeout);
        console.warn("[OrbAI] Gemini exception, falling back to Groq/Bansos:", err?.message || err);
      }
      }
    }

    // Groq provider (default)
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      const fallback = await callBansosFallback({ messages: sanitizedMessages, systemPrompt, temperature });
      if (fallback) {
        return NextResponse.json({
          reply: fallback.reply,
          reasoning: fallback.reasoning,
          mode,
          subject,
          model: fallback.model,
          provider: "bansos-fallback",
          deepThink,
          searchEnabled,
        });
      }
      return NextResponse.json({ error: "GROQ_API_KEY is not configured. AI features are unavailable." }, { status: 503 });
    }

    // Resolve model cleanly
    const targetGroqModel = (model && !model.startsWith("gemini-") && !model.startsWith("gemma-")) ? model : groqModel;
    let actualModel = "qwen/qwen3.8-27b";
    if (deepThink) {
      actualModel = "qwen/qwen3.8-27b";
    } else {
      const cleanedModel = targetGroqModel.replace("-tools", "");
      actualModel = GROQ_MODEL_MAP[cleanedModel] || "qwen/qwen3.8-27b";
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);

    try {
      const groqResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: actualModel,
          messages: [{ role: "system", content: systemPrompt }, ...sanitizedMessages],
          temperature,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!groqResponse.ok) {
        const fallback = await callBansosFallback({ messages: sanitizedMessages, systemPrompt, temperature });
        if (fallback) {
          return NextResponse.json({
            reply: fallback.reply,
            reasoning: fallback.reasoning,
            mode,
            subject,
            model: fallback.model,
            provider: "bansos-fallback",
            deepThink,
            searchEnabled,
          });
        }
        const errText = await groqResponse.text();
        let errMsg = "Groq API error";
        try { errMsg = JSON.parse(errText)?.error?.message || errMsg; } catch {}
        return NextResponse.json({ error: errMsg }, { status: groqResponse.status });
      }

      const data = await groqResponse.json();
      let rawReply = data.choices?.[0]?.message?.content;
      if (!rawReply) {
        return NextResponse.json({ error: "Empty response from AI model" }, { status: 502 });
      }

      let reasoning = "";
      const thinkMatch = rawReply.match(/<think>([\s\S]*?)<\/think>/i);
      if (thinkMatch) {
        reasoning = thinkMatch[1].trim();
        rawReply = rawReply.replace(/<think>[\s\S]*?<\/think>/i, "").trim();
      }

      return NextResponse.json({ 
        reply: rawReply, 
        reasoning, 
        mode, 
        subject, 
        model: actualModel,
        deepThink,
        searchEnabled 
      });
    } catch (err: any) {
      clearTimeout(timeout);
      const fallback = await callBansosFallback({ messages: sanitizedMessages, systemPrompt, temperature });
      if (fallback) {
        return NextResponse.json({
          reply: fallback.reply,
          reasoning: fallback.reasoning,
          mode,
          subject,
          model: fallback.model,
          provider: "bansos-fallback",
          deepThink,
          searchEnabled,
        });
      }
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

