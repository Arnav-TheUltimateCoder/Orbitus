"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUp,
  Bell,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  ExternalLink,
  Loader2,
  MessageSquare,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Users,
  Wrench,
  XCircle,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { OrbAIMessageRenderer } from "./OrbAIMessageRenderer";

interface ActionRecord {
  id: string;
  tool: string;
  status: "executed" | "pending_confirmation" | "error";
  summary: string;
  data?: any;
  link?: string;
  linkLabel?: string;
  args?: Record<string, any>;
  timestamp: string;
}

interface WorkspaceMessage {
  role: "user" | "assistant";
  content: string;
  actions?: ActionRecord[];
  toolTrace?: { tool: string; args: any; status: string }[];
}

interface CampusOverview {
  date?: string;
  active_students?: number;
  attendance_today?: Record<string, number>;
  unpaid_or_overdue_invoices?: number;
  pending_fee_amount?: number;
  recent_notices?: { id: string; title: string; priority: string }[];
  open_incidents?: { id: string; title: string; severity: string }[];
}

interface OrbAIWorkspacePanelProps {
  provider: "groq" | "gemini";
  geminiModel: string;
  groqModel: string;
  geminiApiKey: string;
}

const QUICK_WORKFLOWS = [
  {
    label: "Morning Campus Briefing",
    icon: Sparkles,
    color: "text-amber-400",
    prompt:
      "Give me a complete executive campus briefing for today: attendance breakdown, unpaid/overdue fees, open incidents, recent notices, and visitors.",
  },
  {
    label: "Publish Notice",
    icon: Bell,
    color: "text-blue-400",
    prompt:
      "Draft and publish a school notice to all parents & students about tomorrow's Parent-Teacher Meeting at 10:00 AM in the main auditorium.",
  },
  {
    label: "Overdue Fees & Reminders",
    icon: CreditCard,
    color: "text-emerald-400",
    prompt:
      "Check all unpaid and overdue fee invoices right now, summarize the total pending amount, and prepare fee reminders for the top overdue invoices.",
  },
  {
    label: "Message Staff / Teacher",
    icon: MessageSquare,
    color: "text-purple-400",
    prompt:
      "List available teachers/staff in my school so I can send a direct message.",
  },
  {
    label: "Attendance Check",
    icon: ClipboardCheck,
    color: "text-cyan-400",
    prompt:
      "Show me today's attendance report and highlight any students marked absent or late.",
  },
  {
    label: "Create Assignment",
    icon: BookOpen,
    color: "text-rose-400",
    prompt:
      "Create a new assignment titled 'Chapter 5 Practice Worksheet' due next Friday with max marks 50.",
  },
];

export function OrbAIWorkspacePanel({
  provider,
  geminiModel,
  groqModel,
  geminiApiKey,
}: OrbAIWorkspacePanelProps) {
  const [messages, setMessages] = useState<WorkspaceMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [autopilot, setAutopilot] = useState(false);
  const [overview, setOverview] = useState<CampusOverview | null>(null);
  const [userRole, setUserRole] = useState<string>("member");
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [activityLog, setActivityLog] = useState<ActionRecord[]>([]);

  const endRef = useRef<HTMLDivElement>(null);

  const fetchOverview = async () => {
    setLoadingOverview(true);
    try {
      const res = await fetch("/api/ai/workspace");
      if (res.ok) {
        const data = await res.json();
        setOverview(data.overview || null);
        if (data.role) setUserRole(data.role);
      }
    } catch {
      // Non-fatal
    } finally {
      setLoadingOverview(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSend = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || isLoading) return;

    if (!overrideText) setInput("");
    const nextMessages: WorkspaceMessage[] = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setIsLoading(true);

    try {
      const res = await fetch("/api/ai/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
          provider,
          geminiModel,
          groqModel,
          geminiApiKey,
          autopilot,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Workspace AI error");

      const newActions: ActionRecord[] = data.actions || [];
      const executed = newActions.filter((a) => a.status === "executed");
      if (executed.length > 0) {
        setActivityLog((prev) => [...executed, ...prev].slice(0, 20));
        fetchOverview();
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply || "Completed.",
          actions: newActions,
          toolTrace: data.toolTrace || [],
        },
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `**Workspace Error:** ${err?.message || "Unable to complete request."}`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmAction = async (msgIdx: number, action: ActionRecord) => {
    setConfirmingId(action.id);
    try {
      const res = await fetch("/api/ai/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          confirmAction: { tool: action.tool, args: action.args || {} },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to execute action");

      const updated: ActionRecord = data.actionRecord || {
        ...action,
        status: "executed",
      };

      setMessages((prev) =>
        prev.map((m, i) =>
          i === msgIdx
            ? {
                ...m,
                actions: (m.actions || []).map((a) => (a.id === action.id ? updated : a)),
              }
            : m
        )
      );

      if (updated.status === "executed") {
        setActivityLog((prev) => [updated, ...prev].slice(0, 20));
        fetchOverview();
      }
    } catch (err: any) {
      setMessages((prev) =>
        prev.map((m, i) =>
          i === msgIdx
            ? {
                ...m,
                actions: (m.actions || []).map((a) =>
                  a.id === action.id
                    ? { ...a, status: "error", summary: err?.message || "Execution failed" }
                    : a
                ),
              }
            : m
        )
      );
    } finally {
      setConfirmingId(null);
    }
  };

  const handleDismissAction = (msgIdx: number, actionId: string) => {
    setMessages((prev) =>
      prev.map((m, i) =>
        i === msgIdx
          ? {
              ...m,
              actions: (m.actions || []).filter((a) => a.id !== actionId),
            }
          : m
      )
    );
  };

  const totalPresent = overview?.attendance_today?.present || 0;
  const totalAbsent = overview?.attendance_today?.absent || 0;

  return (
    <div className="flex flex-1 overflow-hidden bg-[#0a0a0d]">
      {/* Main Agentic Canvas */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Workspace Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 bg-[#0e0e12]/90 px-5 py-2.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300 border border-amber-500/25">
              <Zap className="h-3 w-3" />
              AI Powerhouse
            </span>
            <span className="text-xs text-zinc-400">
              Role: <strong className="text-zinc-200 capitalize">{userRole}</strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setAutopilot((v) => !v)}
              className={cn(
                "flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border transition-all",
                autopilot
                  ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                  : "bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10"
              )}
              title="When Autopilot is ON, write actions execute immediately without 1-click confirmation."
            >
              <Zap className="h-3 w-3" />
              {autopilot ? "Autopilot: ON" : "Confirm Writes: ON"}
            </button>
          </div>
        </div>

        {/* Conversation / Launchpad */}
        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 hide-scrollbar">
          {messages.length === 0 ? (
            <div className="mx-auto max-w-3xl pt-4">
              <div className="mb-6">
                <h2 className="text-2xl font-bold tracking-tight text-white">
                  Orbitus AI Workspace
                </h2>
                <p className="mt-1 text-sm text-zinc-400">
                  Command your entire campus in natural language — send messages, publish notices,
                  check &amp; remind fees, mark attendance, and log incidents directly.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {QUICK_WORKFLOWS.map((wf) => {
                  const Icon = wf.icon;
                  return (
                    <button
                      key={wf.label}
                      type="button"
                      onClick={() => handleSend(wf.prompt)}
                      className="group flex items-start gap-3 rounded-2xl border border-white/10 bg-[#141418] p-4 text-left transition-all hover:border-white/20 hover:bg-[#1a1a20]"
                    >
                      <div className="mt-0.5 rounded-xl bg-white/5 p-2">
                        <Icon className={cn("h-4 w-4", wf.color)} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-white group-hover:text-amber-300 transition-colors">
                          {wf.label}
                        </div>
                        <div className="mt-0.5 line-clamp-2 text-xs text-zinc-400">
                          {wf.prompt}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-6 pb-8">
              {messages.map((msg, idx) => (
                <div key={idx} className="space-y-3">
                  <div
                    className={cn(
                      "flex w-full",
                      msg.role === "user" ? "justify-end" : "justify-start"
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[90%] rounded-2xl px-4 py-3 text-sm",
                        msg.role === "user"
                          ? "bg-white text-zinc-950 font-medium"
                          : "bg-[#141418] border border-white/10 text-zinc-100 w-full"
                      )}
                    >
                      {msg.role === "user" ? (
                        msg.content
                      ) : (
                        <OrbAIMessageRenderer role="assistant" content={msg.content} />
                      )}
                    </div>
                  </div>

                  {/* Tool Execution Trace */}
                  {msg.toolTrace && msg.toolTrace.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pl-1">
                      {msg.toolTrace.map((t, tIdx) => (
                        <span
                          key={tIdx}
                          className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-zinc-400"
                        >
                          <Wrench className="h-2.5 w-2.5 text-amber-400" />
                          <span>{t.tool}</span>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Interactive Action Cards */}
                  {msg.actions && msg.actions.length > 0 && (
                    <div className="space-y-2.5 pl-1">
                      {msg.actions.map((act) => (
                        <div
                          key={act.id}
                          className={cn(
                            "rounded-2xl border p-4 transition-all",
                            act.status === "executed"
                              ? "border-emerald-500/30 bg-emerald-500/10"
                              : act.status === "error"
                              ? "border-rose-500/30 bg-rose-500/10"
                              : "border-amber-500/30 bg-amber-500/10"
                          )}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-start gap-2.5">
                              {act.status === "executed" ? (
                                <CheckCircle2 className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                              ) : act.status === "error" ? (
                                <XCircle className="h-4 w-4 text-rose-400 mt-0.5 shrink-0" />
                              ) : (
                                <Zap className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
                              )}
                              <div>
                                <div className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                                  {act.tool.replace(/_/g, " ")}
                                </div>
                                <div className="mt-0.5 text-sm text-white">{act.summary}</div>
                              </div>
                            </div>

                            {act.status === "pending_confirmation" && (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={confirmingId === act.id}
                                  onClick={() => handleDismissAction(idx, act.id)}
                                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/10"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  disabled={confirmingId === act.id}
                                  onClick={() => handleConfirmAction(idx, act)}
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-amber-300 disabled:opacity-50"
                                >
                                  {confirmingId === act.id ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                  )}
                                  Confirm &amp; Execute
                                </button>
                              </div>
                            )}

                            {act.status === "executed" && act.link && (
                              <Link
                                href={act.link}
                                className="inline-flex items-center gap-1 rounded-xl border border-emerald-400/30 bg-emerald-400/15 px-3 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-400/25"
                              >
                                {act.linkLabel || "Open"}
                                <ExternalLink className="h-3 w-3" />
                              </Link>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {isLoading && (
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
                  <span>OrbAI is executing workspace tools...</span>
                </div>
              )}
              <div ref={endRef} />
            </div>
          )}
        </div>

        {/* Bottom Command Input */}
        <div className="border-t border-white/5 bg-[#0e0e12]/90 px-4 py-3 sm:px-8">
          <div className="mx-auto flex max-w-3xl items-center gap-2 rounded-2xl border border-white/10 bg-[#141418] px-4 py-2.5 focus-within:border-amber-400/40">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Tell OrbAI what to do (e.g. 'Send a notice about Friday holiday', 'Check overdue fees')..."
              className="flex-1 bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none"
            />
            <button
              type="button"
              disabled={!input.trim() || isLoading}
              onClick={() => handleSend()}
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-400 text-zinc-950 transition hover:bg-amber-300 disabled:opacity-30"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowUp className="h-4 w-4 stroke-[2.5]" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Right Live Campus Dock (Desktop) */}
      <aside className="hidden lg:flex w-80 flex-col border-l border-white/5 bg-[#0e0e12]/70 p-4 overflow-y-auto space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Live Campus Pulse
          </h3>
          <button
            type="button"
            onClick={fetchOverview}
            className="rounded-lg p-1 text-zinc-400 hover:bg-white/5 hover:text-white"
            title="Refresh campus stats"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", loadingOverview && "animate-spin")} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-white/5 bg-[#141418] p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
              <Users className="h-3.5 w-3.5 text-blue-400" />
              Students
            </div>
            <div className="mt-1 text-lg font-bold text-white">
              {overview?.active_students ?? "—"}
            </div>
          </div>

          <div className="rounded-xl border border-white/5 bg-[#141418] p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
              <ClipboardCheck className="h-3.5 w-3.5 text-emerald-400" />
              Attendance
            </div>
            <div className="mt-1 text-lg font-bold text-white">
              {totalPresent}P / {totalAbsent}A
            </div>
          </div>

          <div className="rounded-xl border border-white/5 bg-[#141418] p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
              <CreditCard className="h-3.5 w-3.5 text-amber-400" />
              Due Invoices
            </div>
            <div className="mt-1 text-lg font-bold text-white">
              {overview?.unpaid_or_overdue_invoices ?? "—"}
            </div>
          </div>

          <div className="rounded-xl border border-white/5 bg-[#141418] p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
              <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
              Open Incidents
            </div>
            <div className="mt-1 text-lg font-bold text-white">
              {overview?.open_incidents?.length ?? "—"}
            </div>
          </div>
        </div>

        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Session Action Log
          </h3>
          {activityLog.length === 0 ? (
            <p className="rounded-xl border border-dashed border-white/10 p-3 text-xs text-zinc-500">
              Actions executed by OrbAI (notices, messages, fee reminders, attendance) will appear here.
            </p>
          ) : (
            <div className="space-y-2">
              {activityLog.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-white/5 bg-[#141418] p-2.5 text-xs"
                >
                  <div className="font-medium text-emerald-300">{item.tool.replace(/_/g, " ")}</div>
                  <div className="mt-0.5 text-zinc-300 line-clamp-2">{item.summary}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
