"use client";

import React, { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useCampusStore } from "@/context/CampusContext";
import {
  BarChart3, TrendingUp, Users, IndianRupee, Calendar, Download,
  ArrowLeft, Printer, FileText, GraduationCap, Clock, CheckCircle2,
  Bus, AlertTriangle, PieChart, Filter
} from "lucide-react";

// ── Types ──
interface MetricCard { label: string; value: string; trend?: string; icon: React.ReactNode; color: string; }
interface ClassStrength { section: string; className: string; count: number; capacity: number; }
interface AttendanceData { date: string; present: number; absent: number; total: number; }
interface FeeData { status: string; count: number; amount: number; }

// ── Demo Data ──
const DEMO_METRICS: MetricCard[] = [
  { label: "Total Students", value: "1,247", trend: "+12 this month", icon: <Users className="w-5 h-5" />, color: "emerald" },
  { label: "Fee Collected (Term 2)", value: "₹38,45,200", trend: "76% of target", icon: <IndianRupee className="w-5 h-5" />, color: "blue" },
  { label: "Avg. Attendance", value: "94.2%", trend: "+1.3% vs last month", icon: <CheckCircle2 className="w-5 h-5" />, color: "purple" },
  { label: "Active Transport", value: "12 buses", trend: "All routes active", icon: <Bus className="w-5 h-5" />, color: "amber" },
];

const DEMO_CLASSES: ClassStrength[] = [
  { section: "9-A", className: "Grade 9", count: 34, capacity: 40 },
  { section: "9-B", className: "Grade 9", count: 36, capacity: 40 },
  { section: "10-A", className: "Grade 10", count: 38, capacity: 40 },
];

const DEMO_ATTENDANCE: AttendanceData[] = [
  { date: "Mon", present: 1180, absent: 67, total: 1247 },
  { date: "Tue", present: 1195, absent: 52, total: 1247 },
  { date: "Wed", present: 1170, absent: 77, total: 1247 },
  { date: "Thu", present: 1200, absent: 47, total: 1247 },
  { date: "Fri", present: 1188, absent: 59, total: 1247 },
];

const DEMO_FEES: FeeData[] = [
  { status: "Paid", count: 948, amount: 3845200 },
  { status: "Pending", count: 232, amount: 1180000 },
  { status: "Overdue", count: 67, amount: 328500 },
];

type ReportTab = "overview" | "attendance" | "finance" | "academics" | "transport";

export default function ReportsCenter() {
  const { setRole } = useCampusStore();
  const [activeTab, setActiveTab] = useState<ReportTab>("overview");
  const [metrics, setMetrics] = useState<MetricCard[]>(DEMO_METRICS);
  const [classes, setClasses] = useState<ClassStrength[]>(DEMO_CLASSES);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState("this_month");

  useEffect(() => {
    const load = async () => {
      try {
        // Try real data
        const { data: studentCount } = await supabase.from("students").select("id", { count: "exact", head: true }).eq("is_active", true);
        const { data: invoiceData } = await supabase.from("invoices").select("status, total_amount");
        if (studentCount || invoiceData) {
          // Update metrics with real data if available
        }
      } catch { /* use demo */ }
      setLoading(false);
    };
    load();
  }, []);

  const tabs: { id: ReportTab; label: string; icon: React.ReactNode }[] = [
    { id: "overview", label: "Dashboard Overview", icon: <BarChart3 className="w-4 h-4" /> },
    { id: "attendance", label: "Attendance Reports", icon: <CheckCircle2 className="w-4 h-4" /> },
    { id: "finance", label: "Financial Reports", icon: <IndianRupee className="w-4 h-4" /> },
    { id: "academics", label: "Academic Reports", icon: <GraduationCap className="w-4 h-4" /> },
    { id: "transport", label: "Transport Reports", icon: <Bus className="w-4 h-4" /> },
  ];

  const colorMap: Record<string, string> = {
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
    blue: "bg-blue-50 text-blue-700 border-blue-200",
    purple: "bg-purple-50 text-purple-700 border-purple-200",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <button onClick={() => setRole("admin")} className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900 mb-3">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Command Center
          </button>
          <h1 className="text-3xl font-black tracking-tight text-slate-950">Reports & Analytics</h1>
          <p className="mt-1 text-sm text-slate-500">Data-driven insights for school operations</p>
        </div>
        <div className="flex gap-2">
          <select value={dateRange} onChange={e => setDateRange(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium">
            <option value="today">Today</option>
            <option value="this_week">This Week</option>
            <option value="this_month">This Month</option>
            <option value="this_term">This Term</option>
            <option value="this_year">This Year</option>
          </select>
          <button className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-bold flex items-center gap-2 hover:bg-slate-50 transition-colors">
            <Download className="w-4 h-4" /> Export PDF
          </button>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl overflow-x-auto">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${activeTab === t.id ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" /></div>
      ) : (
        <>
          {/* OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* KPI Cards */}
              <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {metrics.map(m => (
                  <div key={m.label} className={`p-5 rounded-2xl border ${colorMap[m.color]}`}>
                    <div className="flex items-center justify-between">
                      {m.icon}
                      {m.trend && <span className="text-[10px] font-bold bg-white/60 px-2 py-0.5 rounded-full">{m.trend}</span>}
                    </div>
                    <p className="mt-5 text-3xl font-black tracking-tight">{m.value}</p>
                    <p className="mt-1 text-sm opacity-80">{m.label}</p>
                  </div>
                ))}
              </div>

              {/* Charts Row */}
              <div className="grid lg:grid-cols-2 gap-4">
                {/* Attendance Trend */}
                <div className="p-6 rounded-2xl bg-white border border-slate-200">
                  <h3 className="font-bold text-slate-900 mb-4">Weekly Attendance Trend</h3>
                  <div className="flex items-end gap-2 h-40">
                    {DEMO_ATTENDANCE.map(d => {
                      const pct = (d.present / d.total) * 100;
                      return (
                        <div key={d.date} className="flex-1 flex flex-col items-center gap-1">
                          <span className="text-[10px] font-bold text-slate-500">{pct.toFixed(0)}%</span>
                          <div className="w-full bg-slate-100 rounded-t-lg relative" style={{ height: "100%" }}>
                            <div className="absolute bottom-0 w-full bg-emerald-400 rounded-t-lg transition-all" style={{ height: `${pct}%` }} />
                          </div>
                          <span className="text-xs font-bold text-slate-500">{d.date}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Fee Collection */}
                <div className="p-6 rounded-2xl bg-white border border-slate-200">
                  <h3 className="font-bold text-slate-900 mb-4">Fee Collection Status</h3>
                  <div className="space-y-4">
                    {DEMO_FEES.map(f => {
                      const total = DEMO_FEES.reduce((s, x) => s + x.count, 0);
                      const pct = (f.count / total) * 100;
                      const color = f.status === "Paid" ? "bg-emerald-500" : f.status === "Pending" ? "bg-amber-400" : "bg-rose-400";
                      return (
                        <div key={f.status}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="font-bold text-slate-700">{f.status} ({f.count})</span>
                            <span className="text-slate-500">₹{(f.amount / 100).toLocaleString("en-IN")}</span>
                          </div>
                          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                            <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Class Strength */}
              <div className="p-6 rounded-2xl bg-white border border-slate-200">
                <h3 className="font-bold text-slate-900 mb-4">Class-wise Student Strength</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="text-left text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100">
                      <th className="py-3 pr-4">Class</th><th className="py-3 px-4">Section</th>
                      <th className="py-3 px-4">Students</th><th className="py-3 px-4">Capacity</th>
                      <th className="py-3 px-4">Occupancy</th>
                    </tr></thead>
                    <tbody>
                      {classes.map(c => (
                        <tr key={c.section} className="border-b border-slate-50">
                          <td className="py-3 pr-4 font-medium text-slate-900">{c.className}</td>
                          <td className="py-3 px-4 text-slate-600">{c.section}</td>
                          <td className="py-3 px-4 font-bold text-slate-900">{c.count}</td>
                          <td className="py-3 px-4 text-slate-500">{c.capacity}</td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(c.count / c.capacity) * 100}%` }} />
                              </div>
                              <span className="text-xs font-bold text-slate-600">{Math.round((c.count / c.capacity) * 100)}%</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ATTENDANCE REPORTS */}
          {activeTab === "attendance" && (
            <div className="space-y-4">
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <p className="text-3xl font-black text-emerald-900">94.2%</p>
                  <p className="text-sm text-emerald-700 mt-1">Overall Attendance Rate</p>
                </div>
                <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200">
                  <p className="text-3xl font-black text-amber-900">23</p>
                  <p className="text-sm text-amber-700 mt-1">Students Below 75%</p>
                </div>
                <div className="p-5 rounded-2xl bg-blue-50 border border-blue-200">
                  <p className="text-3xl font-black text-blue-900">97.8%</p>
                  <p className="text-sm text-blue-700 mt-1">Staff Attendance Rate</p>
                </div>
              </div>
              <div className="p-6 rounded-2xl bg-white border border-slate-200">
                <h3 className="font-bold text-slate-900 mb-4">Students Below 75% Attendance</h3>
                <div className="space-y-2">
                  {[
                    { name: "Kabir Dewan", section: "9-A", pct: "68%" },
                    { name: "Priya Nair", section: "10-A", pct: "72%" },
                    { name: "Rahul Gupta", section: "9-B", pct: "74%" },
                  ].map(s => (
                    <div key={s.name} className="flex items-center justify-between p-3 rounded-xl bg-rose-50 border border-rose-100">
                      <div className="flex items-center gap-3">
                        <AlertTriangle className="w-4 h-4 text-rose-500" />
                        <div><p className="font-bold text-sm text-slate-900">{s.name}</p><p className="text-xs text-slate-500">{s.section}</p></div>
                      </div>
                      <span className="text-sm font-bold text-rose-600">{s.pct}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* FINANCIAL REPORTS */}
          {activeTab === "finance" && (
            <div className="space-y-4">
              <div className="grid sm:grid-cols-4 gap-4">
                {[
                  { label: "Total Invoiced", val: "₹50,53,700", color: "slate" },
                  { label: "Collected", val: "₹38,45,200", color: "emerald" },
                  { label: "Pending", val: "₹11,80,000", color: "amber" },
                  { label: "Overdue", val: "₹3,28,500", color: "rose" },
                ].map(m => (
                  <div key={m.label} className={`p-5 rounded-2xl bg-${m.color}-50 border border-${m.color}-200`}>
                    <p className={`text-2xl font-black text-${m.color}-900`}>{m.val}</p>
                    <p className={`text-sm text-${m.color}-700 mt-1`}>{m.label}</p>
                  </div>
                ))}
              </div>
              <div className="p-6 rounded-2xl bg-white border border-slate-200">
                <h3 className="font-bold text-slate-900 mb-4">Recent Transactions</h3>
                <div className="space-y-2">
                  {[
                    { student: "Aarav Sharma", amount: "₹35,500", date: "14 Sep", method: "UPI", status: "verified" },
                    { student: "Ananya Iyer", amount: "₹32,200", date: "13 Sep", method: "NEFT", status: "verified" },
                    { student: "Rohan Varma", amount: "₹35,500", date: "12 Sep", method: "UPI", status: "pending" },
                  ].map(t => (
                    <div key={t.student} className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                      <div><p className="font-bold text-sm text-slate-900">{t.student}</p><p className="text-xs text-slate-500">{t.date} · {t.method}</p></div>
                      <div className="text-right">
                        <p className="font-bold text-sm text-slate-900">{t.amount}</p>
                        <span className={`text-[10px] font-bold ${t.status === "verified" ? "text-emerald-600" : "text-amber-600"}`}>{t.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ACADEMIC REPORTS */}
          {activeTab === "academics" && (
            <div className="space-y-4">
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-purple-50 border border-purple-200">
                  <p className="text-3xl font-black text-purple-900">78.5%</p>
                  <p className="text-sm text-purple-700 mt-1">Avg. Score (Term 1)</p>
                </div>
                <div className="p-5 rounded-2xl bg-blue-50 border border-blue-200">
                  <p className="text-3xl font-black text-blue-900">12</p>
                  <p className="text-sm text-blue-700 mt-1">AI Quizzes Generated</p>
                </div>
                <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <p className="text-3xl font-black text-emerald-900">86%</p>
                  <p className="text-sm text-emerald-700 mt-1">Homework Completion</p>
                </div>
              </div>
              <div className="p-6 rounded-2xl bg-white border border-slate-200">
                <h3 className="font-bold text-slate-900 mb-4">Subject-wise Performance (Grade 9-B)</h3>
                <div className="space-y-3">
                  {[
                    { subject: "Science", avg: 82, top: "Aarav S." },
                    { subject: "Mathematics", avg: 76, top: "Isha M." },
                    { subject: "English", avg: 85, top: "Diya V." },
                    { subject: "Social Science", avg: 79, top: "Ananya P." },
                  ].map(s => (
                    <div key={s.subject} className="flex items-center gap-4">
                      <span className="w-28 text-sm font-medium text-slate-700">{s.subject}</span>
                      <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-purple-400 rounded-full" style={{ width: `${s.avg}%` }} />
                      </div>
                      <span className="w-12 text-sm font-bold text-slate-900 text-right">{s.avg}%</span>
                      <span className="w-20 text-xs text-slate-500 text-right">Top: {s.top}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TRANSPORT REPORTS */}
          {activeTab === "transport" && (
            <div className="space-y-4">
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-blue-50 border border-blue-200">
                  <p className="text-3xl font-black text-blue-900">12</p>
                  <p className="text-sm text-blue-700 mt-1">Active Buses</p>
                </div>
                <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <p className="text-3xl font-black text-emerald-900">98.2%</p>
                  <p className="text-sm text-emerald-700 mt-1">On-Time Arrival Rate</p>
                </div>
                <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200">
                  <p className="text-3xl font-black text-amber-900">2</p>
                  <p className="text-sm text-amber-700 mt-1">Delays This Week</p>
                </div>
              </div>
              <div className="p-6 rounded-2xl bg-white border border-slate-200">
                <h3 className="font-bold text-slate-900 mb-4">Route Performance</h3>
                <div className="space-y-2">
                  {[
                    { route: "Route 14", driver: "Rajesh Kumar", bus: "KA-01-MJ-8821", students: 28, onTime: "97%" },
                    { route: "Route 7", driver: "Suresh Reddy", bus: "KA-01-MJ-4412", students: 32, onTime: "99%" },
                    { route: "Route 3", driver: "Ahmed Khan", bus: "KA-01-MJ-2201", students: 25, onTime: "95%" },
                  ].map(r => (
                    <div key={r.route} className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                      <div><p className="font-bold text-sm text-slate-900">{r.route}</p><p className="text-xs text-slate-500">{r.driver} · {r.bus}</p></div>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-slate-600">{r.students} students</span>
                        <span className="font-bold text-emerald-600">{r.onTime} on-time</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
