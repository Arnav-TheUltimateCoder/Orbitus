"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, RotateCcw, Receipt } from "lucide-react";

type PaymentMode = "UPI" | "Cash" | "Cheque";

interface SampleStudentFee {
  id: string;
  admissionNo: string;
  name: string;
  classLabel: string;
  annualFee: number;
  paid: number;
  lastReceipt?: string;
  lastMode?: PaymentMode;
}

const INITIAL_ROWS: SampleStudentFee[] = [
  {
    id: "s1",
    admissionNo: "ADM-2026-104",
    name: "Aarav Kulkarni",
    classLabel: "Class 7-B",
    annualFee: 24000,
    paid: 16000,
  },
  {
    id: "s2",
    admissionNo: "ADM-2026-118",
    name: "Meera Deshmukh",
    classLabel: "Class 7-B",
    annualFee: 24000,
    paid: 12000,
  },
  {
    id: "s3",
    admissionNo: "ADM-2026-132",
    name: "Rohan Iyer",
    classLabel: "Class 8-A",
    annualFee: 28000,
    paid: 28000,
    lastReceipt: "RCPT-SAMPLE-0841",
    lastMode: "UPI",
  },
  {
    id: "s4",
    admissionNo: "ADM-2026-149",
    name: "Ananya Patil",
    classLabel: "Class 9-C",
    annualFee: 30000,
    paid: 15000,
  },
];

function fmtInr(n: number): string {
  return `₹${n.toLocaleString("en-IN")}`;
}

export default function SampleFeesDemo() {
  const [rows, setRows] = useState<SampleStudentFee[]>(INITIAL_ROWS);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mode, setMode] = useState<PaymentMode>("UPI");
  const [amountInput, setAmountInput] = useState<string>("");
  const [receiptSeq, setReceiptSeq] = useState<number>(842);
  const [lastNotice, setLastNotice] = useState<string | null>(null);

  const totals = useMemo(() => {
    const billed = rows.reduce((sum, r) => sum + r.annualFee, 0);
    const collected = rows.reduce((sum, r) => sum + r.paid, 0);
    return {
      billed,
      collected,
      dues: billed - collected,
    };
  }, [rows]);

  const openPayment = (student: SampleStudentFee) => {
    const due = student.annualFee - student.paid;
    if (due <= 0) return;
    setActiveId(student.id);
    setAmountInput(String(due));
    setMode("UPI");
    setLastNotice(null);
  };

  const confirmPayment = (student: SampleStudentFee) => {
    const due = student.annualFee - student.paid;
    const amt = Math.floor(Number(amountInput));
    if (!Number.isFinite(amt) || amt <= 0 || amt > due) return;

    const receiptNo = `RCPT-SAMPLE-${String(receiptSeq).padStart(4, "0")}`;
    setReceiptSeq((s) => s + 1);
    setRows((prev) =>
      prev.map((r) =>
        r.id === student.id
          ? { ...r, paid: r.paid + amt, lastReceipt: receiptNo, lastMode: mode }
          : r
      )
    );
    setActiveId(null);
    setAmountInput("");
    setLastNotice(
      `Sample receipt ${receiptNo} issued for ${student.name} (${fmtInr(amt)} via ${mode}).`
    );
  };

  const resetDemo = () => {
    setRows(INITIAL_ROWS);
    setActiveId(null);
    setAmountInput("");
    setLastNotice(null);
  };

  return (
    <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 pb-16 sm:pb-20">
      {/* Straight-on Doppelrand Frame */}
      <div className="rounded-[2rem] border border-black/[0.08] dark:border-white/[0.1] bg-black/[0.02] dark:bg-white/[0.02] p-2">
        <div className="rounded-[calc(2rem-0.5rem)] border border-black/[0.06] dark:border-white/[0.06] bg-white/95 dark:bg-[#0A0A0E] overflow-hidden">
          {/* Top Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-black/[0.06] dark:border-white/[0.08] px-5 sm:px-7 py-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#946E1E]/25 bg-[#946E1E]/[0.06] dark:border-orbitus-gold/30 dark:bg-orbitus-gold/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#946E1E] dark:text-orbitus-gold">
                <span className="h-1.5 w-1.5 rounded-full bg-[#946E1E] dark:bg-orbitus-gold" />
                Sample school
              </span>
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">
                Fee Counter &amp; Dues Register
              </h2>
            </div>

            <button
              type="button"
              onClick={resetDemo}
              className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-full border border-black/[0.08] dark:border-white/[0.1] px-3 py-1.5 text-[11px] font-medium text-zinc-600 dark:text-zinc-300 hover:bg-black/[0.03] dark:hover:bg-white/[0.06] transition active:scale-[0.98]"
            >
              <RotateCcw className="h-3 w-3" />
              Reset sample
            </button>
          </div>

          {/* Live Summary Strip */}
          <div className="grid grid-cols-3 border-b border-black/[0.06] dark:border-white/[0.08] bg-[#FAF7F0]/70 dark:bg-[#0E0E14]">
            <div className="px-4 sm:px-7 py-4 border-r border-black/[0.06] dark:border-white/[0.06]">
              <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                Total Billed
              </p>
              <p className="mt-1 font-mono text-base sm:text-xl font-semibold tabular-nums text-zinc-950 dark:text-white">
                {fmtInr(totals.billed)}
              </p>
            </div>
            <div className="px-4 sm:px-7 py-4 border-r border-black/[0.06] dark:border-white/[0.06]">
              <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                Collected
              </p>
              <p className="mt-1 font-mono text-base sm:text-xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                {fmtInr(totals.collected)}
              </p>
            </div>
            <div className="px-4 sm:px-7 py-4">
              <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                Balance Due
              </p>
              <p className="mt-1 font-mono text-base sm:text-xl font-semibold tabular-nums text-[#946E1E] dark:text-orbitus-gold">
                {fmtInr(totals.dues)}
              </p>
            </div>
          </div>

          {/* Inline Confirmation */}
          {lastNotice && (
            <div className="flex items-center gap-2 border-b border-emerald-500/20 bg-emerald-500/[0.06] px-5 sm:px-7 py-2.5 text-xs text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>{lastNotice}</span>
            </div>
          )}

          {/* Register Rows */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-black/[0.05] dark:border-white/[0.06] text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  <th className="px-5 sm:px-7 py-3">Student</th>
                  <th className="px-4 py-3 hidden sm:table-cell">Class</th>
                  <th className="px-4 py-3 text-right">Paid</th>
                  <th className="px-4 py-3 text-right">Due</th>
                  <th className="px-5 sm:px-7 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                {rows.map((student) => {
                  const due = student.annualFee - student.paid;
                  const isPaid = due <= 0;
                  const isEditing = activeId === student.id;
                  const numericAmt = Math.floor(Number(amountInput));
                  const canConfirm = Number.isFinite(numericAmt) && numericAmt > 0 && numericAmt <= due;

                  return (
                    <tr
                      key={student.id}
                      className="text-sm hover:bg-black/[0.015] dark:hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="px-5 sm:px-7 py-3.5">
                        <div className="font-medium text-zinc-950 dark:text-white">
                          {student.name}
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] text-zinc-500">
                          {student.admissionNo}
                          <span className="sm:hidden"> · {student.classLabel}</span>
                          {student.lastReceipt && (
                            <span className="ml-2 text-emerald-700 dark:text-emerald-400">
                              {student.lastReceipt} ({student.lastMode})
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 hidden sm:table-cell text-xs text-zinc-600 dark:text-zinc-400">
                        {student.classLabel}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-zinc-700 dark:text-zinc-300">
                        {fmtInr(student.paid)}
                      </td>
                      <td
                        className={`px-4 py-3.5 text-right font-mono text-xs font-semibold tabular-nums ${
                          isPaid
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-[#946E1E] dark:text-orbitus-gold"
                        }`}
                      >
                        {fmtInr(due)}
                      </td>
                      <td className="px-5 sm:px-7 py-3.5 text-right">
                        {isPaid ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="h-3 w-3" />
                            Paid
                          </span>
                        ) : isEditing ? (
                          <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                            <select
                              aria-label="Payment method"
                              value={mode}
                              onChange={(e) => setMode(e.target.value as PaymentMode)}
                              className="rounded-lg border border-black/10 dark:border-white/15 bg-white dark:bg-[#111116] px-2 py-1 text-[11px] text-zinc-900 dark:text-white outline-none"
                            >
                              <option value="UPI">UPI</option>
                              <option value="Cash">Cash</option>
                              <option value="Cheque">Cheque</option>
                            </select>
                            <input
                              type="number"
                              min={1}
                              max={due}
                              value={amountInput}
                              onChange={(e) => setAmountInput(e.target.value)}
                              className="w-24 rounded-lg border border-black/10 dark:border-white/15 bg-white dark:bg-[#111116] px-2 py-1 font-mono text-[11px] tabular-nums text-zinc-900 dark:text-white outline-none"
                            />
                            <button
                              type="button"
                              disabled={!canConfirm}
                              onClick={() => confirmPayment(student)}
                              className="rounded-full bg-zinc-950 dark:bg-orbitus-gold px-3 py-1 text-[11px] font-semibold text-white dark:text-black disabled:opacity-40 transition active:scale-[0.98]"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setActiveId(null)}
                              className="px-1.5 py-1 text-[11px] text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openPayment(student)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 dark:bg-orbitus-gold px-3.5 py-1.5 text-[11px] font-semibold text-white dark:text-black hover:opacity-90 transition active:scale-[0.98]"
                          >
                            <Receipt className="h-3 w-3" />
                            Record payment
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Honest Footer */}
          <div className="border-t border-black/[0.05] dark:border-white/[0.06] px-5 sm:px-7 py-3 text-[11px] text-zinc-500">
            Interactive preview using sample records only. No real payments are processed here.
          </div>
        </div>
      </div>
    </section>
  );
}
