"use client";

import React, { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useCampusStore } from "@/context/CampusContext";
import {
  IndianRupee, Search, Download, ArrowLeft, CheckCircle2,
  Clock, AlertTriangle, Filter, Send, FileText, Printer,
  ChevronRight, Bell, TrendingUp, Users, X, QrCode
} from "lucide-react";

interface Invoice {
  id: string; invoice_no: string; student_name: string; section: string;
  total_amount: number; status: string; due_date: string; items: { title: string; amount: number }[];
}

interface Payment {
  id: string; invoice_id: string; amount: number; method: string;
  utr: string; status: string; created_at: string; student_name: string;
}

const DEMO_INVOICES: Invoice[] = [
  { id: "1", invoice_no: "INV-2026-00142", student_name: "Aarav Sharma", section: "9-B", total_amount: 35500, status: "unpaid", due_date: "2026-09-30",
    items: [{ title: "Tuition Fee", amount: 28500 }, { title: "Transport", amount: 4200 }, { title: "STEM Lab", amount: 2800 }] },
  { id: "2", invoice_no: "INV-2026-00143", student_name: "Ananya Iyer", section: "9-A", total_amount: 32200, status: "paid", due_date: "2026-09-30",
    items: [{ title: "Tuition Fee", amount: 28500 }, { title: "STEM Lab", amount: 3700 }] },
  { id: "3", invoice_no: "INV-2026-00144", student_name: "Rohan Varma", section: "9-B", total_amount: 35500, status: "overdue", due_date: "2026-09-15",
    items: [{ title: "Tuition Fee", amount: 28500 }, { title: "Transport", amount: 4200 }, { title: "STEM Lab", amount: 2800 }] },
  { id: "4", invoice_no: "INV-2026-00145", student_name: "Meera Patel", section: "9-A", total_amount: 31300, status: "partial", due_date: "2026-09-30",
    items: [{ title: "Tuition Fee", amount: 28500 }, { title: "STEM Lab", amount: 2800 }] },
];

const DEMO_PAYMENTS: Payment[] = [
  { id: "p1", invoice_id: "2", amount: 32200, method: "upi", utr: "NPCI384920491029", status: "verified", created_at: "2026-09-13T14:00:00Z", student_name: "Ananya Iyer" },
  { id: "p2", invoice_id: "4", amount: 15000, method: "neft", utr: "NEFT2609150001", status: "verified", created_at: "2026-09-14T10:00:00Z", student_name: "Meera Patel" },
];

type FeeTab = "invoices" | "payments" | "reminders" | "discounts" | "expenses";

export default function FeeManagement() {
  const { setRole } = useCampusStore();
  const [activeTab, setActiveTab] = useState<FeeTab>("invoices");
  const [invoices, setInvoices] = useState<Invoice[]>(DEMO_INVOICES);
  const [payments, setPayments] = useState<Payment[]>(DEMO_PAYMENTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const filtered = invoices.filter(i => {
    const matchesSearch = i.student_name.toLowerCase().includes(searchQuery.toLowerCase()) || i.invoice_no.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || i.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalCollected = invoices.filter(i => i.status === "paid").reduce((s, i) => s + i.total_amount, 0);
  const totalPending = invoices.filter(i => i.status !== "paid").reduce((s, i) => s + i.total_amount, 0);
  const overdueCount = invoices.filter(i => i.status === "overdue").length;

  const statusBadge = (s: string) => {
    switch (s) {
      case "paid": return "bg-emerald-100 text-emerald-800";
      case "unpaid": return "bg-slate-100 text-slate-700";
      case "overdue": return "bg-rose-100 text-rose-800";
      case "partial": return "bg-amber-100 text-amber-800";
      default: return "bg-slate-100 text-slate-700";
    }
  };

  const tabs: { id: FeeTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: "invoices", label: "Invoices", icon: <FileText className="w-4 h-4" /> },
    { id: "payments", label: "Payments", icon: <IndianRupee className="w-4 h-4" /> },
    { id: "reminders", label: "Reminders", icon: <Bell className="w-4 h-4" />, badge: overdueCount || undefined },
    { id: "discounts", label: "Discounts & Scholarships", icon: <TrendingUp className="w-4 h-4" /> },
    { id: "expenses", label: "Expenses", icon: <IndianRupee className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <button onClick={() => setRole("admin")} className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900 mb-3">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Command Center
          </button>
          <h1 className="text-3xl font-black tracking-tight text-slate-950">Fee & Finance</h1>
          <p className="mt-1 text-sm text-slate-500">₹0 commission · UPI Direct · NPCI compliant</p>
        </div>
        <button className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold flex items-center gap-2 transition-all active:scale-95">
          <Download className="w-4 h-4" /> Export Report
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200">
          <IndianRupee className="w-5 h-5 text-emerald-700" />
          <p className="mt-3 text-2xl font-black text-emerald-900">₹{(totalCollected / 100).toLocaleString("en-IN")}</p>
          <p className="text-sm text-emerald-700">Collected</p>
        </div>
        <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200">
          <Clock className="w-5 h-5 text-amber-700" />
          <p className="mt-3 text-2xl font-black text-amber-900">₹{(totalPending / 100).toLocaleString("en-IN")}</p>
          <p className="text-sm text-amber-700">Pending</p>
        </div>
        <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200">
          <AlertTriangle className="w-5 h-5 text-rose-700" />
          <p className="mt-3 text-2xl font-black text-rose-900">{overdueCount}</p>
          <p className="text-sm text-rose-700">Overdue</p>
        </div>
        <div className="p-5 rounded-2xl bg-blue-50 border border-blue-200">
          <CheckCircle2 className="w-5 h-5 text-blue-700" />
          <p className="mt-3 text-2xl font-black text-blue-900">₹0</p>
          <p className="text-sm text-blue-700">Commission Paid</p>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl overflow-x-auto">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${activeTab === t.id ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
            {t.icon} {t.label}
            {t.badge && <span className="ml-1 px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">{t.badge}</span>}
          </button>
        ))}
      </div>

      {/* INVOICES TAB */}
      {activeTab === "invoices" && (
        <div className="space-y-4">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-3 w-4 h-4 text-slate-400" />
              <input type="text" placeholder="Search by student or invoice number..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium">
              <option value="all">All Status</option>
              <option value="paid">Paid</option><option value="unpaid">Unpaid</option>
              <option value="overdue">Overdue</option><option value="partial">Partial</option>
            </select>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead><tr className="bg-slate-50 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                <th className="px-5 py-3">Invoice</th><th className="px-5 py-3">Student</th>
                <th className="px-5 py-3">Amount</th><th className="px-5 py-3">Due Date</th>
                <th className="px-5 py-3">Status</th><th className="px-5 py-3"></th>
              </tr></thead>
              <tbody>
                {filtered.map(i => (
                  <tr key={i.id} className="border-t border-slate-100 hover:bg-slate-50/50 cursor-pointer" onClick={() => setSelectedInvoice(i)}>
                    <td className="px-5 py-3 font-mono text-xs text-slate-600">{i.invoice_no}</td>
                    <td className="px-5 py-3"><span className="font-medium text-slate-900">{i.student_name}</span><span className="text-xs text-slate-500 ml-2">{i.section}</span></td>
                    <td className="px-5 py-3 font-bold text-slate-900">₹{i.total_amount.toLocaleString("en-IN")}</td>
                    <td className="px-5 py-3 text-slate-600">{new Date(i.due_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</td>
                    <td className="px-5 py-3"><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${statusBadge(i.status)}`}>{i.status}</span></td>
                    <td className="px-5 py-3"><ChevronRight className="w-4 h-4 text-slate-300" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PAYMENTS TAB */}
      {activeTab === "payments" && (
        <div className="space-y-3">
          {payments.map(p => (
            <div key={p.id} className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center justify-between">
              <div>
                <p className="font-bold text-sm text-slate-900">{p.student_name}</p>
                <p className="text-xs text-slate-500 mt-0.5">{p.method.toUpperCase()} · UTR: {p.utr}</p>
                <p className="text-xs text-slate-400 mt-0.5">{new Date(p.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-lg text-slate-900">₹{p.amount.toLocaleString("en-IN")}</p>
                <span className={`text-[10px] font-bold uppercase ${p.status === "verified" ? "text-emerald-600" : "text-amber-600"}`}>{p.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* REMINDERS TAB */}
      {activeTab === "reminders" && (
        <div className="space-y-4">
          <div className="p-6 rounded-2xl bg-white border border-slate-200">
            <h3 className="font-bold text-slate-900 mb-4">Pending Fee Reminders</h3>
            {invoices.filter(i => i.status === "unpaid" || i.status === "overdue").map(i => (
              <div key={i.id} className={`p-4 rounded-xl mb-2 flex items-center justify-between ${i.status === "overdue" ? "bg-rose-50 border border-rose-100" : "bg-amber-50 border border-amber-100"}`}>
                <div>
                  <p className="font-bold text-sm text-slate-900">{i.student_name}</p>
                  <p className="text-xs text-slate-500">₹{i.total_amount.toLocaleString("en-IN")} due {new Date(i.due_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>
                </div>
                <button className="px-3 py-1.5 rounded-lg bg-white border text-xs font-bold flex items-center gap-1.5 hover:bg-slate-50">
                  <Send className="w-3 h-3" /> Send Reminder
                </button>
              </div>
            ))}
          </div>
          <button className="w-full py-3 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-all flex items-center justify-center gap-2">
            <Send className="w-4 h-4" /> Send Bulk Reminders to All Pending
          </button>
        </div>
      )}

      {/* DISCOUNTS TAB */}
      {activeTab === "discounts" && (
        <div className="space-y-4">
          <div className="p-6 rounded-2xl bg-white border border-slate-200">
            <h3 className="font-bold text-slate-900 mb-4">Active Scholarships & Discounts</h3>
            {[
              { name: "Merit Scholarship (90%+ avg)", discount: "15% off tuition", students: 12 },
              { name: "Sibling Discount", discount: "10% off total", students: 8 },
              { name: "Staff Ward Concession", discount: "50% off tuition", students: 3 },
              { name: "EWS Reservation", discount: "100% fee waiver", students: 5 },
            ].map(d => (
              <div key={d.name} className="p-4 rounded-xl bg-slate-50 mb-2 flex items-center justify-between">
                <div><p className="font-bold text-sm text-slate-900">{d.name}</p><p className="text-xs text-slate-500">{d.discount}</p></div>
                <span className="text-sm font-bold text-emerald-700">{d.students} students</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* EXPENSES TAB */}
      {activeTab === "expenses" && (
        <div className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
              <p className="text-2xl font-black text-slate-900">₹12,45,000</p>
              <p className="text-sm text-slate-500">Total Expenses (This Month)</p>
            </div>
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200">
              <p className="text-2xl font-black text-emerald-900">₹8,20,000</p>
              <p className="text-sm text-emerald-700">Salaries</p>
            </div>
            <div className="p-5 rounded-2xl bg-blue-50 border border-blue-200">
              <p className="text-2xl font-black text-blue-900">₹4,25,000</p>
              <p className="text-sm text-blue-700">Operational</p>
            </div>
          </div>
          <div className="p-6 rounded-2xl bg-white border border-slate-200">
            <h3 className="font-bold text-slate-900 mb-4">Recent Expenses</h3>
            {[
              { desc: "Staff Salaries - September", amount: "₹8,20,000", date: "01 Sep", cat: "Payroll" },
              { desc: "Electricity Bill", amount: "₹45,000", date: "05 Sep", cat: "Utilities" },
              { desc: "Lab Equipment - Chemistry", amount: "₹1,20,000", date: "08 Sep", cat: "Infrastructure" },
              { desc: "Bus Diesel - Route 14", amount: "₹18,500", date: "10 Sep", cat: "Transport" },
              { desc: "Printer Cartridges & Stationery", amount: "₹12,000", date: "12 Sep", cat: "Office" },
            ].map(e => (
              <div key={e.desc} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 mb-2">
                <div><p className="font-bold text-sm text-slate-900">{e.desc}</p><p className="text-xs text-slate-500">{e.date} · {e.cat}</p></div>
                <p className="font-bold text-sm text-slate-900">{e.amount}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* INVOICE DETAIL MODAL */}
      {selectedInvoice && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black text-slate-900">{selectedInvoice.invoice_no}</h2>
              <button onClick={() => setSelectedInvoice(null)} className="p-2 hover:bg-slate-100 rounded-xl"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-4 rounded-xl bg-slate-50">
              <p className="font-bold text-slate-900">{selectedInvoice.student_name}</p>
              <p className="text-xs text-slate-500">Section {selectedInvoice.section} · Due {selectedInvoice.due_date}</p>
            </div>
            <div className="space-y-2">
              {selectedInvoice.items.map(item => (
                <div key={item.title} className="flex justify-between text-sm">
                  <span className="text-slate-600">{item.title}</span>
                  <span className="font-bold text-slate-900">₹{item.amount.toLocaleString("en-IN")}</span>
                </div>
              ))}
              <div className="border-t border-slate-200 pt-2 flex justify-between text-sm">
                <span className="font-bold text-slate-900">Total</span>
                <span className="font-black text-lg text-slate-900">₹{selectedInvoice.total_amount.toLocaleString("en-IN")}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold flex items-center justify-center gap-2">
                <QrCode className="w-4 h-4" /> Generate UPI QR
              </button>
              <button className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-bold flex items-center justify-center gap-2">
                <Printer className="w-4 h-4" /> Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
