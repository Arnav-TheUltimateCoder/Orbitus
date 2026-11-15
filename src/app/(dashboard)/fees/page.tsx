"use client";

import { useState } from "react";
import { 
  CreditCard, CheckCircle2, Clock, Download, 
  Sparkles, QrCode, Copy, Check, ArrowRight, ShieldCheck, 
  RotateCcw, Printer, FileText, Building2
} from "lucide-react";
import { useCampusStore } from "@/context/CampusContext";
import { motion, AnimatePresence } from "framer-motion";
import Magnet from "@/components/react-bits/Magnet";

export default function FeesPage() {
  const { role, feeState, simulateBankWebhook, resetFeeStatus, currentSchool } = useCampusStore();
  const [showQrModal, setShowQrModal] = useState(false);
  const [copiedVpa, setCopiedVpa] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  const isPaid = feeState.status === "settled";
  const upiId = "orbitus.fees@axisbank";
  const invoiceNo = "INV-2026-TERM2-8419";
  const amount = 42500;

  const copyVpa = () => {
    navigator.clipboard.writeText(upiId);
    setCopiedVpa(true);
    setTimeout(() => setCopiedVpa(false), 2000);
  };

  const handleSimulatePayment = () => {
    setIsProcessing(true);
    setTimeout(() => {
      simulateBankWebhook();
      setIsProcessing(false);
      setShowQrModal(false);
    }, 1200);
  };

  const handlePrint = () => {
    window.print();
  };

  const feeItems = [
    { title: "Composite Tuition & Academic Faculty", amount: 28000 },
    { title: "Computer & Science Laboratory Amenities", amount: 6500 },
    { title: "Digital Library & Educational Repositories", amount: 3000 },
    { title: "Co-curricular & Athletic Facilities", amount: 5000 },
    { title: "NPCI UPI Processing Surcharge (0%)", amount: 0 },
  ];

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
            Instant settlement, direct bank reconciliation, and verified CBSE receipts.
          </p>
        </div>

        {/* Institution Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-2 text-xs font-semibold text-zinc-300 shadow-sm backdrop-blur-xl">
            <Building2 className="h-4 w-4 text-orbitus-gold" />
            <span>{currentSchool?.name || "MAD School"}</span>
          </div>
        </div>
      </motion.div>

      {/* Main Grid: Status Card + Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Primary Fee Card (7 Columns) */}
        <div className="lg:col-span-7 rounded-[2.5rem] border border-white/[0.08] bg-white/[0.02] p-2 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
          <div className="h-full rounded-[calc(2.5rem-0.5rem)] border border-white/[0.06] bg-[#0A0A0E] p-8 sm:p-10 flex flex-col justify-between shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
            
            <div>
              {/* Card Header */}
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

              {/* Amount Display */}
              <div className="my-6">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Total Invoice Amount</span>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-6xl font-mono font-medium tracking-tight text-white">₹{amount.toLocaleString('en-IN')}</span>
                  <span className="text-sm font-semibold text-orbitus-gold">INR</span>
                </div>
                <p className="text-xs text-zinc-400 mt-2">
                  Term 2 (Academic Year 2026-27) • Student: <span className="text-white font-medium">Aarav Sharma</span> (Grade 10-A)
                </p>
              </div>

              {/* Paid Status Details or Action */}
              {isPaid ? (
                <div className="mt-8 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-400">NPCI UTR Number:</span>
                    <span className="font-mono font-bold text-emerald-400">{feeState.utrNumber || "NPCI-9824-382910"}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-400">Settled At:</span>
                    <span className="text-white font-medium">{feeState.verifiedAt || "Today, 10:42 AM"}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-400">Processing Fee:</span>
                    <span className="text-emerald-400 font-bold">₹0.00 (Zero Surcharge)</span>
                  </div>
                </div>
              ) : (
                <div className="mt-8 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 text-xs text-zinc-400 flex items-center gap-3">
                  <ShieldCheck className="h-5 w-5 text-orbitus-gold shrink-0" />
                  <span>Payments route directly to school account via NPCI UPI with zero merchant discount rates.</span>
                </div>
              )}
            </div>

            {/* Bottom Actions */}
            <div className="mt-10 pt-6 border-t border-white/[0.06] flex flex-wrap items-center gap-4">
              {isPaid ? (
                <>
                  <button
                    onClick={() => setShowReceiptModal(true)}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-orbitus-gold/40 bg-orbitus-gold px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-black shadow-[0_0_25px_rgba(212,175,55,0.25)] transition-all hover:scale-105 active:scale-95"
                  >
                    <Download className="h-4 w-4" /> View &amp; Print CBSE Receipt
                  </button>

                  <button
                    onClick={resetFeeStatus}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 py-3.5 text-xs font-medium text-zinc-400 hover:text-white hover:bg-white/10 transition-all"
                    title="Reset demo state"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Reset (Demo)
                  </button>
                </>
              ) : (
                <Magnet magnetStrength={0.2}>
                  <button
                    onClick={() => setShowQrModal(true)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-3 rounded-full border border-orbitus-gold/40 bg-orbitus-gold px-8 py-4 text-xs font-bold uppercase tracking-wider text-black shadow-[0_0_30px_rgba(212,175,55,0.3)] transition-all hover:scale-105 active:scale-95"
                  >
                    <CreditCard className="h-4 w-4 text-black" />
                    <span>Pay ₹{amount.toLocaleString('en-IN')} via UPI QR</span>
                    <ArrowRight className="h-3.5 w-3.5 text-black" />
                  </button>
                </Magnet>
              )}
            </div>

          </div>
        </div>

        {/* Right Column: Fee Breakdown (5 Columns) */}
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
                      {item.amount === 0 ? "₹0.00 (Free)" : `₹${item.amount.toLocaleString('en-IN')}`}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/[0.06]">
              <div className="flex items-center justify-between text-sm mb-4">
                <span className="font-bold uppercase tracking-wider text-white">Net Payable</span>
                <span className="font-mono text-xl font-bold text-orbitus-gold">₹{amount.toLocaleString('en-IN')}</span>
              </div>

              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-[11px] text-zinc-400 leading-relaxed">
                Fees paid through Orbitus are directly disbursed into the verified institutional account with end-to-end receipt generation.
              </div>
            </div>

          </div>
        </div>

        {/* Bottom Section: School Collection Statistics (Full 12 Columns) */}
        <div className="lg:col-span-12 rounded-[2.5rem] border border-white/[0.08] bg-white/[0.02] p-2 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
          <div className="rounded-[calc(2.5rem-0.5rem)] border border-white/[0.06] bg-[#0A0A0E] p-8 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-6 mb-6">
              <div>
                <h3 className="text-base font-semibold text-white">Institutional Collection Ledger</h3>
                <p className="text-xs text-zinc-400">Live term fee reconciliation across all enrolled batches</p>
              </div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-orbitus-gold bg-orbitus-gold/10 border border-orbitus-gold/30 px-3 py-1 rounded-full">
                Real-Time Audited
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 text-center sm:text-left">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Total Invoiced</span>
                <div className="mt-1 text-2xl font-mono font-bold text-white">₹3.82 Cr</div>
                <span className="text-[10px] text-zinc-500">1,240 Enrolled Students</span>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Settled to Date</span>
                <div className="mt-1 text-2xl font-mono font-bold text-emerald-400">₹3.45 Cr</div>
                <span className="text-[10px] text-emerald-500 font-medium">90.3% Collection Rate</span>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Pending Dues</span>
                <div className="mt-1 text-2xl font-mono font-bold text-amber-400">₹37.5 Lakhs</div>
                <span className="text-[10px] text-zinc-500">Grace period active</span>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Gateway Fees Saved</span>
                <div className="mt-1 text-2xl font-mono font-bold text-orbitus-gold">₹69,000+</div>
                <span className="text-[10px] text-zinc-500">0% UPI Intermediary Advantage</span>
              </div>
            </div>
          </div>
        </div>
      </div>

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

                {/* Amount */}
                <div>
                  <div className="text-4xl font-mono font-bold text-white">₹{amount.toLocaleString('en-IN')}</div>
                  <p className="text-xs text-zinc-400 mt-1">Invoice: {invoiceNo}</p>
                </div>

                {/* QR Code Container */}
                <div className="mx-auto flex h-60 w-60 items-center justify-center rounded-2xl border border-orbitus-gold/30 bg-white p-4 shadow-[0_0_35px_rgba(212,175,55,0.15)]">
                  {/* Real Dynamic QR from QR service */}
                  <img 
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(`upi://pay?pa=${upiId}&pn=Orbitus%20Academy&am=${amount}&cu=INR&tn=${invoiceNo}`)}`}
                    alt="UPI Payment QR"
                    className="h-full w-full object-contain"
                  />
                </div>

                {/* Copyable VPA */}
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

                {/* Webhook Simulator Action */}
                <div className="pt-2">
                  <button
                    onClick={handleSimulatePayment}
                    disabled={isProcessing}
                    className="w-full rounded-full border border-orbitus-gold/40 bg-orbitus-gold py-3 text-xs font-bold uppercase tracking-wider text-black shadow-[0_0_25px_rgba(212,175,55,0.25)] hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
                  >
                    {isProcessing ? "Processing NPCI Settlement..." : "Simulate Instant Bank Settlement"}
                  </button>
                  <p className="text-[10px] text-zinc-500 mt-2">
                    Simulates immediate UPI bank credit webhook with real NPCI UTR generation.
                  </p>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CBSE Official Printable Receipt Modal */}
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
                
                {/* School Header */}
                <div className="flex items-start justify-between border-b border-white/[0.08] pb-6">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight text-white">{currentSchool?.name || "MAD School"}</h2>
                    <p className="text-xs text-zinc-400 mt-0.5">CBSE Affiliation No: 1930482 • Institutional Code: MAD-BLR-01</p>
                    <p className="text-xs text-zinc-400">Sector 18, Academic District, Bengaluru</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
                      Payment Paid
                    </span>
                    <p className="text-xs text-zinc-400 font-mono mt-2">Receipt: {invoiceNo}</p>
                  </div>
                </div>

                {/* Student Details */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs py-2 border-b border-white/[0.04]">
                  <div>
                    <span className="text-zinc-500 uppercase text-[10px] block">Student Name</span>
                    <span className="font-semibold text-white">Aarav Sharma</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 uppercase text-[10px] block">Admission No</span>
                    <span className="font-mono text-white">ADM-2024-001</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 uppercase text-[10px] block">Class / Section</span>
                    <span className="text-white">Grade 10-A</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 uppercase text-[10px] block">Academic Term</span>
                    <span className="text-white">Term 2 (2026-27)</span>
                  </div>
                </div>

                {/* Receipt Line Items */}
                <div className="space-y-3">
                  {feeItems.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-xs py-1 border-b border-white/[0.03]">
                      <span className="text-zinc-300">{item.title}</span>
                      <span className="font-mono text-white">
                        {item.amount === 0 ? "₹0.00" : `₹${item.amount.toLocaleString('en-IN')}`}
                      </span>
                    </div>
                  ))}
                  
                  <div className="flex justify-between text-sm pt-3 border-t border-white/[0.08] font-bold">
                    <span>Total Amount Received</span>
                    <span className="font-mono text-orbitus-gold">₹{amount.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Settlement Proof */}
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">NPCI UTR:</span>
                    <span className="font-mono font-bold text-emerald-400">{feeState.utrNumber || "NPCI-9824-382910"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Payment Mode:</span>
                    <span className="text-white">Unified Payments Interface (UPI)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Timestamp:</span>
                    <span className="text-white">{feeState.verifiedAt || "Today, 10:42 AM"}</span>
                  </div>
                </div>

                {/* Modal Buttons */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/[0.06]">
                  <button
                    onClick={handlePrint}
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
