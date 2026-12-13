"use client";

import { useEffect, useState, useCallback } from "react";
import { BarChart3, CreditCard, IndianRupee, Loader2, Plus, ReceiptText, RefreshCw, Save, Search } from "lucide-react";

type Tab = "collection" | "reconciliation" | "expenses" | "reports";

interface Collection {
  id: string;
  paymentId?: string;
  invoiceId?: string;
  student: string;
  admissionNo: string;
  amount: number;
  method: "UPI" | "Cash" | "Bank Transfer";
  status: "Collected" | "Pending";
  date: string;
}

interface Expense {
  id: string;
  category: string;
  description: string;
  amount: number;
  date: string;
  status: "Submitted" | "Approved" | "Rejected";
}

export default function AccountingPage() {
  const [tab, setTab] = useState<Tab>("collection");
  const [collections, setCollections] = useState<Collection[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; msg: string } | null>(null);

  const [student, setStudent] = useState("");
  const [admissionNo, setAdmissionNo] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<Collection["method"]>("UPI");

  const loadLedger = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/accounting");
      const data = await res.json();
      if (res.ok) {
        setCollections(data.collections || []);
        setExpenses(data.expenses || []);
      }
    } catch {
      setFeedback({ type: "err", msg: "Could not load accounting ledger." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLedger();
  }, [loadLedger]);

  const addCollection = async (event: React.FormEvent) => {
    event.preventDefault();
    const numericAmount = Number(amount);
    if (!student.trim() || !admissionNo.trim() || numericAmount <= 0) return;

    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/accounting", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "collection",
          student: student.trim(),
          admissionNo: admissionNo.trim(),
          amount: numericAmount,
          method,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to record collection");
      }
      setStudent("");
      setAdmissionNo("");
      setAmount("");
      setFeedback({ type: "ok", msg: "Fee receipt recorded and verified." });
      await loadLedger();
    } catch (err: any) {
      setFeedback({ type: "err", msg: err?.message || "Failed to record collection" });
    } finally {
      setSubmitting(false);
    }
  };

  const updateCollectionStatus = async (item: Collection, nextStatus: Collection["status"]) => {
    if (nextStatus !== "Collected") return;
    try {
      const res = await fetch("/api/accounting", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentId: item.paymentId,
          invoiceId: item.invoiceId,
        }),
      });
      if (res.ok) {
        await loadLedger();
      }
    } catch {}
  };

  const addExpense = async (event: React.FormEvent) => {
    event.preventDefault();
    const formElement = event.currentTarget as HTMLFormElement;
    const form = new FormData(formElement);
    const category = String(form.get("category") || "").trim();
    const description = String(form.get("description") || "").trim();
    const numericAmount = Number(form.get("expenseAmount"));
    if (!category || !description || numericAmount <= 0) return;

    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/accounting", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "expense",
          category,
          description,
          amount: numericAmount,
          date: new Date().toISOString().slice(0, 10),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit expense");
      formElement.reset();
      setFeedback({ type: "ok", msg: "Expense submitted for approval." });
      await loadLedger();
    } catch (err: any) {
      setFeedback({ type: "err", msg: err?.message || "Failed to submit expense" });
    } finally {
      setSubmitting(false);
    }
  };

  const approveExpense = async (id: string) => {
    try {
      const res = await fetch("/api/accounting", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "expense", id, status: "Approved" }),
      });
      if (res.ok) await loadLedger();
    } catch {}
  };

  const collected = collections
    .filter((item) => item.status === "Collected")
    .reduce((sum, item) => sum + item.amount, 0);
  const pending = collections
    .filter((item) => item.status === "Pending")
    .reduce((sum, item) => sum + item.amount, 0);
  const approvedExpenses = expenses
    .filter((item) => item.status === "Approved")
    .reduce((sum, item) => sum + item.amount, 0);

  const tabs: { id: Tab; label: string; icon: typeof CreditCard }[] = [
    { id: "collection", label: "Collections", icon: ReceiptText },
    { id: "reconciliation", label: "Reconciliation", icon: RefreshCw },
    { id: "expenses", label: "Expenses", icon: IndianRupee },
    { id: "reports", label: "Reports", icon: BarChart3 },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-32 text-white">
      <div className="border-b border-white/[0.08] pb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-orbitus-gold">Accounts Office</p>
          <h1 className="mt-2 text-3xl font-light sm:text-4xl">
            Accounting <span className="font-serif italic text-orbitus-gold">Control Desk</span>
          </h1>
        </div>
        <button
          onClick={loadLedger}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-semibold text-zinc-300 hover:text-white"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-medium ${
            feedback.type === "ok"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              : "border-red-500/30 bg-red-500/10 text-red-300"
          }`}
        >
          {feedback.msg}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Collected", `₹${collected.toLocaleString("en-IN")}`, "text-emerald-400"],
          ["Pending", `₹${pending.toLocaleString("en-IN")}`, "text-amber-400"],
          ["Approved Expenses", `₹${approvedExpenses.toLocaleString("en-IN")}`, "text-red-300"],
          ["Receipts", String(collections.length), "text-orbitus-gold"],
        ].map(([label, value, color]) => (
          <div key={label} className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">{label}</p>
            <p className={`mt-2 text-xl font-semibold ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-2 overflow-x-auto border-b border-white/[0.08] pb-3">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold ${
              tab === id
                ? "border border-orbitus-gold/30 bg-orbitus-gold/10 text-orbitus-gold"
                : "border border-white/10 text-zinc-400"
            }`}
          >
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-orbitus-gold" />
        </div>
      ) : (
        <>
          {tab === "collection" && (
            <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
              <form onSubmit={addCollection} className="space-y-3 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
                <h2 className="font-bold">Record Fee Collection</h2>
                <input
                  value={student}
                  onChange={(event) => setStudent(event.target.value)}
                  placeholder="Student full name"
                  required
                  className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm outline-none"
                />
                <input
                  value={admissionNo}
                  onChange={(event) => setAdmissionNo(event.target.value)}
                  placeholder="Admission number (e.g. ADM-2026-101)"
                  required
                  className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm outline-none"
                />
                <input
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  type="number"
                  min="1"
                  required
                  placeholder="Amount (INR)"
                  className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm outline-none"
                />
                <select
                  value={method}
                  onChange={(event) => setMethod(event.target.value as Collection["method"])}
                  className="w-full rounded-xl border border-white/10 bg-[#111116] px-4 py-3 text-sm"
                >
                  <option>UPI</option>
                  <option>Cash</option>
                  <option>Bank Transfer</option>
                </select>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orbitus-gold px-4 py-3 text-sm font-bold text-black disabled:opacity-50"
                >
                  <Save className="h-4 w-4" /> Generate Receipt
                </button>
              </form>
              <div className="space-y-3">
                {collections.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-xs text-zinc-500">
                    No fee collections recorded yet. Submit a collection to create the first receipt.
                  </div>
                ) : (
                  collections.map((item) => (
                    <div key={`${item.id}-${item.paymentId || item.invoiceId || ""}`} className="flex items-center justify-between rounded-2xl border border-white/[0.08] p-4">
                      <div>
                        <p className="font-bold">{item.student}</p>
                        <p className="mt-1 text-xs text-zinc-500">
                          {item.id} · {item.admissionNo} · {item.method}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">₹{item.amount.toLocaleString("en-IN")}</p>
                        <p className={`mt-1 text-xs ${item.status === "Collected" ? "text-emerald-400" : "text-amber-400"}`}>
                          {item.status}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === "reconciliation" && (
            <div className="space-y-3">
              {collections.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-xs text-zinc-500">
                  No settlements awaiting reconciliation.
                </div>
              ) : (
                collections.map((item) => (
                  <div key={`${item.id}-${item.paymentId || item.invoiceId || ""}`} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] p-4">
                    <div>
                      <p className="font-bold">{item.id}</p>
                      <p className="text-xs text-zinc-500">
                        {item.student} · {item.method} · {item.date}
                      </p>
                    </div>
                    <p className="font-semibold">₹{item.amount.toLocaleString("en-IN")}</p>
                    <select
                      value={item.status}
                      onChange={(event) => updateCollectionStatus(item, event.target.value as Collection["status"])}
                      className="rounded-xl border border-white/10 bg-[#111116] px-3 py-2 text-xs"
                    >
                      <option>Collected</option>
                      <option>Pending</option>
                    </select>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "expenses" && (
            <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
              <form onSubmit={addExpense} className="space-y-3 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
                <h2 className="font-bold">Submit Expense</h2>
                <input name="category" required placeholder="Category (e.g. Operations)" className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm" />
                <input name="description" required placeholder="Description" className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm" />
                <input name="expenseAmount" type="number" min="1" required placeholder="Amount (INR)" className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm" />
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orbitus-gold px-4 py-3 text-sm font-bold text-black disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" /> Submit Expense
                </button>
              </form>
              <div className="space-y-3">
                {expenses.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-xs text-zinc-500">
                    No expenses recorded yet.
                  </div>
                ) : (
                  expenses.map((item) => (
                    <div key={item.id} className="flex items-center justify-between rounded-2xl border border-white/[0.08] p-4">
                      <div>
                        <p className="font-bold">{item.description}</p>
                        <p className="mt-1 text-xs text-zinc-500">
                          {item.category} · {item.date}
                        </p>
                      </div>
                      <div className="text-right">
                        <p>₹{item.amount.toLocaleString("en-IN")}</p>
                        {item.status === "Submitted" ? (
                          <button
                            onClick={() => approveExpense(item.id)}
                            className="mt-1 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/25"
                          >
                            Approve
                          </button>
                        ) : (
                          <span className="mt-1 inline-block text-xs text-emerald-400">{item.status}</span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === "reports" && (
            <div className="grid gap-4 md:grid-cols-3">
              {[
                ["Daily collections", collected, "Collections received"],
                ["Outstanding", pending, "Pending reconciliation"],
                ["Net expenses", approvedExpenses, "Approved this period"],
              ].map(([label, value, detail]) => (
                <div key={String(label)} className="rounded-2xl border border-white/[0.08] p-5">
                  <Search className="h-5 w-5 text-orbitus-gold" />
                  <p className="mt-5 text-sm text-zinc-400">{label}</p>
                  <p className="mt-2 text-2xl font-semibold">₹{Number(value).toLocaleString("en-IN")}</p>
                  <p className="mt-2 text-xs text-zinc-500">{detail}</p>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
