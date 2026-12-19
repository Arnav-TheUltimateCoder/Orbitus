"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Download,
  Lock,
  Receipt,
  ShieldCheck,
  AlertTriangle,
  Eye,
  FileSpreadsheet,
  Sparkles,
  Users,
  XCircle,
  Loader2,
  Info,
  Mail,
} from "lucide-react";
import { OrbitusLogo } from "@/components/ui/OrbitusLogo";
import {
  calculatePlanQuote,
  formatInrAmount,
  getOrbitusPlans,
  parseStudentCount,
  type PlanId,
} from "@/lib/billing/plans";
import {
  evaluateSubscriptionLifecycle,
  getLifecycleStages,
  type SubscriptionEvaluation,
  type SubscriptionStatus,
} from "@/lib/billing/subscription";

interface ManageApiResponse {
  success: boolean;
  role: string | null;
  school: {
    id: string | null;
    name: string;
    status: string;
    board: string | null;
    city: string | null;
    planId: string | null;
    studentCount: number | null;
    periodStart: string | null;
    periodEnd: string | null;
    isDemoPreview: boolean;
  };
  evaluation: SubscriptionEvaluation;
}

const STATUS_STYLES: Record<
  SubscriptionStatus,
  { badge: string; dot: string; border: string; bg: string }
> = {
  active: {
    badge:
      "bg-emerald-500/10 text-emerald-700 border-emerald-500/25 dark:text-emerald-400 dark:border-emerald-500/30",
    dot: "bg-emerald-500",
    border: "border-emerald-500/20",
    bg: "bg-emerald-500/[0.04]",
  },
  renewal_window: {
    badge:
      "bg-amber-500/10 text-amber-800 border-amber-500/30 dark:text-amber-300 dark:border-amber-500/30",
    dot: "bg-amber-500",
    border: "border-amber-500/25",
    bg: "bg-amber-500/[0.05]",
  },
  grace_period: {
    badge:
      "bg-amber-500/15 text-amber-900 border-amber-500/35 dark:text-amber-300 dark:border-amber-500/35",
    dot: "bg-amber-500",
    border: "border-amber-500/30",
    bg: "bg-amber-500/[0.06]",
  },
  read_only: {
    badge:
      "bg-rose-500/10 text-rose-700 border-rose-500/25 dark:text-rose-300 dark:border-rose-500/30",
    dot: "bg-rose-500",
    border: "border-rose-500/25",
    bg: "bg-rose-500/[0.05]",
  },
  suspended: {
    badge:
      "bg-rose-600/15 text-rose-800 border-rose-600/35 dark:text-rose-300 dark:border-rose-500/40",
    dot: "bg-rose-600",
    border: "border-rose-600/30",
    bg: "bg-rose-600/[0.06]",
  },
};

function formatDate(iso: string | null): string {
  if (!iso) return "Not set";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Not set";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function buildPreviewPeriodEnd(stage: SubscriptionStatus): string {
  const now = new Date();
  const offsetDays: Record<SubscriptionStatus, number> = {
    active: 210,
    renewal_window: 28,
    grace_period: -14,
    read_only: -45,
    suspended: -75,
  };
  return new Date(now.getTime() + offsetDays[stage] * 86_400_000).toISOString();
}

export default function ManageSubscriptionPage() {
  const plans = useMemo(() => getOrbitusPlans(), []);
  const stages = useMemo(() => getLifecycleStages(), []);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ManageApiResponse | null>(null);

  // Interactive renewal calculator state
  const [selectedPlan, setSelectedPlan] = useState<PlanId>("plus");
  const [studentCountInput, setStudentCountInput] = useState<string>("2000");

  // Allows previewing all lifecycle states when in preview mode
  const [simulatedStatus, setSimulatedStatus] = useState<SubscriptionStatus | null>(null);

  // Honest action feedback notices (never fakes payment settlement)
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [sendingEmails, setSendingEmails] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/billing/subscription", { cache: "no-store" });
        const json = await res.json();
        if (!active) return;

        if (!res.ok) {
          setError(json?.error || "Unable to load subscription portal.");
          setLoading(false);
          return;
        }

        setData(json as ManageApiResponse);
        const p = json?.school?.planId;
        if (p === "essential" || p === "plus" || p === "pro") {
          setSelectedPlan(p);
        }
        if (json?.school?.studentCount) {
          setStudentCountInput(String(json.school.studentCount));
        }
      } catch {
        if (!active) return;
        setError("Network error while loading subscription details.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const activeEvaluation = useMemo<SubscriptionEvaluation | null>(() => {
    if (!data) return null;
    if (data.school.isDemoPreview && simulatedStatus) {
      return evaluateSubscriptionLifecycle({
        planId: selectedPlan,
        studentCount: parseStudentCount(studentCountInput) ?? data.school.studentCount ?? 2000,
        periodStart: data.school.periodStart,
        periodEnd: buildPreviewPeriodEnd(simulatedStatus),
      });
    }
    return data.evaluation;
  }, [data, simulatedStatus, selectedPlan, studentCountInput]);

  const renewalQuote = useMemo(
    () => calculatePlanQuote(selectedPlan, studentCountInput),
    [selectedPlan, studentCountInput]
  );

  const handleRenewalRequest = () => {
    if (!renewalQuote.ok) {
      setActionNotice(renewalQuote.error);
      return;
    }
    setActionNotice(
      `Renewal quote prepared for ${renewalQuote.quote.planName} (${renewalQuote.quote.studentCount.toLocaleString("en-IN")} students — ${formatInrAmount(renewalQuote.quote.totalAnnualFee)}/year). Online payment settlement requires a configured Razorpay/PayU gateway or manual invoice approval.`
    );
  };

  const handleExportRequest = () => {
    setActionNotice(
      "Full institutional archive export (CSV/PDF) is preserved across every lifecycle stage. Connect your school's storage export job to generate a signed download bundle."
    );
  };

  const handleSendTestEmails = async () => {
    if (sendingEmails) return;
    setSendingEmails(true);
    setActionNotice(null);
    try {
      const res = await fetch("/api/billing/subscription/send-test-emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: selectedPlan,
          studentCount: parseStudentCount(studentCountInput) ?? 2000,
          schoolName: data?.school.name || "Orbitus Demo Academy",
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setActionNotice(json?.error || "Failed to send test emails.");
      } else {
        setActionNotice(
          `Dispatched ${json.sentCount}/${json.total} test lifecycle emails to ${json.recipient}.`
        );
      }
    } catch {
      setActionNotice("Network error while dispatching test lifecycle emails.");
    } finally {
      setSendingEmails(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF7F0] dark:bg-[#050507] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm text-neutral-600 dark:text-neutral-400">
          <Loader2 className="h-4 w-4 animate-spin text-[#946E1E] dark:text-[#D4AF37]" />
          Loading subscription portal...
        </div>
      </div>
    );
  }

  if (error || !data || !activeEvaluation) {
    return (
      <div className="min-h-screen bg-[#FAF7F0] dark:bg-[#050507] flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-[2rem] border border-black/[0.08] dark:border-white/[0.08] bg-white/85 dark:bg-[#0A0A0E] p-8 text-center">
          <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h1 className="text-lg font-semibold text-neutral-900 dark:text-white">
            Subscription Portal Unavailable
          </h1>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
            {error || "Please sign in as a School Owner, Principal, Administrator, or Accountant."}
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link
              href="/dashboard"
              className="rounded-full border border-black/10 dark:border-white/15 px-4 py-2 text-xs font-medium text-neutral-800 dark:text-neutral-200 transition active:scale-[0.98]"
            >
              Back to Dashboard
            </Link>
            <Link
              href="/auth/login"
              className="rounded-full bg-neutral-900 dark:bg-[#D4AF37] px-4 py-2 text-xs font-medium text-white dark:text-black transition active:scale-[0.98]"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const style = STATUS_STYLES[activeEvaluation.status];
  const permItems = [
    { label: "View Records", allowed: activeEvaluation.permissions.canView, icon: Eye },
    { label: "Export Archives", allowed: activeEvaluation.permissions.canExport, icon: Download },
    { label: "Create & Edit", allowed: activeEvaluation.permissions.canWrite, icon: FileSpreadsheet },
    { label: "OrbAI Work Mode", allowed: activeEvaluation.permissions.canUseAiWorkMode, icon: Sparkles },
    { label: "Staff Sign-In", allowed: activeEvaluation.permissions.canStaffSignIn, icon: Users },
    { label: "Renew Licence", allowed: activeEvaluation.permissions.canRenew, icon: Receipt },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F0] dark:bg-[#050507] text-neutral-900 dark:text-neutral-100">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-black/[0.06] dark:border-white/[0.06] bg-[#FAF7F0]/85 dark:bg-[#050507]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 h-16">
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] dark:border-white/[0.1] bg-white/80 dark:bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-300 transition hover:bg-white dark:hover:bg-white/[0.08] active:scale-[0.98]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Dashboard
            </Link>
            <div className="hidden sm:flex items-center gap-2.5">
              <OrbitusLogo className="h-6 w-6" />
              <span className="text-sm font-semibold tracking-tight">Orbitus</span>
              <span className="text-neutral-300 dark:text-neutral-700">/</span>
              <span className="text-xs font-medium text-[#946E1E] dark:text-[#D4AF37]">
                manage
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {data.school.isDemoPreview && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-800 dark:text-amber-300">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                Preview Data
              </span>
            )}
            <Link
              href="/register"
              className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] dark:border-white/[0.1] px-3 py-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-300 transition hover:bg-black/[0.03] dark:hover:bg-white/[0.05]"
            >
              New School
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        {/* Hero Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#946E1E] dark:text-[#D4AF37]">
              Institutional Billing &amp; Lifecycle
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-900 dark:text-white">
              Manage your{" "}
              <span className="italic font-serif font-light text-[#946E1E] dark:text-[#D4AF37]">
                licence.
              </span>
            </h1>
            <p className="mt-2 max-w-xl text-sm text-neutral-600 dark:text-neutral-400">
              Monitor annual term status, review renewal pricing, and export school records safely.
            </p>
          </div>

          {data.school.isDemoPreview && (
            <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-black/[0.07] dark:border-white/[0.08] bg-white/70 dark:bg-white/[0.03] p-1.5">
              {(["active", "renewal_window", "grace_period", "read_only", "suspended"] as SubscriptionStatus[]).map(
                (st) => {
                  const selected = (simulatedStatus || activeEvaluation.status) === st;
                  const labelMap: Record<SubscriptionStatus, string> = {
                    active: "Active",
                    renewal_window: "Renewal",
                    grace_period: "Grace",
                    read_only: "Read-Only",
                    suspended: "Suspended",
                  };
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setSimulatedStatus(st)}
                      className={`rounded-xl px-2.5 py-1 text-[11px] font-medium transition active:scale-[0.98] ${
                        selected
                          ? "bg-neutral-900 text-white dark:bg-[#D4AF37] dark:text-black"
                          : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                      }`}
                    >
                      {labelMap[st]}
                    </button>
                  );
                }
              )}
            </div>
          )}
        </div>

        {/* Doppelrand Status Card */}
        <section className="rounded-[2.25rem] border border-black/[0.07] dark:border-white/[0.08] bg-black/[0.02] dark:bg-white/[0.02] p-2 backdrop-blur-2xl">
          <div className="rounded-[calc(2.25rem-0.5rem)] border border-black/[0.06] dark:border-white/[0.06] bg-white/90 dark:bg-[#0A0A0E] p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${style.badge}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                    {activeEvaluation.statusLabel}
                  </span>
                  <span className="text-xs text-neutral-500 dark:text-neutral-400">
                    Role: <span className="font-medium capitalize text-neutral-800 dark:text-neutral-200">{data.role || "Management"}</span>
                  </span>
                </div>

                <div>
                  <h2 className="text-xl sm:text-2xl font-semibold text-neutral-900 dark:text-white">
                    {data.school.name}
                  </h2>
                  <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                    {activeEvaluation.summary}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 lg:min-w-[420px]">
                <div className="rounded-2xl border border-black/[0.06] dark:border-white/[0.06] bg-[#FAF7F0] dark:bg-[#111116] p-3.5">
                  <p className="text-[10px] uppercase tracking-wider text-neutral-500">Plan</p>
                  <p className="mt-1 text-sm font-semibold text-neutral-900 dark:text-white">
                    {activeEvaluation.quote?.planName || "Unselected"}
                  </p>
                </div>
                <div className="rounded-2xl border border-black/[0.06] dark:border-white/[0.06] bg-[#FAF7F0] dark:bg-[#111116] p-3.5">
                  <p className="text-[10px] uppercase tracking-wider text-neutral-500">Students</p>
                  <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-neutral-900 dark:text-white">
                    {activeEvaluation.quote?.studentCount.toLocaleString("en-IN") || "—"}
                  </p>
                </div>
                <div className="rounded-2xl border border-black/[0.06] dark:border-white/[0.06] bg-[#FAF7F0] dark:bg-[#111116] p-3.5">
                  <p className="text-[10px] uppercase tracking-wider text-neutral-500">Term Ends</p>
                  <p className="mt-1 font-mono text-xs font-semibold tabular-nums text-neutral-900 dark:text-white">
                    {formatDate(activeEvaluation.periodEnd)}
                  </p>
                </div>
                <div className="rounded-2xl border border-black/[0.06] dark:border-white/[0.06] bg-[#FAF7F0] dark:bg-[#111116] p-3.5">
                  <p className="text-[10px] uppercase tracking-wider text-neutral-500">
                    {activeEvaluation.daysOverdue > 0 ? "Days Overdue" : "Days Left"}
                  </p>
                  <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-neutral-900 dark:text-white">
                    {activeEvaluation.daysOverdue > 0
                      ? activeEvaluation.daysOverdue
                      : activeEvaluation.daysRemaining ?? "—"}
                  </p>
                </div>
              </div>
            </div>

            {/* Retention note banner */}
            <div className={`mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border px-4 py-3 ${style.border} ${style.bg}`}>
              <div className="flex items-start gap-2.5 text-xs text-neutral-700 dark:text-neutral-300">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#946E1E] dark:text-[#D4AF37]" />
                <span>{activeEvaluation.dataRetentionNote}</span>
              </div>
              <button
                type="button"
                onClick={handleSendTestEmails}
                disabled={sendingEmails}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-black/10 dark:border-white/15 bg-white dark:bg-white/[0.05] px-3.5 py-1.5 text-xs font-medium text-neutral-800 dark:text-neutral-200 transition hover:bg-neutral-50 dark:hover:bg-white/[0.08] active:scale-[0.98] disabled:opacity-60"
              >
                {sendingEmails ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Mail className="h-3.5 w-3.5" />
                )}
                {sendingEmails ? "Sending..." : "Send Test Emails"}
              </button>
              <button
                type="button"
                onClick={handleExportRequest}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-black/10 dark:border-white/15 bg-white dark:bg-white/[0.05] px-3.5 py-1.5 text-xs font-medium text-neutral-800 dark:text-neutral-200 transition hover:bg-neutral-50 dark:hover:bg-white/[0.08] active:scale-[0.98]"
              >
                <Download className="h-3.5 w-3.5" />
                Export Archive
              </button>
            </div>
          </div>
        </section>

        {/* Action Feedback Notice */}
        {actionNotice && (
          <div className="flex items-start justify-between gap-3 rounded-2xl border border-[#946E1E]/25 bg-[#946E1E]/[0.06] dark:border-[#D4AF37]/25 dark:bg-[#D4AF37]/[0.06] px-4 py-3 text-xs text-neutral-800 dark:text-neutral-200">
            <div className="flex items-start gap-2.5">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#946E1E] dark:text-[#D4AF37]" />
              <span>{actionNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setActionNotice(null)}
              className="text-xs font-medium text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Access Permissions Grid */}
        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
            Current Access Level
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {permItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-2xl border border-black/[0.06] dark:border-white/[0.07] bg-white/85 dark:bg-[#0A0A0E] p-4"
                >
                  <div className="flex items-center justify-between">
                    <Icon className="h-4 w-4 text-neutral-500 dark:text-neutral-400" />
                    {item.allowed ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                    )}
                  </div>
                  <p className="mt-3 text-xs font-medium text-neutral-900 dark:text-white">
                    {item.label}
                  </p>
                  <p
                    className={`mt-0.5 text-[11px] ${
                      item.allowed
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-rose-700 dark:text-rose-400"
                    }`}
                  >
                    {item.allowed ? "Enabled" : "Paused"}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Two-Column: Renewal Calculator + Lifecycle Policy */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Renewal Calculator */}
          <section className="lg:col-span-5 rounded-[2rem] border border-black/[0.07] dark:border-white/[0.08] bg-white/90 dark:bg-[#0A0A0E] p-6 space-y-5">
            <div>
              <h3 className="text-base font-semibold text-neutral-900 dark:text-white">
                Annual Renewal Calculator
              </h3>
              <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
                Server-verified pricing: annual campus fee plus per-student licence.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {plans.map((plan) => {
                const active = selectedPlan === plan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlan(plan.id)}
                    className={`rounded-2xl border p-3 text-left transition active:scale-[0.98] ${
                      active
                        ? "border-[#946E1E] bg-[#946E1E]/[0.06] dark:border-[#D4AF37] dark:bg-[#D4AF37]/[0.08]"
                        : "border-black/[0.07] dark:border-white/[0.08] bg-[#FAF7F0] dark:bg-[#111116] hover:border-black/20 dark:hover:border-white/20"
                    }`}
                  >
                    <p className="text-xs font-semibold text-neutral-900 dark:text-white">
                      {plan.name}
                    </p>
                    <p className="mt-1 font-mono text-[11px] tabular-nums text-neutral-600 dark:text-neutral-400">
                      {formatInrAmount(plan.annualCampusFee)}
                    </p>
                  </button>
                );
              })}
            </div>

            <div>
              <label
                htmlFor="manage-student-count"
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300"
              >
                Enrolled Student Count
              </label>
              <input
                id="manage-student-count"
                type="number"
                min={1}
                step={1}
                inputMode="numeric"
                value={studentCountInput}
                onChange={(e) => setStudentCountInput(e.target.value)}
                placeholder="e.g. 2000"
                className="mt-1.5 w-full rounded-xl border border-black/[0.1] dark:border-white/[0.12] bg-[#FAF7F0] dark:bg-[#111116] px-3.5 py-2.5 font-mono text-sm tabular-nums text-neutral-900 dark:text-white outline-none focus:border-[#946E1E] dark:focus:border-[#D4AF37]"
              />
            </div>

            {renewalQuote.ok ? (
              <div className="space-y-2.5 rounded-2xl border border-black/[0.06] dark:border-white/[0.06] bg-[#FAF7F0] dark:bg-[#111116] p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-600 dark:text-neutral-400">Selected Plan</span>
                  <span className="font-semibold text-neutral-900 dark:text-white">
                    {renewalQuote.quote.planName}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-600 dark:text-neutral-400">Annual Campus Fee</span>
                  <span className="font-mono font-medium tabular-nums text-neutral-900 dark:text-white">
                    {formatInrAmount(renewalQuote.quote.annualCampusFee)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-600 dark:text-neutral-400">
                    Student Licence ({renewalQuote.quote.studentCount.toLocaleString("en-IN")} ×{" "}
                    {formatInrAmount(renewalQuote.quote.perStudentAnnualFee)})
                  </span>
                  <span className="font-mono font-medium tabular-nums text-neutral-900 dark:text-white">
                    {formatInrAmount(renewalQuote.quote.studentLicenceCharge)}
                  </span>
                </div>
                <div className="border-t border-black/[0.08] dark:border-white/[0.08] pt-2.5 flex items-center justify-between text-sm">
                  <span className="font-semibold text-neutral-900 dark:text-white">
                    Annual Total
                  </span>
                  <span className="font-mono font-bold tabular-nums text-[#946E1E] dark:text-[#D4AF37]">
                    {formatInrAmount(renewalQuote.quote.totalAnnualFee)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-rose-500/25 bg-rose-500/[0.05] px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
                {renewalQuote.error}
              </div>
            )}

            <button
              type="button"
              onClick={handleRenewalRequest}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-neutral-900 dark:bg-[#D4AF37] px-5 py-3 text-xs font-semibold text-white dark:text-black transition hover:opacity-90 active:scale-[0.98]"
            >
              <Receipt className="h-3.5 w-3.5" />
              Request Renewal Invoice
            </button>
          </section>

          {/* Non-Payment Lifecycle Timeline */}
          <section className="lg:col-span-7 rounded-[2rem] border border-black/[0.07] dark:border-white/[0.08] bg-white/90 dark:bg-[#0A0A0E] p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-neutral-900 dark:text-white">
                  What Happens After 1 Year
                </h3>
                <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
                  A staged, data-preserving renewal policy designed for schools.
                </p>
              </div>
              <CalendarClock className="h-5 w-5 text-[#946E1E] dark:text-[#D4AF37]" />
            </div>

            <div className="space-y-2.5">
              {stages.map((stage) => {
                const isCurrent = stage.id === activeEvaluation.status;
                return (
                  <div
                    key={stage.id}
                    className={`rounded-2xl border p-4 transition ${
                      isCurrent
                        ? "border-[#946E1E] bg-[#946E1E]/[0.06] dark:border-[#D4AF37] dark:bg-[#D4AF37]/[0.08]"
                        : "border-black/[0.06] dark:border-white/[0.06] bg-[#FAF7F0] dark:bg-[#111116]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {isCurrent ? (
                          <span className="h-2 w-2 rounded-full bg-[#946E1E] dark:bg-[#D4AF37]" />
                        ) : stage.id === "archive" ? (
                          <Lock className="h-3.5 w-3.5 text-neutral-400" />
                        ) : (
                          <span className="h-2 w-2 rounded-full bg-neutral-300 dark:bg-neutral-700" />
                        )}
                        <span className="text-xs font-semibold text-neutral-900 dark:text-white">
                          {stage.title}
                        </span>
                        {isCurrent && (
                          <span className="rounded-full bg-[#946E1E] dark:bg-[#D4AF37] px-2 py-0.5 text-[10px] font-semibold text-white dark:text-black">
                            Current
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
                        {stage.window}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-neutral-700 dark:text-neutral-300">
                      {stage.access}
                    </p>
                    <p className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                      {stage.reminders}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
