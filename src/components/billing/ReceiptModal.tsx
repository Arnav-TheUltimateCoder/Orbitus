"use client";

import React from "react";
import { FeeState } from "@/types";
import { QRCodeSVG } from "qrcode.react";
import { X, Printer, ShieldCheck, Download, CheckCircle2 } from "lucide-react";

interface ReceiptModalProps {
  feeState: FeeState;
  onClose: () => void;
}

export default function ReceiptModal({ feeState, onClose }: ReceiptModalProps) {
  const handlePrint = () => {
    // Open the backend PDF engine in a new tab instead of buggy window.print()
    const invoiceId = feeState.utrNumber || "DEMO-123";
    window.open(`http://localhost:8000/api/v1/print/invoice/${invoiceId}`, "_blank");
  };

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Modal Top Actions */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Official Digital Fee Receipt
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-slate-200 text-slate-500 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Receipt Body */}
        <div id="printable-receipt" className="p-6 sm:p-8 overflow-y-auto space-y-6 bg-white text-slate-800">
          {/* School Header */}
          <div className="flex items-start justify-between border-b pb-5 border-slate-200">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-lg">
                  Ω
                </div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  GREEN VALLEY PUBLIC SCHOOL
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Affiliated to CBSE · Board Reg: CBSE/SCH/2026/081 · GSTIN: 29AAAAA0000A1Z5
              </p>
              <p className="text-xs text-slate-500">
                14th Cross, Koramangala Outer Ring Road, Bengaluru - 560034
              </p>
            </div>

            <div className="text-right">
              <span className="inline-block px-2.5 py-1 bg-emerald-100 text-emerald-800 text-[11px] font-bold rounded-lg mb-1">
                PAID & VERIFIED
              </span>
              <p className="font-mono text-xs font-bold text-slate-700">REC-2026-TERM2-8841</p>
              <p className="text-[11px] text-slate-400">Date: {feeState.verifiedAt || "14 Sept 2026"}</p>
            </div>
          </div>

          {/* Student & Payment Summary Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs">
            <div>
              <span className="text-slate-400 block font-medium">Student Name</span>
              <strong className="text-slate-800">{feeState.studentName}</strong>
            </div>
            <div>
              <span className="text-slate-400 block font-medium">Admission ID</span>
              <strong className="text-slate-800">{feeState.studentId}</strong>
            </div>
            <div>
              <span className="text-slate-400 block font-medium">Class & Section</span>
              <strong className="text-slate-800">{feeState.grade} (Roll: {feeState.rollNo})</strong>
            </div>
            <div>
              <span className="text-slate-400 block font-medium">Payment Mode</span>
              <strong className="text-emerald-700">Direct NPCI UPI (Zero-Fee)</strong>
            </div>
          </div>

          {/* Fee Breakdown Table */}
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-semibold uppercase">
                <th className="text-left py-2">Item Description</th>
                <th className="text-left py-2">Category</th>
                <th className="text-right py-2">Amount (INR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {feeState.items.map((item) => (
                <tr key={item.id} className="py-2">
                  <td className="py-2.5 font-medium">{item.title}</td>
                  <td className="py-2.5 text-slate-500">{item.category}</td>
                  <td className="py-2.5 text-right font-mono font-semibold">
                    ₹{item.amount.toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
              <tr className="text-slate-500">
                <td className="py-2 italic">Platform Processing & Gateway Surcharge</td>
                <td className="py-2">Zero-Fee Engine</td>
                <td className="py-2 text-right font-mono font-semibold text-emerald-600">₹0.00 (Waived)</td>
              </tr>
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-900 font-bold text-slate-900">
                <td colSpan={2} className="py-3 text-sm">
                  Total Amount Paid:
                </td>
                <td className="py-3 text-right text-base font-mono text-emerald-700">
                  ₹{feeState.totalAmount.toLocaleString("en-IN")}.00
                </td>
              </tr>
            </tfoot>
          </table>

          {/* Verification Stamp & QR Code */}
          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-1.5 bg-white border border-slate-200 rounded-xl shadow-sm">
                <QRCodeSVG
                  value={`https://orbitus.school/verify?rec=REC-2026-TERM2-8841&utr=${feeState.utrNumber}`}
                  size={64}
                />
              </div>
              <div className="text-xs">
                <div className="flex items-center gap-1 text-emerald-700 font-bold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Tamper-Proof NPCI Verification</span>
                </div>
                <p className="font-mono text-[11px] text-slate-500 mt-0.5">
                  Bank UTR: <strong>{feeState.utrNumber || "NPCI84920491029"}</strong>
                </p>
                <p className="text-[10px] text-slate-400">Timestamp: {feeState.verifiedAt}</p>
              </div>
            </div>

            <div className="text-right text-xs text-slate-400">
              <p className="font-serif italic font-bold text-slate-700">Accounts & Bursar Department</p>
              <p className="text-[10px]">Computer-generated authentic digital receipt.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
