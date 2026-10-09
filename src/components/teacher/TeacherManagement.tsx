"use client";

import React, { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useCampusStore } from "@/context/CampusContext";
import {
  Users, Clock, Calendar, BookOpen, ClipboardCheck, Award,
  ChevronRight, Search, Plus, CheckCircle2, XCircle, AlertCircle,
  FileText, ArrowLeft, Timer, BarChart3, UserCheck, Send
} from "lucide-react";
import { PremiumCard } from "@/components/ui/PremiumCard";
import { motion, AnimatePresence } from "framer-motion";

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

type TabId = "directory" | "attendance" | "leaves" | "timetable" | "performance" | "telemetry";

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
    { id: "telemetry", label: "AI Telemetry", icon: <AlertCircle className="w-4 h-4" />, badge: 2 },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.32, 0.72, 0, 1] as const } }
  };

  return (
    <div className="max-w-[1600px] mx-auto space-y-10 p-4 md:p-8 lg:px-12 xl:px-16 animate-in fade-in duration-1000">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200/50 dark:border-white/5 pb-8">
        <div>
          <button onClick={() => setRole("admin")} className="inline-flex items-center gap-1.5 text-xs font-bold text-orbitus-gold hover:text-orbitus-gold/80 mb-4 transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Command Center
          </button>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-zinc-950 dark:text-white">Teacher & Staff Management</h1>
          <p className="mt-2 text-base text-zinc-500 dark:text-white/50">{teachers.length} staff members · {pendingLeaves.length} pending leave requests</p>
        </div>
        <button className="group px-5 py-3 rounded-full bg-zinc-950 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-zinc-950 text-sm font-bold flex items-center gap-2 transition-all active:scale-95 shadow-[0_0_20px_rgba(0,0,0,0.1)] dark:shadow-[0_0_20px_rgba(255,255,255,0.1)]">
          <Plus className="w-4 h-4 transition-transform group-hover:rotate-90" /> Add Staff Member
        </button>
      </div>

      {/* Tab Switcher */}
      <div className="flex items-center gap-2 p-1.5 bg-zinc-100/50 dark:bg-white/5 rounded-full overflow-x-auto hide-scrollbar ring-1 ring-zinc-200/50 dark:ring-white/10 w-fit">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all duration-500 ${activeTab === t.id ? "bg-white text-zinc-950 dark:bg-white/10 dark:text-white shadow-sm ring-1 ring-black/5 dark:ring-white/10" : "text-zinc-500 dark:text-white/50 hover:text-zinc-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/5"}`}>
            {t.icon} {t.label}
            {t.badge && <span className="ml-1.5 px-2 py-0.5 rounded-full bg-orbitus-gold text-white dark:text-zinc-950 text-[10px] font-black">{t.badge}</span>}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {loading ? (
        <div className="flex items-center justify-center py-32"><div className="w-10 h-10 border-4 border-zinc-200 dark:border-white/10 border-t-zinc-950 dark:border-t-white rounded-full animate-spin" /></div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            variants={containerVariants}
            initial="hidden"
            animate="show"
            exit={{ opacity: 0, y: -20, transition: { duration: 0.3 } }}
            className="w-full"
          >
            {/* DIRECTORY */}
            {activeTab === "directory" && (
              <div className="space-y-6">
                <div className="relative max-w-xl">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-white/40" />
                  <input type="text" placeholder="Search by name or designation..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-zinc-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02] text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orbitus-gold/50 focus:border-orbitus-gold transition-all" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filtered.map(t => (
                    <PremiumCard key={t.id} variants={itemVariants} className="hover:-translate-y-1 cursor-pointer">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-[1.25rem] bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white flex items-center justify-center font-bold text-lg">
                          {t.full_name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-base text-zinc-950 dark:text-white">{t.full_name}</p>
                          <p className="text-xs font-medium text-zinc-500 dark:text-white/50">{t.designation} · {t.email}</p>
                        </div>
                      </div>
                      <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-white/5 flex items-center justify-between">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${t.is_active ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" : "bg-zinc-100 dark:bg-white/5 text-zinc-500 dark:text-white/40"}`}>
                          {t.is_active ? "Active" : "Inactive"}
                        </span>
                        <ChevronRight className="w-4 h-4 text-zinc-300 dark:text-white/20 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </PremiumCard>
                  ))}
                </div>
              </div>
            )}

            {/* STAFF ATTENDANCE */}
            {activeTab === "attendance" && (
              <div className="space-y-8">
                <div className="grid sm:grid-cols-3 gap-6">
                  <PremiumCard variants={itemVariants} innerClassName="p-8">
                    <p className="text-4xl font-black tracking-tighter text-emerald-700 dark:text-emerald-400">{teachers.length}</p>
                    <p className="text-sm font-bold text-zinc-500 dark:text-white/50 mt-2 uppercase tracking-wide">Present Today</p>
                  </PremiumCard>
                  <PremiumCard variants={itemVariants} innerClassName="p-8">
                    <p className="text-4xl font-black tracking-tighter text-amber-700 dark:text-amber-400">{pendingLeaves.length}</p>
                    <p className="text-sm font-bold text-zinc-500 dark:text-white/50 mt-2 uppercase tracking-wide">On Leave</p>
                  </PremiumCard>
                  <PremiumCard variants={itemVariants} innerClassName="p-8">
                    <p className="text-4xl font-black tracking-tighter text-zinc-950 dark:text-white">07:42 AM</p>
                    <p className="text-sm font-bold text-zinc-500 dark:text-white/50 mt-2 uppercase tracking-wide">Avg. Punch-In Time</p>
                  </PremiumCard>
                </div>
                <PremiumCard variants={itemVariants}>
                  <div className="overflow-x-auto rounded-[1.25rem] border border-zinc-200 dark:border-white/10">
                    <table className="w-full text-sm">
                      <thead><tr className="bg-zinc-50 dark:bg-white/[0.02] text-left text-xs font-semibold text-zinc-500 dark:text-white/50 uppercase tracking-wider">
                        <th className="px-6 py-4">Staff</th><th className="px-6 py-4">Punch In</th><th className="px-6 py-4">Status</th>
                      </tr></thead>
                      <tbody className="divide-y divide-zinc-200 dark:divide-white/5 bg-white dark:bg-transparent">
                        {teachers.map((t, i) => (
                          <tr key={t.id} className="hover:bg-zinc-50/50 dark:hover:bg-white/[0.01] transition-colors">
                            <td className="px-6 py-4 font-semibold text-zinc-950 dark:text-white">{t.full_name}</td>
                            <td className="px-6 py-4 text-zinc-500 dark:text-white/60 font-medium">{`07:${30 + i * 4} AM`}</td>
                            <td className="px-6 py-4"><span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold uppercase tracking-widest">Present</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </PremiumCard>
              </div>
            )}

            {/* LEAVE MANAGEMENT */}
            {activeTab === "leaves" && (
              <div className="space-y-6">
                {leaves.map(l => (
                  <PremiumCard key={l.id} variants={itemVariants} className="group">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                      <div>
                        <div className="flex items-center gap-3">
                          <p className="font-bold text-lg text-zinc-950 dark:text-white">{l.user?.full_name || "Staff Member"}</p>
                          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                            l.status === "pending" ? "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-400" : l.status === "approved" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-400" : "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-400"
                          }`}>{l.status}</span>
                        </div>
                        <p className="text-sm font-medium text-zinc-500 dark:text-white/50 mt-2">{l.leave_type.charAt(0).toUpperCase() + l.leave_type.slice(1)} Leave · {l.start_date} to {l.end_date}</p>
                        {l.reason && <p className="text-sm text-zinc-600 dark:text-white/70 mt-3 bg-zinc-50 dark:bg-white/5 border border-zinc-100 dark:border-white/10 p-3 rounded-xl">{l.reason}</p>}
                      </div>
                      {l.status === "pending" && (
                        <div className="flex gap-3 shrink-0 w-full sm:w-auto">
                          <button className="flex-1 sm:flex-none flex items-center justify-center p-3 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:hover:bg-emerald-500/20 transition-all active:scale-95"><CheckCircle2 className="w-5 h-5" /></button>
                          <button className="flex-1 sm:flex-none flex items-center justify-center p-3 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-400 dark:hover:bg-rose-500/20 transition-all active:scale-95"><XCircle className="w-5 h-5" /></button>
                        </div>
                      )}
                    </div>
                  </PremiumCard>
                ))}
                {leaves.length === 0 && (
                  <div className="text-center py-20 text-zinc-400 dark:text-white/30">
                    <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" strokeWidth={1.5} />
                    <p className="font-semibold text-lg">No leave requests</p>
                  </div>
                )}
              </div>
            )}

            {/* MASTER TIMETABLE */}
            {activeTab === "timetable" && (
              <PremiumCard variants={itemVariants}>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                  <h3 className="font-black text-xl tracking-tight text-zinc-950 dark:text-white">Weekly Timetable Overview</h3>
                  <select className="text-sm font-medium border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 text-zinc-900 dark:text-white rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-orbitus-gold/50 focus:border-orbitus-gold">
                    <option>All Teachers</option>
                    {teachers.map(t => <option key={t.id}>{t.full_name}</option>)}
                  </select>
                </div>
                <div className="overflow-x-auto rounded-[1.25rem] border border-zinc-200 dark:border-white/10">
                  <table className="w-full text-xs">
                    <thead><tr className="bg-zinc-50 dark:bg-white/[0.02] text-left text-zinc-500 dark:text-white/50 uppercase tracking-widest font-semibold border-b border-zinc-200 dark:border-white/10">
                      <th className="py-4 px-6 border-r border-zinc-200 dark:border-white/10">Period</th>
                      {["Mon","Tue","Wed","Thu","Fri","Sat"].map(d => <th key={d} className="py-4 px-4 text-center">{d}</th>)}
                    </tr></thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-white/5 bg-white dark:bg-transparent">
                      {[1,2,3,4,5].map(p => (
                        <tr key={p} className="hover:bg-zinc-50/50 dark:hover:bg-white/[0.01]">
                          <td className="py-4 px-6 font-bold text-zinc-900 dark:text-white border-r border-zinc-200 dark:border-white/10">P{p}</td>
                          {[0,1,2,3,4,5].map(d => (
                            <td key={d} className="py-3 px-3">
                              <div className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-center transition-transform hover:scale-105 cursor-pointer">
                                <p className="font-bold text-zinc-900 dark:text-white">9-B</p>
                                <p className="text-[10px] font-semibold text-zinc-500 dark:text-white/50 mt-0.5">R{200 + p}</p>
                              </div>
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </PremiumCard>
            )}

            {/* PERFORMANCE */}
            {activeTab === "performance" && (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {teachers.map(t => (
                  <PremiumCard key={t.id} variants={itemVariants} className="hover:-translate-y-1">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-12 h-12 rounded-[1.25rem] bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 text-indigo-700 dark:text-indigo-400 flex items-center justify-center font-bold text-sm">
                        {t.full_name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                      </div>
                      <div>
                        <p className="font-bold text-base text-zinc-950 dark:text-white tracking-tight">{t.full_name}</p>
                        <p className="text-xs font-medium text-zinc-500 dark:text-white/50">{t.designation}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20">
                        <p className="text-lg font-black text-emerald-700 dark:text-emerald-400 tracking-tighter">98%</p>
                        <p className="text-[9px] text-emerald-600 dark:text-emerald-500 font-bold uppercase tracking-widest mt-1">Attend</p>
                      </div>
                      <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20">
                        <p className="text-lg font-black text-blue-700 dark:text-blue-400 tracking-tighter">24</p>
                        <p className="text-[9px] text-blue-600 dark:text-blue-500 font-bold uppercase tracking-widest mt-1">Classes</p>
                      </div>
                      <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-500/10 border border-purple-100 dark:border-purple-500/20">
                        <p className="text-lg font-black text-purple-700 dark:text-purple-400 tracking-tighter">4.8</p>
                        <p className="text-[9px] text-purple-600 dark:text-purple-500 font-bold uppercase tracking-widest mt-1">Rating</p>
                      </div>
                    </div>
                  </PremiumCard>
                ))}
              </div>
            )}

            {/* AI TELEMETRY */}
            {activeTab === "telemetry" && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row gap-6">
                  <PremiumCard variants={itemVariants} className="flex-1 border-rose-200 dark:border-rose-500/20">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400">
                        <AlertCircle className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-zinc-950 dark:text-white">High Risk Students</h3>
                        <p className="text-xs text-zinc-500 dark:text-white/50">Predicted failing grade based on telemetry</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-4 rounded-xl border border-rose-100 dark:border-rose-500/10 bg-rose-50/50 dark:bg-rose-500/5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-rose-200 dark:bg-rose-500/20 flex items-center justify-center text-rose-800 dark:text-rose-300 font-bold text-xs">AS</div>
                          <div>
                            <p className="font-bold text-sm text-zinc-950 dark:text-white">Aryan Sharma</p>
                            <p className="text-[10px] text-zinc-500 dark:text-white/50">Grade 9B</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-bold text-rose-600 dark:text-rose-400">88% Drop Risk</p>
                          <p className="text-[10px] text-zinc-500 dark:text-white/50">Low Attendance, 3 Missed Assigns</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between p-4 rounded-xl border border-rose-100 dark:border-rose-500/10 bg-rose-50/50 dark:bg-rose-500/5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-rose-200 dark:bg-rose-500/20 flex items-center justify-center text-rose-800 dark:text-rose-300 font-bold text-xs">NK</div>
                          <div>
                            <p className="font-bold text-sm text-zinc-950 dark:text-white">Neha Kapoor</p>
                            <p className="text-[10px] text-zinc-500 dark:text-white/50">Grade 10A</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-bold text-rose-600 dark:text-rose-400">75% Drop Risk</p>
                          <p className="text-[10px] text-zinc-500 dark:text-white/50">Failed last 2 quizzes</p>
                        </div>
                      </div>
                    </div>
                  </PremiumCard>
                  
                  <PremiumCard variants={itemVariants} className="flex-1 border-orbitus-gold/20">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-orbitus-gold/10 text-orbitus-gold">
                        <BookOpen className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-zinc-950 dark:text-white">AI Learning Paths Generated</h3>
                        <p className="text-xs text-zinc-500 dark:text-white/50">Automated interventions running</p>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="p-4 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5">
                        <p className="text-sm text-zinc-600 dark:text-white/70 mb-2">
                          <span className="font-bold text-zinc-950 dark:text-white">Orbitus AI</span> dispatched custom practice sheets to <strong>14 students</strong> who struggled with Thermodynamics.
                        </p>
                        <button className="text-xs font-bold text-orbitus-gold hover:underline">View Sent Materials →</button>
                      </div>
                    </div>
                  </PremiumCard>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
