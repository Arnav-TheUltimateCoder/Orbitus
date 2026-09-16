"use client";

import React, { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useCampusStore } from "@/context/CampusContext";
import {
  Users, Clock, Calendar, BookOpen, ClipboardCheck, Award,
  ChevronRight, Search, Plus, CheckCircle2, XCircle, AlertCircle,
  FileText, ArrowLeft, Timer, BarChart3, UserCheck, Send
} from "lucide-react";

// ── Types ──
interface TeacherProfile {
  id: string; full_name: string; email: string; phone: string;
  designation: string; avatar_url: string | null; is_active: boolean;
}
interface LeaveReq {
  id: string; user_id: string; leave_type: string; start_date: string;
  end_date: string; reason: string; status: string; created_at: string;
  user?: { full_name: string };
}
interface AttendanceRecord {
  id: string; session_date: string; punch_in: string; status: string;
}
interface TimetableSlot {
  period_num: number; start_time: string; end_time: string; room: string;
  subject?: { name: string }; section?: { name: string; class?: { name: string } };
}

// ── Fallback Demo Data ──
const DEMO_TEACHERS: TeacherProfile[] = [
  { id: "t1", full_name: "Mrs. Nandini Rao", email: "nandini.rao@greenvalley.edu.in", phone: "+91 98450 11001", designation: "Science HOD", avatar_url: null, is_active: true },
  { id: "t2", full_name: "Mr. David Sen", email: "david.sen@greenvalley.edu.in", phone: "+91 98450 11002", designation: "Mathematics", avatar_url: null, is_active: true },
  { id: "t3", full_name: "Dr. Ananya Sen", email: "ananya.sen@greenvalley.edu.in", phone: "+91 98450 11003", designation: "English", avatar_url: null, is_active: true },
  { id: "t4", full_name: "Prof. Vikas Gupta", email: "vikas.gupta@greenvalley.edu.in", phone: "+91 98450 11004", designation: "Social Science", avatar_url: null, is_active: true },
];

const DEMO_LEAVES: LeaveReq[] = [
  { id: "l1", user_id: "t3", leave_type: "casual", start_date: "2026-09-18", end_date: "2026-09-18", reason: "Personal work", status: "pending", created_at: "2026-09-15T10:00:00Z", user: { full_name: "Dr. Ananya Sen" } },
  { id: "l2", user_id: "t1", leave_type: "medical", start_date: "2026-09-10", end_date: "2026-09-11", reason: "Medical appointment", status: "approved", created_at: "2026-09-09T08:00:00Z", user: { full_name: "Mrs. Nandini Rao" } },
];

type TabId = "directory" | "attendance" | "leaves" | "timetable" | "performance";

export default function TeacherManagement() {
  const { setRole } = useCampusStore();
  const [activeTab, setActiveTab] = useState<TabId>("directory");
  const [teachers, setTeachers] = useState<TeacherProfile[]>([]);
  const [leaves, setLeaves] = useState<LeaveReq[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // ── Fetch Teachers ──
  const fetchTeachers = useCallback(async () => {
    try {
      const { data, error } = await supabase.from("users").select("id, full_name, email, phone, designation, avatar_url, is_active").eq("role", "teacher").order("full_name");
      if (error || !data?.length) { setTeachers(DEMO_TEACHERS); return; }
      setTeachers(data as TeacherProfile[]);
    } catch { setTeachers(DEMO_TEACHERS); }
  }, []);

  // ── Fetch Leaves ──
  const fetchLeaves = useCallback(async () => {
    try {
      const { data, error } = await supabase.from("leave_requests").select("*, user:users(full_name)").order("created_at", { ascending: false }).limit(20);
      if (error || !data?.length) { setLeaves(DEMO_LEAVES); return; }
      setLeaves(data as unknown as LeaveReq[]);
    } catch { setLeaves(DEMO_LEAVES); }
  }, []);

  useEffect(() => {
    Promise.all([fetchTeachers(), fetchLeaves()]).finally(() => setLoading(false));
  }, [fetchTeachers, fetchLeaves]);

  const filtered = teachers.filter(t => t.full_name.toLowerCase().includes(searchQuery.toLowerCase()) || t.designation?.toLowerCase().includes(searchQuery.toLowerCase()));
  const pendingLeaves = leaves.filter(l => l.status === "pending");

  const tabs: { id: TabId; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: "directory", label: "Staff Directory", icon: <Users className="w-4 h-4" /> },
    { id: "attendance", label: "Staff Attendance", icon: <UserCheck className="w-4 h-4" /> },
    { id: "leaves", label: "Leave Management", icon: <Calendar className="w-4 h-4" />, badge: pendingLeaves.length || undefined },
    { id: "timetable", label: "Master Timetable", icon: <Clock className="w-4 h-4" /> },
    { id: "performance", label: "Performance", icon: <BarChart3 className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <button onClick={() => setRole("admin")} className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900 mb-3">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Command Center
          </button>
          <h1 className="text-3xl font-black tracking-tight text-slate-950">Teacher & Staff Management</h1>
          <p className="mt-1 text-sm text-slate-500">{teachers.length} staff members · {pendingLeaves.length} pending leave requests</p>
        </div>
        <button className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold flex items-center gap-2 transition-all active:scale-95">
          <Plus className="w-4 h-4" /> Add Staff Member
        </button>
      </div>

      {/* Tab Switcher */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl overflow-x-auto">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${activeTab === t.id ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
            {t.icon} {t.label}
            {t.badge && <span className="ml-1 px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">{t.badge}</span>}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {loading ? (
        <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" /></div>
      ) : (
        <>
          {/* DIRECTORY */}
          {activeTab === "directory" && (
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-4 top-3 w-4 h-4 text-slate-400" />
                <input type="text" placeholder="Search by name or designation..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <div className="grid gap-3">
                {filtered.map(t => (
                  <div key={t.id} className="flex items-center justify-between p-4 rounded-2xl bg-white border border-slate-200 hover:border-emerald-200 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-11 h-11 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-sm">
                        {t.full_name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                      </div>
                      <div>
                        <p className="font-bold text-sm text-slate-900">{t.full_name}</p>
                        <p className="text-xs text-slate-500">{t.designation} · {t.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${t.is_active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                        {t.is_active ? "Active" : "Inactive"}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-300" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STAFF ATTENDANCE */}
          {activeTab === "attendance" && (
            <div className="space-y-4">
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <p className="text-3xl font-black text-emerald-900">{teachers.length}</p>
                  <p className="text-sm text-emerald-700 mt-1">Present Today</p>
                </div>
                <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200">
                  <p className="text-3xl font-black text-amber-900">{pendingLeaves.length}</p>
                  <p className="text-sm text-amber-700 mt-1">On Leave</p>
                </div>
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
                  <p className="text-3xl font-black text-slate-900">07:42 AM</p>
                  <p className="text-sm text-slate-500 mt-1">Avg. Punch-In Time</p>
                </div>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
                <table className="w-full text-sm">
                  <thead><tr className="bg-slate-50 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <th className="px-5 py-3">Staff</th><th className="px-5 py-3">Punch In</th><th className="px-5 py-3">Status</th>
                  </tr></thead>
                  <tbody>
                    {teachers.map((t, i) => (
                      <tr key={t.id} className="border-t border-slate-100">
                        <td className="px-5 py-3 font-medium text-slate-900">{t.full_name}</td>
                        <td className="px-5 py-3 text-slate-600">{`07:${30 + i * 4} AM`}</td>
                        <td className="px-5 py-3"><span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">Present</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* LEAVE MANAGEMENT */}
          {activeTab === "leaves" && (
            <div className="space-y-4">
              {leaves.map(l => (
                <div key={l.id} className="p-5 rounded-2xl bg-white border border-slate-200">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-slate-900">{l.user?.full_name || "Staff Member"}</p>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          l.status === "pending" ? "bg-amber-100 text-amber-800" : l.status === "approved" ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                        }`}>{l.status}</span>
                      </div>
                      <p className="text-sm text-slate-500 mt-1">{l.leave_type.charAt(0).toUpperCase() + l.leave_type.slice(1)} Leave · {l.start_date} to {l.end_date}</p>
                      {l.reason && <p className="text-sm text-slate-600 mt-2 bg-slate-50 p-2 rounded-lg">{l.reason}</p>}
                    </div>
                    {l.status === "pending" && (
                      <div className="flex gap-2 shrink-0">
                        <button className="p-2 rounded-xl bg-emerald-100 text-emerald-700 hover:bg-emerald-200 transition-colors"><CheckCircle2 className="w-4 h-4" /></button>
                        <button className="p-2 rounded-xl bg-rose-100 text-rose-700 hover:bg-rose-200 transition-colors"><XCircle className="w-4 h-4" /></button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {leaves.length === 0 && (
                <div className="text-center py-12 text-slate-400">
                  <Calendar className="w-10 h-10 mx-auto mb-3 opacity-50" />
                  <p className="font-bold">No leave requests</p>
                </div>
              )}
            </div>
          )}

          {/* MASTER TIMETABLE */}
          {activeTab === "timetable" && (
            <div className="space-y-4">
              <div className="p-6 rounded-2xl bg-white border border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-slate-900">Weekly Timetable Overview</h3>
                  <select className="text-sm border border-slate-200 rounded-lg px-3 py-1.5">
                    <option>All Teachers</option>
                    {teachers.map(t => <option key={t.id}>{t.full_name}</option>)}
                  </select>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead><tr className="text-left text-slate-500 uppercase tracking-wider font-bold">
                      <th className="py-2 pr-4">Period</th>
                      {["Mon","Tue","Wed","Thu","Fri","Sat"].map(d => <th key={d} className="py-2 px-2">{d}</th>)}
                    </tr></thead>
                    <tbody>
                      {[1,2,3,4,5].map(p => (
                        <tr key={p} className="border-t border-slate-100">
                          <td className="py-3 pr-4 font-bold text-slate-700">P{p}</td>
                          {[0,1,2,3,4,5].map(d => (
                            <td key={d} className="py-3 px-2">
                              <div className="px-2 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 text-center">
                                <p className="font-bold">9-B</p>
                                <p className="text-[10px] text-emerald-600">R{200 + p}</p>
                              </div>
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* PERFORMANCE */}
          {activeTab === "performance" && (
            <div className="grid sm:grid-cols-2 gap-4">
              {teachers.map(t => (
                <div key={t.id} className="p-5 rounded-2xl bg-white border border-slate-200">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm">
                      {t.full_name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-slate-900">{t.full_name}</p>
                      <p className="text-xs text-slate-500">{t.designation}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="p-2 rounded-lg bg-emerald-50">
                      <p className="text-lg font-black text-emerald-700">98%</p>
                      <p className="text-[10px] text-emerald-600 font-bold">Attendance</p>
                    </div>
                    <div className="p-2 rounded-lg bg-blue-50">
                      <p className="text-lg font-black text-blue-700">24</p>
                      <p className="text-[10px] text-blue-600 font-bold">Classes/wk</p>
                    </div>
                    <div className="p-2 rounded-lg bg-purple-50">
                      <p className="text-lg font-black text-purple-700">4.8</p>
                      <p className="text-[10px] text-purple-600 font-bold">Rating</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
