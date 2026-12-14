import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api/auth";
import {
  ExecutedAction,
  executeWorkspaceTool,
  getAuthorizedToolsForUser,
  WorkspaceToolDef,
} from "@/lib/ai/workspaceTools";

const GEMINI_MODEL_MAP: Record<string, string> = {
  "gemini-3.8-flash": "gemini-3.8-flash",
  "gemini-4-argon": "gemini-4-argon",
  "gemini-3.5-flash-lite": "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite": "gemini-3.1-flash-lite",
  "gemma-4-31b-it": "gemma-4-31b-it",
};

const GROQ_MODEL_MAP: Record<string, string> = {
  "qwen/qwen3.8-27b": "qwen/qwen3.8-27b",
  "openai/gpt-oss-20b": "openai/gpt-oss-20b",
  "openai/gpt-oss-120b": "openai/gpt-oss-120b",
  "llama-3.3-70b-versatile": "openai/gpt-oss-120b",
  "llama-3.1-8b-instant": "qwen/qwen3.8-27b",
};

function buildWorkspaceSystemPrompt(role: string, schoolId: string | null, autopilot: boolean): string {
  return `You are OrbAI Workspace — the autonomous AI operations powerhouse for the Orbitus Digital Campus Platform.
Current user role: ${role}
Active school_id: ${schoolId || "none"}
Execution mode: ${autopilot ? "AUTOPILOT (write tools execute immediately)" : "CONFIRMATION (write tools stage a preview for 1-click user approval)"}

Your job is to actually DO real work inside Orbitus using your tools:
- Always call read tools first to look up real IDs (students, users, invoices) before calling write tools. Never invent UUIDs.
- For sending messages: first call list_users_for_messaging to find the recipient's UUID, then call send_message.
- For fee reminders or recording payments: first call get_fee_status to find the exact invoice_id, amount, and student name.
- For campus briefings: call get_campus_overview and summarize attendance, overdue fees, recent notices, open incidents, and visitors with clear markdown tables or bullet points.
- If a write tool returns status "pending_confirmation", tell the user concisely that the action is staged below for their 1-click approval.
- Be crisp, accurate, and executive. Never fabricate database records.`;
}

export async function GET() {
  try {
    const ctx = await requireApiUser();
    const overview = await executeWorkspaceTool("get_campus_overview", {}, ctx);
    const tools = getAuthorizedToolsForUser(ctx).map((t) => ({
      name: t.name,
      description: t.description,
      isWrite: t.isWrite,
    }));
    return NextResponse.json({
      role: ctx.role,
      schoolId: ctx.schoolId,
      overview: overview.output,
      tools,
    });
  } catch (err: any) {
    const status = err?.status || 500;
    return NextResponse.json({ error: err?.message || "Unauthorized" }, { status });
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await requireApiUser();
    const body = await req.json();

    // 1. Direct 1-click confirmation of a staged write action
    if (body.confirmAction && body.confirmAction.tool) {
      const { tool, args } = body.confirmAction;
      const result = await executeWorkspaceTool(tool, args || {}, ctx, { confirmed: true });
      return NextResponse.json({
        confirmedResult: result.output,
        actionRecord: result.actionRecord,
      });
    }

    const {
      messages = [],
      provider = "gemini",
      geminiModel = "gemini-3.8-flash",
      groqModel = "qwen/qwen3.8-27b",
      geminiApiKey,
      autopilot = false,
    } = body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Messages array is required" }, { status: 400 });
    }

    const authorizedTools = getAuthorizedToolsForUser(ctx);
    const systemPrompt = buildWorkspaceSystemPrompt(ctx.role, ctx.schoolId, Boolean(autopilot));
    const actions: ExecutedAction[] = [];
    const toolTrace: { tool: string; args: any; status: string }[] = [];

    if (provider === "gemini") {
      const apiKey = geminiApiKey?.trim() || process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return NextResponse.json(
          { error: "GEMINI_API_KEY is not configured. Add it in .env.local or switch to Groq." },
          { status: 503 }
        );
      }

      const actualModel = GEMINI_MODEL_MAP[geminiModel] || "gemini-3.8-flash";
      const result = await runGeminiToolLoop({
        apiKey,
        model: actualModel,
        systemPrompt,
        messages,
        tools: authorizedTools,
        ctx,
        autopilot: Boolean(autopilot),
        actions,
        toolTrace,
      });

      return NextResponse.json({
        reply: result.reply,
        actions,
        toolTrace,
        model: actualModel,
        provider: "gemini",
      });
    }

    // Groq OpenAI-compatible tool loop
    const groqKey = process.env.GROQ_API_KEY;
    if (!groqKey) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is not configured." },
        { status: 503 }
      );
    }

    const actualGroqModel = GROQ_MODEL_MAP[groqModel] || "qwen/qwen3.8-27b";
    const result = await runGroqToolLoop({
      apiKey: groqKey,
      model: actualGroqModel,
      systemPrompt,
      messages,
      tools: authorizedTools,
      ctx,
      autopilot: Boolean(autopilot),
      actions,
      toolTrace,
    });

    return NextResponse.json({
      reply: result.reply,
      actions,
      toolTrace,
      model: actualGroqModel,
      provider: "groq",
    });
  } catch (err: any) {
    const status = err?.status || 500;
    return NextResponse.json(
      { error: err?.message || "Workspace AI error" },
      { status }
    );
  }
}

async function runGeminiToolLoop({
  apiKey,
  model,
  systemPrompt,
  messages,
  tools,
  ctx,
  autopilot,
  actions,
  toolTrace,
}: {
  apiKey: string;
  model: string;
  systemPrompt: string;
  messages: { role: string; content: string }[];
  tools: WorkspaceToolDef[];
  ctx: any;
  autopilot: boolean;
  actions: ExecutedAction[];
  toolTrace: { tool: string; args: any; status: string }[];
}): Promise<{ reply: string }> {
  const contents: any[] = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const functionDeclarations = tools.map((t) => ({
    name: t.name,
    description: t.description,
    parameters: t.parameters,
  }));

  for (let round = 0; round < 5; round++) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          tools: [{ functionDeclarations }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 4096 },
        }),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      let msg = `Gemini API error (${res.status})`;
      try {
        msg = JSON.parse(errText)?.error?.message || msg;
      } catch {}
      throw Object.assign(new Error(msg), { status: res.status });
    }

    const data = await res.json();
    const parts = data.candidates?.[0]?.content?.parts || [];
    const fnCalls = parts.filter((p: any) => p.functionCall);

    if (fnCalls.length === 0) {
      const text = parts
        .filter((p: any) => p.text && !p.thought)
        .map((p: any) => p.text)
        .join("\n")
        .trim();
      return { reply: text || "Done." };
    }

    contents.push({ role: "model", parts });

    const fnResponses: any[] = [];
    for (const part of fnCalls) {
      const { name, args } = part.functionCall;
      const execResult = await executeWorkspaceTool(name, args || {}, ctx, { autopilot });
      if (execResult.actionRecord) actions.push(execResult.actionRecord);
      toolTrace.push({
        tool: name,
        args: args || {},
        status: execResult.output?.error
          ? "error"
          : execResult.actionRecord?.status || "ok",
      });
      fnResponses.push({
        functionResponse: {
          name,
          response: { result: execResult.output },
        },
      });
    }

    contents.push({ role: "user", parts: fnResponses });
  }

  return { reply: "Completed workspace operations." };
}

async function runGroqToolLoop({
  apiKey,
  model,
  systemPrompt,
  messages,
  tools,
  ctx,
  autopilot,
  actions,
  toolTrace,
}: {
  apiKey: string;
  model: string;
  systemPrompt: string;
  messages: { role: string; content: string }[];
  tools: WorkspaceToolDef[];
  ctx: any;
  autopilot: boolean;
  actions: ExecutedAction[];
  toolTrace: { tool: string; args: any; status: string }[];
}): Promise<{ reply: string }> {
  const apiMessages: any[] = [
    { role: "system", content: systemPrompt },
    ...messages.map((m) => ({ role: m.role, content: m.content })),
  ];

  const openAITools = tools.map((t) => ({
    type: "function",
    function: {
      name: t.name,
      description: t.description,
      parameters: t.parameters,
    },
  }));

  for (let round = 0; round < 5; round++) {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: apiMessages,
        tools: openAITools,
        tool_choice: "auto",
        temperature: 0.2,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      let msg = `Groq API error (${res.status})`;
      try {
        msg = JSON.parse(errText)?.error?.message || msg;
      } catch {}
      throw Object.assign(new Error(msg), { status: res.status });
    }

    const data = await res.json();
    const choiceMsg = data.choices?.[0]?.message;
    if (!choiceMsg) return { reply: "Empty response from model." };

    const toolCalls = choiceMsg.tool_calls || [];
    if (toolCalls.length === 0) {
      return { reply: (choiceMsg.content || "Done.").replace(/<think>[\s\S]*?<\/think>/gi, "").trim() };
    }

    apiMessages.push(choiceMsg);

    for (const tc of toolCalls) {
      const fnName = tc.function?.name;
      let fnArgs: Record<string, any> = {};
      try {
        fnArgs = tc.function?.arguments ? JSON.parse(tc.function.arguments) : {};
      } catch {}

      const execResult = await executeWorkspaceTool(fnName, fnArgs, ctx, { autopilot });
      if (execResult.actionRecord) actions.push(execResult.actionRecord);
      toolTrace.push({
        tool: fnName,
        args: fnArgs,
        status: execResult.output?.error
          ? "error"
          : execResult.actionRecord?.status || "ok",
      });

      apiMessages.push({
        role: "tool",
        tool_call_id: tc.id,
        content: JSON.stringify(execResult.output),
      });
    }
  }

  return { reply: "Completed workspace operations." };
}
