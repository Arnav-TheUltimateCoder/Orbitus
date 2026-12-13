"use client";

import { useCampusStore } from "@/context/CampusContext";
import { isDevMode } from "@/lib/auth";
import {
  Bus, MapPin, Calendar, ChevronRight, Zap, BookOpen, Shield,
  ClipboardCheck, CreditCard, Bot, FileText,
  CheckCircle2, ArrowUpRight, ArrowRight, Utensils, FileSpreadsheet,
  UserCheck, FileCheck, Heart, PackageSearch, Trophy, Users, Receipt
} from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Magnet from "@/components/react-bits/Magnet";
import LivingSchoolHeartbeat from "@/components/dashboard/LivingSchoolHeartbeat";

interface DashboardSummary {
  totalStudents: number;
  presentToday: number;
  markedToday: number;
  attendanceRate: number;
  activeRoutes: number;
  noticesCount: number;
  unpaidFeesCount: number;
  unpaidFeesTotal: number;
  nextSubject: string | null;
}

export default function DashboardPage() {
  const { role, schoolId, currentSchool } = useCampusStore();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    let active = true;

    async function loadData() {
      try {
        const res = await fetch("/api/dashboard/summary");
        if (res.ok && active) {
          const data = await res.json();
          setSummary({
            totalStudents: Number(data.totalStudents || 0),
            presentToday: Number(data.presentToday || 0),
            markedToday: Number(data.markedToday || 0),
            attendanceRate: Number(data.attendanceRate || 0),
            activeRoutes: Number(data.activeRoutes || 0),
            noticesCount: Number(data.noticesCount || 0),
            unpaidFeesCount: Number(data.unpaidFeesCount || 0),
            unpaidFeesTotal: Number(data.unpaidFeesTotal || 0),
            nextSubject: data.nextSubject || null,
          });
        }
      } catch (err) {
        console.error("Failed to fetch dashboard summary:", err);
      } finally {
        if (active) setLoadingStats(false);
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, [mounted, schoolId]);

  if (!mounted) return null;

  const devFallback = isDevMode() && !summary;

  const quickActionsMap = {
    student: [
      { icon: BookOpen, label: "Study Studio", description: "Lessons & quizzes", highlight: true, href: "/study" },
      { icon: Bot, label: "OrbAI Studio", description: "Guided study help", highlight: false, href: "/ai" },
      { icon: Utensils, label: "Smart Canteen", description: "Zero-cash meal pre-order", highlight: false, href: "/canteen" },
      { icon: Trophy, label: "House Cup", description: "School house standings", highlight: false, href: "/houses" },
    ],
    teacher: [
      { icon: FileSpreadsheet, label: "AI Exam Maker", description: "Question paper builder", highlight: true, href: "/exam-maker" },
      { icon: ClipboardCheck, label: "1-Tap Attendance", description: "Mark daily roll call", highlight: false, href: "/attendance" },
      { icon: UserCheck, label: "Substitute Cover", description: "Period cover ledger", highlight: false, href: "/substitutes" },
      { icon: FileText, label: "Syllabus Progress", description: "Term lesson tracking", highlight: false, href: "/academics" },
    ],
    parent: [
      { icon: CreditCard, label: "Fee Payment", description: "Zero-fee UPI invoices", highlight: true, href: "/fees" },
      { icon: FileCheck, label: "Permission Slips", description: "Consent approvals", highlight: false, href: "/permission-slips" },
      { icon: Utensils, label: "Canteen Wallet", description: "Daily meal allowance", highlight: false, href: "/canteen" },
      { icon: MapPin, label: "Live Bus Tracker", description: "Transit status & route", highlight: false, href: "/safety" },
    ],
    admin: [
      { icon: Users, label: "Student Directory", description: "Admissions & transfers", highlight: true, href: "/students" },
      { icon: UserCheck, label: "Teacher Cover", description: "Substitute allocation", highlight: false, href: "/substitutes" },
      { icon: Heart, label: "Health & Clinic", description: "Sick bay student log", highlight: false, href: "/infirmary" },
      { icon: CreditCard, label: "Accounting & Fees", description: "Invoices & expenses", highlight: false, href: "/accounting" },
    ],
    receptionist: [
      { icon: Shield, label: "Front Desk Hub", description: "Visitors & gates", highlight: true, href: "/visitors" },
      { icon: Calendar, label: "Appointments", description: "Parent meetings", highlight: false, href: "/appointments" },
      { icon: Users, label: "Student Lookup", description: "Enrolled student roster", highlight: false, href: "/students" },
      { icon: PackageSearch, label: "Operations Desk", description: "Daily reception tools", highlight: false, href: "/workspace" },
    ],
    admissions_officer: [
      { icon: Users, label: "New Admissions", description: "Single & CSV onboarding", highlight: true, href: "/students" },
      { icon: FileText, label: "School Directory", description: "Students & batch roster", highlight: false, href: "/directory?tab=students" },
      { icon: Calendar, label: "Campus Visits", description: "Scheduled parent tours", highlight: false, href: "/appointments" },
      { icon: ClipboardCheck, label: "Notices", description: "Publish announcements", highlight: false, href: "/notices" },
    ],
    accountant: [
      { icon: Receipt, label: "Accounting Ledger", description: "Payments & expenses", highlight: true, href: "/accounting" },
      { icon: CreditCard, label: "Fee Invoices", description: "Student billing & UPI", highlight: false, href: "/fees" },
      { icon: Users, label: "Student Directory", description: "Verify fee status", highlight: false, href: "/directory?tab=students" },
      { icon: FileText, label: "Notices", description: "Billing announcements", highlight: false, href: "/notices" },
    ],
    driver: [
      { icon: Bus, label: "Fleet & Safety", description: "Live route dispatch", highlight: true, href: "/safety" },
      { icon: ClipboardCheck, label: "Notices", description: "School updates", highlight: false, href: "/notices" },
    ],
  };

  const actionsToRender = quickActionsMap[role as keyof typeof quickActionsMap] || quickActionsMap.student;

  const roleLabels: Record<string, string> = {
    admin: "School Principal & Admin",
    teacher: "Faculty & Teacher",
    parent: "Parent & Guardian",
    student: "Student",
    receptionist: "Front Desk & Reception",
    admissions_officer: "Admissions Desk",
    accountant: "Finance & Accounts",
    driver: "Transit Driver",
  };

  const houseData = [
    { name: "Phoenix", points: 1420, color: "#D4AF37", rank: "1st" },
    { name: "Pegasus", points: 1385, color: "#10B981", rank: "2nd" },
    { name: "Orion", points: 1290, color: "#38BDF8", rank: "3rd" },
    { name: "Centaur", points: 1240, color: "#A855F7", rank: "4th" },
  ];

  const attendancePct = summary
    ? summary.markedToday > 0
      ? summary.attendanceRate
      : summary.totalStudents > 0
      ? 100
      : 0
    : devFallback
    ? 94
    : 0;

  return (
    <div className="mx-auto max-w-7xl pt-2 space-y-8 pb-24 font-sans">
      {/* 1. TOP BANNER / GREETING */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.21, 0.47, 0.32, 0.98] }}
        className="flex flex-col sm:flex-row sm:items-end sm:justify-between border-b border-white/[0.08] pb-6 gap-4"
      >
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-orbitus-gold/30 bg-orbitus-gold/10 px-3.5 py-1 text-[11px] font-semibold tracking-widest uppercase text-orbitus-gold mb-3 shadow-[0_0_20px_rgba(212,175,55,0.15)]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>{currentSchool.name} • Session 2026-27</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight text-white leading-[0.95]">
            Welcome back, <br className="hidden sm:inline" />
            <span className="italic font-serif font-light text-orbitus-gold">
              {roleLabels[role] || "School User"}.
            </span>
          </h1>
          <p className="mt-3 text-sm text-zinc-400 max-w-xl leading-relaxed">
            Here is your daily school overview, attendance summary, and direct action items.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-semibold text-zinc-300 shadow-sm backdrop-blur-xl">
            <Calendar className="h-4 w-4 text-orbitus-gold" />
            <span>Today: {new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</span>
          </div>
        </div>
      </motion.div>

      {/* 2. LIVING SCHOOL HEARTBEAT */}
      <LivingSchoolHeartbeat role={role} />

      {/* 3. MAIN DOPPELRAND GRID */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* CARD 1: OVERVIEW METRICS */}
        <div className="lg:col-span-7 rounded-[2.5rem] border border-white/[0.08] bg-white/[0.02] p-2 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
          <div className="h-full rounded-[calc(2.5rem-0.5rem)] border border-white/[0.06] bg-[#0A0A0E] p-8 sm:p-10 flex flex-col justify-between shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
            <div>
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-6 mb-8">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-2xl bg-orbitus-gold/10 text-orbitus-gold border border-orbitus-gold/25 flex items-center justify-center shadow-[0_0_20px_rgba(212,175,55,0.2)]">
                    <Zap className="h-5 w-5" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-white">Daily School Summary</h2>
                    <p className="text-xs text-zinc-400">Live attendance and academic records</p>
                  </div>
                </div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-orbitus-gold flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Live Sync
                </span>
              </div>

              {role === "student" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">School Attendance</span>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-5xl font-mono font-medium text-white">{loadingStats ? "--" : attendancePct}</span>
                      <span className="text-xl font-light text-orbitus-gold">%</span>
                    </div>
                    <div className="mt-3 flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{summary?.markedToday ? `${summary.presentToday} / ${summary.markedToday} marked today` : "Attendance record synced"}</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Active Subject</span>
                    <div className="mt-2">
                      <span className="text-2xl font-semibold tracking-tight text-white block">
                        {summary?.nextSubject || (devFallback ? "Physics" : "Academic Schedule")}
                      </span>
                      <span className="text-xs font-mono text-orbitus-gold font-medium mt-1 block">
                        {summary?.noticesCount ?? 0} active school notices
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {role === "teacher" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Roll Call Coverage</span>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-5xl font-mono font-medium text-white">{loadingStats ? "--" : (summary?.markedToday ?? 0)}</span>
                      <span className="text-xl font-light text-orbitus-gold">/ {summary?.totalStudents ?? 0} students</span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-2">Next subject: {summary?.nextSubject || "Check timetable"}</p>
                  </div>

                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">School Notices</span>
                    <div className="mt-2">
                      <span className="text-2xl font-semibold tracking-tight text-white block">
                        {summary?.noticesCount ?? 0} Published
                      </span>
                      <span className="text-xs font-semibold text-emerald-400 mt-1 block">
                        Ready for daily instruction
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {role === "parent" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Attendance Rate</span>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-5xl font-mono font-medium text-white">{loadingStats ? "--" : attendancePct}</span>
                      <span className="text-xl font-light text-orbitus-gold">%</span>
                    </div>
                    <p className="text-xs text-emerald-400 font-semibold mt-2">
                      {summary?.markedToday ? `${summary.presentToday} marked present today` : "Updated from daily roll call"}
                    </p>
                  </div>

                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Tuition Fee Status</span>
                    <div className="mt-2">
                      <span className="text-2xl font-semibold tracking-tight text-white block">
                        {summary && summary.unpaidFeesCount > 0 ? `₹${summary.unpaidFeesTotal.toLocaleString("en-IN")} Due` : "All Settled"}
                      </span>
                      <span className={`text-xs font-semibold mt-1 block ${summary && summary.unpaidFeesCount > 0 ? "text-amber-400" : "text-emerald-400"}`}>
                        {summary && summary.unpaidFeesCount > 0
                          ? `${summary.unpaidFeesCount} pending invoice(s)`
                          : "Zero pending invoices"}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {(role === "admin" || role === "receptionist" || role === "admissions_officer" || role === "accountant" || role === "driver") && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                      {role === "accountant" ? "Pending Invoices" : "Enrolled Students & Attendance"}
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-5xl font-mono font-medium text-white">
                        {loadingStats
                          ? "--"
                          : role === "accountant"
                          ? summary?.unpaidFeesCount ?? 0
                          : summary?.totalStudents ?? 0}
                      </span>
                      <span className="text-xl font-light text-orbitus-gold">
                        {role === "accountant" ? "open" : "active"}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-2">
                      {role === "accountant"
                        ? `₹${(summary?.unpaidFeesTotal ?? 0).toLocaleString("en-IN")} receivable total`
                        : `${summary?.presentToday ?? 0} present • ${attendancePct}% attendance`}
                    </p>
                  </div>

                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Operations &amp; Transit</span>
                    <div className="mt-2">
                      <span className="text-2xl font-semibold tracking-tight text-white block">
                        {summary?.activeRoutes ?? 0} Active Bus Routes
                      </span>
                      <span className="text-xs font-semibold text-emerald-400 mt-1 block">
                        {summary?.noticesCount ?? 0} published school notices
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-8 pt-6 border-t border-white/[0.06] flex items-center justify-between text-xs text-zinc-400">
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Live Database Synchronized
              </span>
              <span className="font-mono text-[11px] text-orbitus-gold">Verified</span>
            </div>
          </div>
        </div>

        {/* CARD 2: QUICK ACTIONS */}
        <div className="lg:col-span-5 rounded-[2.5rem] border border-white/[0.08] bg-white/[0.02] p-2 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
          <div className="h-full rounded-[calc(2.5rem-0.5rem)] border border-white/[0.06] bg-[#0A0A0E] p-8 sm:p-10 flex flex-col justify-between shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
            <div>
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-6 mb-6">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-2xl bg-orbitus-gold/10 text-orbitus-gold border border-orbitus-gold/25 flex items-center justify-center shadow-[0_0_20px_rgba(212,175,55,0.2)]">
                    <Shield className="h-5 w-5" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-white">Quick Access</h2>
                    <p className="text-xs text-zinc-400">1-tap shortcut portals</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {actionsToRender.map((action, idx) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={idx}
                      onClick={() => router.push(action.href)}
                      className={`group relative flex flex-col justify-between p-4 rounded-2xl border text-left transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] ${
                        action.highlight
                          ? "bg-orbitus-gold/10 border-orbitus-gold/30 hover:border-orbitus-gold/60 text-white shadow-[0_0_25px_rgba(212,175,55,0.12)]"
                          : "bg-white/[0.03] border-white/10 hover:border-orbitus-gold/30 hover:bg-white/[0.06] text-white"
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-3">
                        <div className="h-8 w-8 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-orbitus-gold shadow-sm">
                          <Icon className="h-4 w-4" strokeWidth={1.5} />
                        </div>
                        <ChevronRight className="h-4 w-4 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:text-orbitus-gold" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">{action.label}</div>
                        <div className="text-[10px] text-zinc-400 font-medium mt-0.5">{action.description}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs text-zinc-400">
              <span>Role workspace configured</span>
              <span className="text-orbitus-gold font-semibold">Ready</span>
            </div>
          </div>
        </div>

        {/* CARD 3: TRANSIT STRIP */}
        <div className="lg:col-span-12 rounded-[2.5rem] border border-white/[0.08] bg-white/[0.02] p-2 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
          <div className="rounded-[calc(2.5rem-0.5rem)] border border-white/[0.06] bg-[#0A0A0E] p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
            <div className="flex items-center gap-4 w-full md:w-auto">
              <div className="h-12 w-12 rounded-2xl bg-orbitus-gold/10 border border-orbitus-gold/25 text-orbitus-gold flex items-center justify-center shrink-0 shadow-[0_0_25px_rgba(212,175,55,0.2)]">
                <Bus className="h-6 w-6" strokeWidth={1.5} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">School Transport Fleet</span>
                  <span className="rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> {summary?.activeRoutes ?? 0} Active Routes
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mt-1">
                  Monitor live route dispatch and emergency safety controls for {currentSchool.name}.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
              <Magnet magnetStrength={0.25}>
                <button
                  onClick={() => router.push("/safety")}
                  className="group flex items-center gap-3 rounded-full bg-white text-zinc-950 pl-5 pr-2 py-2 text-xs font-bold uppercase tracking-wider hover:bg-orbitus-gold hover:text-black active:scale-95 transition-all shadow-[0_0_25px_rgba(255,255,255,0.15)]"
                >
                  <span>Open Live Map</span>
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-950 text-white transition-transform duration-300 group-hover:translate-x-0.5">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </button>
              </Magnet>
            </div>
          </div>
        </div>

        {/* CARD 4: HOUSE CUP STANDINGS */}
        <div className="lg:col-span-12 rounded-[2.5rem] border border-white/[0.08] bg-white/[0.02] p-2 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
          <div className="rounded-[calc(2.5rem-0.5rem)] border border-white/[0.06] bg-[#0A0A0E] p-6 sm:p-8 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-white/[0.06] mb-6 gap-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-orbitus-gold/10 text-orbitus-gold border border-orbitus-gold/25 flex items-center justify-center shadow-[0_0_20px_rgba(212,175,55,0.2)]">
                  <Trophy className="h-5 w-5" strokeWidth={1.5} />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white">Annual School House Cup</h2>
                  <p className="text-xs text-zinc-400">Merit points, sports meets, and academic honors</p>
                </div>
              </div>

              <button
                onClick={() => router.push("/houses")}
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orbitus-gold hover:underline"
              >
                <span>View Full Leaderboard</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {houseData.map((h, i) => (
                <div
                  key={i}
                  onClick={() => router.push("/houses")}
                  className="p-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] transition-all cursor-pointer flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-xl flex items-center justify-center font-mono font-bold text-xs" style={{ backgroundColor: `${h.color}20`, color: h.color }}>
                      {h.rank}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">{h.name} House</div>
                      <div className="text-[10px] text-zinc-400">Rank {h.rank}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-base font-bold text-white">{h.points}</span>
                    <span className="text-[10px] font-mono text-zinc-400 ml-1">pts</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
