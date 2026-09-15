"use client";

import React, { useState } from "react";
import { useCampusStore } from "@/context/CampusContext";
import { isDevMode } from "@/lib/auth";
import { QRCodeSVG } from "qrcode.react";
import ReceiptModal from "./ReceiptModal";
import {
  CreditCard,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  Copy,
  ExternalLink,
  Receipt,
  RotateCcw,
  Zap,
} from "lucide-react";

export default function FeeLedgerCard() {
  const { feeState, simulateBankWebhook, resetFeeStatus } = useCampusStore();
  const [showReceipt, setShowReceipt] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  // Dynamic NPCI-compliant UPI Intent URI
  // Format: upi://pay?pa=school@bank&pn=CampusOS_Demo&am=[AMOUNT]&tn=STU_[ID]_[TERM]
  const upiIntentUri = `upi://pay?pa=${encodeURIComponent(
    feeState.upiId
  )}&pn=CampusOS_Demo&am=${feeState.totalAmount}&tn=STU_${encodeURIComponent(
    feeState.studentId
  )}_TERM2`;

  const handleCopyUri = () => {
    if (typeof navigator !== "undefined") {
      navigator.clipboard.writeText(upiIntentUri);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const isSettled = feeState.status === "settled";

  return (
    <div className="glass-panel-elevated rounded-3xl p-5 sm:p-6 border border-white/60 relative flex flex-col justify-between">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-700 shadow-sm">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 leading-none">Zero-Fee UPI Checkout</h3>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                  NPCI Direct
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Zero processing surcharges · Direct bank settlement
              </p>
            </div>
          </div>

          <div
            className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${
              isSettled
                ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                : "bg-amber-100 text-amber-800 border border-amber-300"
            }`}
          >
            {isSettled ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Settled
              </>
            ) : (
              "Payment Due"
            )}
          </div>
        </div>

        {/* Amount Hero */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 text-white shadow-md relative overflow-hidden mb-4">
          <div className="relative z-10 flex items-baseline justify-between">
            <div>
              <span className="text-[11px] uppercase font-semibold text-slate-400 tracking-wider block">
                Total Term 2 Dues
              </span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-3xl font-black tracking-tight">
                  ₹{feeState.totalAmount.toLocaleString("en-IN")}
                </span>
                <span className="text-xs text-slate-400 font-normal">INR</span>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-emerald-400 font-bold block">0% Merchant Fee</span>
              <span className="text-xs text-slate-300">Due: 30 Sept 2026</span>
            </div>
          </div>
        </div>

        {/* Itemized Breakdown */}
        <div className="space-y-2 mb-4 text-xs">
          {feeState.items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200/70"
            >
              <div>
                <span className="font-semibold text-slate-800 block leading-tight">{item.title}</span>
                <span className="text-[10px] text-slate-400">{item.category}</span>
              </div>
              <span className="font-mono font-bold text-slate-700">
                ₹{item.amount.toLocaleString("en-IN")}
              </span>
            </div>
          ))}
        </div>

        {/* Dynamic NPCI UPI QR Code Box */}
        {!isSettled ? (
          <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center gap-4">
            <div className="p-2 bg-white rounded-xl border border-slate-200 shadow-inner flex-shrink-0">
              <QRCodeSVG
                value={upiIntentUri}
                size={112}
                level="M"
                includeMargin={false}
              />
            </div>

            <div className="flex-1 text-center sm:text-left space-y-1.5">
              <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs font-bold text-slate-800">
                <QrCode className="w-4 h-4 text-blue-600" />
                <span>Scan with Any UPI App</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-tight">
                Scan with Google Pay, PhonePe, Paytm, or BHIM. Metadata tagged with student ID.
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-2">
                <button
                  onClick={handleCopyUri}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold flex items-center gap-1 transition-colors"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copied ? "Copied UPI URI!" : "Copy Intent"}</span>
                </button>
                <a
                  href={upiIntentUri}
                  className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold flex items-center gap-1 transition-colors"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>Open UPI App</span>
                </a>
              </div>
            </div>
          </div>
        ) : (
          /* Settled State Confirmation */
          <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center flex-shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold">Transaction Settled & Reconciled</h4>
                <p className="text-xs text-emerald-800 mt-0.5">
                  Verified via NPCI Real-Time Bank Webhook. School ledger updated instantly with zero delay.
                </p>
                <p className="font-mono text-[11px] text-emerald-700 font-semibold mt-1">
                  Bank Reference: {feeState.utrNumber}
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowReceipt(true)}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
            >
              <Receipt className="w-4 h-4" />
              <span>View & Download Official Receipt</span>
            </button>
          </div>
        )}
      </div>

      {/* Simulation is intentionally unavailable outside local demo mode. */}
      {isDevMode() && <div className="mt-4 pt-3 border-t border-slate-200/60 flex flex-wrap items-center justify-between gap-2">
        {!isSettled ? (
          <button
            onClick={simulateBankWebhook}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 active:scale-98"
          >
            <Zap className="w-4 h-4 fill-amber-300 text-amber-300" />
            <span>Demo: Simulate Bank Webhook</span>
          </button>
        ) : (
          <div className="w-full flex items-center justify-between">
            <span className="text-[11px] text-slate-400">Reconciliation: Automated</span>
            <button
              onClick={resetFeeStatus}
              className="text-[11px] text-slate-500 hover:text-slate-800 flex items-center gap-1 underline"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset to Unpaid (Demo)</span>
            </button>
          </div>
        )}
      </div>}

      {/* Receipt Modal */}
      {showReceipt && (
        <ReceiptModal feeState={feeState} onClose={() => setShowReceipt(false)} />
      )}
    </div>
  );
}
