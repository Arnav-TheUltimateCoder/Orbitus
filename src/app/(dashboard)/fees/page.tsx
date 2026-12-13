"use client";

import { useState, useEffect, useCallback } from "react";
import {
  CreditCard, CheckCircle2, Clock, Download,
  QrCode, Copy, Check, ArrowRight, ShieldCheck,
  RotateCcw, Printer, Building2
} from "lucide-react";
import { useCampusStore } from "@/context/CampusContext";
import { isDevMode } from "@/lib/auth";
import { motion, AnimatePresence } from "framer-motion";
import Magnet from "@/components/react-bits/Magnet";

interface InvoiceRow {
  id: string;
  invoice_no: string;
  student_id: string;
  total_amount: number;
  status: string;
  due_date: string | null;
  students?: { full_name?: string; admission_no?: string } | null;
  invoice_items?: { id: string; title: string; category?: string; amount: number }[];
}

export default function FeesPage() {
  const { role, feeState, simulateBankWebhook, resetFeeStatus, currentSchool, schoolId } = useCampusStore();
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [showQrModal, setShowQrModal] = useState(false);
  const [copiedVpa, setCopiedVpa] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  const loadInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/payments");
      if (res.ok) {
        const json = await res.json();
        const rows: InvoiceRow[] = json.invoices || [];
        setInvoices(rows);
        if (rows.length > 0 && !selectedInvoiceId) {
          const pending = rows.find((r) => r.status !== "paid") || rows[0];
          setSelectedInvoiceId(pending.id);
        }
      }
    } catch {
      // Fallback handled below only when dev mode is active
    } finally {
      setLoading(false);
    }
  }, [selectedInvoiceId]);

  useEffect(() => {
    loadInvoices();
  }, [loadInvoices, schoolId]);

  const activeInvoice = invoices.find((i) => i.id === selectedInvoiceId) || invoices[0] || null;
  const devFallback = isDevMode() && invoices.length === 0;

  const isPaid = activeInvoice ? activeInvoice.status === "paid" : devFallback && feeState.status === "settled";
  const upiId = `orbitus.${currentSchool.name.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 12) || "school"}@axisbank`;
  const invoiceNo = activeInvoice?.invoice_no || (devFallback ? "INV-2026-TERM2-DEMO" : "NO-INVOICES");
  const amount = Number(activeInvoice?.total_amount ?? (devFallback ? 42500 : 0));
  const studentName = activeInvoice?.students?.full_name || (devFallback ? "Demo Student" : "Enrolled Student");
  const admissionNo = activeInvoice?.students?.admission_no || (devFallback ? "DEMO-001" : "N/A");

  const feeItems =
    activeInvoice?.invoice_items && activeInvoice.invoice_items.length > 0
      ? activeInvoice.invoice_items.map((item) => ({ title: item.title, amount: Number(item.amount || 0) }))
      : amount > 0
      ? [{ title: "Term Tuition & Academic Fees", amount }, { title: "NPCI UPI Processing Surcharge (0%)", amount: 0 }]
      : [];

  const totalInvoiced = invoices.reduce((sum, inv) => sum + Number(inv.total_amount || 0), 0);
  const settledTotal = invoices.filter((inv) => inv.status === "paid").reduce((sum, inv) => sum + Number(inv.total_amount || 0), 0);
  const pendingTotal = Math.max(0, totalInvoiced - settledTotal);
  const collectionPct = totalInvoiced > 0 ? Math.round((settledTotal / totalInvoiced) * 1000) / 10 : 0;

  const copyVpa = () => {
    navigator.clipboard.writeText(upiId);
    setCopiedVpa(true);
    setTimeout(() => setCopiedVpa(false), 2000);
  };

  const handleMarkPaid = async () => {
    if (!activeInvoice) {
      if (devFallback) {
        setIsProcessing(true);
        setTimeout(() => {
          simulateBankWebhook();
          setIsProcessing(false);
          setShowQrModal(false);
        }, 800);
      }
      return;
    }

    setIsProcessing(true);
    try {
      const res = await fetch("/api/accounting", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoiceId: activeInvoice.id, status: "paid" }),
      });
      if (res.ok) {
        await loadInvoices();
        setShowQrModal(false);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-10 pb-32 pt-2 text-white">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-6"
      >
        <div>
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-orbitus-gold" />
            <span className="text-[11px] font-bold tracking-[0.25em] uppercase text-orbitus-gold">
              Zero-Fee UPI Gateway
            </span>
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl font-light tracking-tight text-white">
            Tuition Fee <span className="font-serif italic font-light text-orbitus-gold">Management</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400 font-light">
            Direct bank reconciliation and verified institutional fee receipts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {invoices.length > 1 && (
            <select
              value={activeInvoice?.id || ""}
              onChange={(e) => setSelectedInvoiceId(e.target.value)}
              className="rounded-xl border border-white/15 bg-[#0A0A0E] px-3 py-2 text-xs text-white"
            >
              {invoices.map((inv) => (
                <option key={inv.id} value={inv.id}>
                  {inv.invoice_no} — {inv.students?.full_name || "Student"} (₹{Number(inv.total_amount).toLocaleString("en-IN")})
                </option>
              ))}
            </select>
          )}
          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-2 text-xs font-semibold text-zinc-300 shadow-sm backdrop-blur-xl">
            <Building2 className="h-4 w-4 text-orbitus-gold" />
            <span>{currentSchool?.name || "Orbitus School"}</span>
          </div>
        </div>
      </motion.div>

      {loading ? (
        <div className="rounded-3xl border border-white/[0.08] bg-[#0A0A0E] p-12 text-center text-sm text-zinc-400">
          Loading fee invoices...
        </div>
      ) : !activeInvoice && !devFallback ? (
        <div className="rounded-3xl border border-white/[0.08] bg-[#0A0A0E] p-12 text-center space-y-2">
          <CheckCircle2 className="h-10 w-10 text-emerald-400 mx-auto mb-2" />
          <h2 className="text-lg font-semibold text-white">No Invoices Found</h2>
          <p className="text-xs text-zinc-400">All student fee accounts for {currentSchool.name} are up to date, or invoices have not been generated yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: Primary Fee Card */}
          <div className="lg:col-span-7 rounded-[2.5rem] border border-white/[0.08] bg-white/[0.02] p-2 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
            <div className="h-full rounded-[calc(2.5rem-0.5rem)] border border-white/[0.06] bg-[#0A0A0E] p-8 sm:p-10 flex flex-col justify-between shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
              <div>
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-6 mb-8">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 font-mono">Invoice Reference</span>
                    <p className="text-sm font-semibold text-white mt-0.5">{invoiceNo}</p>
                  </div>

                  {isPaid ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Settled &amp; Reconciled
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.2)]">
                      <Clock className="h-3.5 w-3.5 text-amber-400" /> Payment Due
                    </span>
                  )}
                </div>

                <div className="my-6">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Total Invoice Amount</span>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-6xl font-mono font-medium tracking-tight text-white">₹{amount.toLocaleString("en-IN")}</span>
                    <span className="text-sm font-semibold text-orbitus-gold">INR</span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-2">
                    Student: <span className="text-white font-medium">{studentName}</span> ({admissionNo})
                    {activeInvoice?.due_date ? ` • Due ${activeInvoice.due_date}` : ""}
                  </p>
                </div>

                {isPaid ? (
                  <div className="mt-8 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-400">Settlement Reference:</span>
                      <span className="font-mono font-bold text-emerald-400">{feeState.utrNumber || activeInvoice?.invoice_no}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-400">Processing Fee:</span>
                      <span className="text-emerald-400 font-bold">₹0.00 (Zero Surcharge)</span>
                    </div>
                  </div>
                ) : (
                  <div className="mt-8 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 text-xs text-zinc-400 flex items-center gap-3">
                    <ShieldCheck className="h-5 w-5 text-orbitus-gold shrink-0" />
                    <span>Payments route directly to the school bank account via NPCI UPI with zero gateway fee.</span>
                  </div>
                )}
              </div>

              <div className="mt-10 pt-6 border-t border-white/[0.06] flex flex-wrap items-center gap-4">
                {isPaid ? (
                  <>
                    <button
                      onClick={() => setShowReceiptModal(true)}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-orbitus-gold/40 bg-orbitus-gold px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-black shadow-[0_0_25px_rgba(212,175,55,0.25)] transition-all hover:scale-105 active:scale-95"
                    >
                      <Download className="h-4 w-4" /> View &amp; Print Receipt
                    </button>
                    {devFallback && (
                      <button
                        onClick={resetFeeStatus}
                        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 py-3.5 text-xs font-medium text-zinc-400 hover:text-white hover:bg-white/10 transition-all"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Reset
                      </button>
                    )}
                  </>
                ) : (
                  <Magnet magnetStrength={0.2}>
                    <button
                      onClick={() => setShowQrModal(true)}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-3 rounded-full border border-orbitus-gold/40 bg-orbitus-gold px-8 py-4 text-xs font-bold uppercase tracking-wider text-black shadow-[0_0_30px_rgba(212,175,55,0.3)] transition-all hover:scale-105 active:scale-95"
                    >
                      <CreditCard className="h-4 w-4 text-black" />
                      <span>Pay ₹{amount.toLocaleString("en-IN")} via UPI QR</span>
                      <ArrowRight className="h-3.5 w-3.5 text-black" />
                    </button>
                  </Magnet>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Fee Breakdown */}
          <div className="lg:col-span-5 rounded-[2.5rem] border border-white/[0.08] bg-white/[0.02] p-2 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
            <div className="h-full rounded-[calc(2.5rem-0.5rem)] border border-white/[0.06] bg-[#0A0A0E] p-8 flex flex-col justify-between shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
              <div>
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-4 mb-6">
                  <h3 className="text-sm font-semibold tracking-wider uppercase text-white">Itemized Breakdown</h3>
                  <span className="text-[10px] tracking-widest uppercase text-orbitus-gold font-bold font-mono">
                    Official Ledger
                  </span>
                </div>

                <div className="space-y-4">
                  {feeItems.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs py-1.5 border-b border-white/[0.03]">
                      <span className="text-zinc-400 font-light max-w-[70%]">{item.title}</span>
                      <span className="font-mono font-medium text-white">
                        {item.amount === 0 ? "₹0.00 (Free)" : `₹${item.amount.toLocaleString("en-IN")}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/[0.06]">
                <div className="flex items-center justify-between text-sm mb-4">
                  <span className="font-bold uppercase tracking-wider text-white">Net Payable</span>
                  <span className="font-mono text-xl font-bold text-orbitus-gold">₹{amount.toLocaleString("en-IN")}</span>
                </div>

                <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-[11px] text-zinc-400 leading-relaxed">
                  Fees paid through Orbitus are recorded against the official institutional ledger for {currentSchool.name}.
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Section: Collection Ledger */}
          <div className="lg:col-span-12 rounded-[2.5rem] border border-white/[0.08] bg-white/[0.02] p-2 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
            <div className="rounded-[calc(2.5rem-0.5rem)] border border-white/[0.06] bg-[#0A0A0E] p-8 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-6 mb-6">
                <div>
                  <h3 className="text-base font-semibold text-white">Institutional Collection Summary</h3>
                  <p className="text-xs text-zinc-400">Live fee reconciliation for accessible invoices</p>
                </div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-orbitus-gold bg-orbitus-gold/10 border border-orbitus-gold/30 px-3 py-1 rounded-full">
                  Live Ledger
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 text-center sm:text-left">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Total Invoiced</span>
                  <div className="mt-1 text-2xl font-mono font-bold text-white">₹{totalInvoiced.toLocaleString("en-IN")}</div>
                  <span className="text-[10px] text-zinc-500">{invoices.length} invoice(s)</span>
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Settled to Date</span>
                  <div className="mt-1 text-2xl font-mono font-bold text-emerald-400">₹{settledTotal.toLocaleString("en-IN")}</div>
                  <span className="text-[10px] text-emerald-500 font-medium">{collectionPct}% Collection Rate</span>
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Pending Dues</span>
                  <div className="mt-1 text-2xl font-mono font-bold text-amber-400">₹{pendingTotal.toLocaleString("en-IN")}</div>
                  <span className="text-[10px] text-zinc-500">Outstanding balance</span>
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Gateway Surcharge</span>
                  <div className="mt-1 text-2xl font-mono font-bold text-orbitus-gold">₹0</div>
                  <span className="text-[10px] text-zinc-500">Direct UPI Settlement</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* UPI QR Checkout Modal */}
      <AnimatePresence>
        {showQrModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowQrModal(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md rounded-[2.5rem] border border-white/[0.08] bg-[#07070A] p-2 shadow-2xl z-10"
            >
              <div className="rounded-[calc(2.5rem-0.5rem)] border border-white/[0.06] bg-[#0A0A0E] p-6 sm:p-8 text-center space-y-6">
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
                  <div className="flex items-center gap-2">
                    <QrCode className="h-4 w-4 text-orbitus-gold" />
                    <span className="text-xs font-bold uppercase tracking-wider text-white">Scan UPI QR to Pay</span>
                  </div>
                  <button
                    onClick={() => setShowQrModal(false)}
                    className="h-7 w-7 rounded-full border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div>
                  <div className="text-4xl font-mono font-bold text-white">₹{amount.toLocaleString("en-IN")}</div>
                  <p className="text-xs text-zinc-400 mt-1">Invoice: {invoiceNo}</p>
                </div>

                <div className="mx-auto flex h-60 w-60 items-center justify-center rounded-2xl border border-orbitus-gold/30 bg-white p-4 shadow-[0_0_35px_rgba(212,175,55,0.15)]">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(`upi://pay?pa=${upiId}&pn=${currentSchool.name}&am=${amount}&cu=INR&tn=${invoiceNo}`)}`}
                    alt="UPI Payment QR"
                    className="h-full w-full object-contain"
                  />
                </div>

                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs">
                  <div className="text-left">
                    <span className="text-[10px] uppercase text-zinc-400 block font-mono">School UPI ID</span>
                    <span className="font-mono font-semibold text-white">{upiId}</span>
                  </div>
                  <button
                    onClick={copyVpa}
                    className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[11px] text-orbitus-gold hover:bg-white/10 transition-colors"
                  >
                    {copiedVpa ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedVpa ? "Copied" : "Copy"}</span>
                  </button>
                </div>

                {(role === "admin" || role === "accountant" || devFallback) && (
                  <div className="pt-2">
                    <button
                      onClick={handleMarkPaid}
                      disabled={isProcessing}
                      className="w-full rounded-full border border-orbitus-gold/40 bg-orbitus-gold py-3 text-xs font-bold uppercase tracking-wider text-black shadow-[0_0_25px_rgba(212,175,55,0.25)] hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
                    >
                      {isProcessing ? "Recording Settlement..." : "Mark Invoice Paid"}
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Official Printable Receipt Modal */}
      <AnimatePresence>
        {showReceiptModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowReceiptModal(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-2xl rounded-[2.5rem] border border-white/[0.08] bg-[#07070A] p-2 shadow-2xl z-10"
            >
              <div id="printable-receipt" className="rounded-[calc(2.5rem-0.5rem)] border border-white/[0.06] bg-[#0A0A0E] p-8 sm:p-10 space-y-6 text-white">
                <div className="flex items-start justify-between border-b border-white/[0.08] pb-6">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight text-white">{currentSchool?.name || "Orbitus School"}</h2>
                    <p className="text-xs text-zinc-400 mt-0.5">{currentSchool?.tagline || "Official Fee Receipt"}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
                      Paid
                    </span>
                    <p className="text-xs text-zinc-400 font-mono mt-2">Receipt: {invoiceNo}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs py-2 border-b border-white/[0.04]">
                  <div>
                    <span className="text-zinc-500 uppercase text-[10px] block">Student Name</span>
                    <span className="font-semibold text-white">{studentName}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 uppercase text-[10px] block">Admission No</span>
                    <span className="font-mono text-white">{admissionNo}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 uppercase text-[10px] block">Academic Session</span>
                    <span className="text-white">2026-27</span>
                  </div>
                </div>

                <div className="space-y-3">
                  {feeItems.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-xs py-1 border-b border-white/[0.03]">
                      <span className="text-zinc-300">{item.title}</span>
                      <span className="font-mono text-white">
                        {item.amount === 0 ? "₹0.00" : `₹${item.amount.toLocaleString("en-IN")}`}
                      </span>
                    </div>
                  ))}

                  <div className="flex justify-between text-sm pt-3 border-t border-white/[0.08] font-bold">
                    <span>Total Amount Received</span>
                    <span className="font-mono text-orbitus-gold">₹{amount.toLocaleString("en-IN")}</span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/[0.06] print:hidden">
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 rounded-full border border-orbitus-gold/40 bg-orbitus-gold px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-black shadow-sm hover:scale-105 active:scale-95 transition-all"
                  >
                    <Printer className="h-3.5 w-3.5" /> Print Receipt
                  </button>
                  <button
                    onClick={() => setShowReceiptModal(false)}
                    className="rounded-full border border-white/10 bg-white/[0.03] px-5 py-2.5 text-xs text-zinc-400 hover:text-white transition-all"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
