"use client";

import { useCampusStore } from "@/context/CampusContext";
import { 
  Bus, MapPin, Calendar, ChevronRight, Zap, BookOpen, Shield, GraduationCap, 
  ClipboardCheck, CreditCard, Bot, FileText, Bell, AlertTriangle, Sparkles,
  CheckCircle2, ArrowUpRight, Clock, Users, ArrowRight, Utensils, FileSpreadsheet,
  UserCheck, FileCheck, Heart, PackageSearch, Trophy, Activity, Compass
} from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import { motion } from "framer-motion";
import Magnet from "@/components/react-bits/Magnet";
import LivingSchoolHeartbeat from "@/components/dashboard/LivingSchoolHeartbeat";

export default function DashboardPage() {
  const { role, telemetry: transitData, feeState } = useCampusStore();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [nextClass, setNextClass] = useState<any>(null);
  const [attendance, setAttendance] = useState<number>(94);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    async function loadData() {
      try {
        const supabase = createBrowserClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        );
        
        const { data: subjectData } = await supabase.from('subjects').select('name').limit(1);
        if (subjectData && subjectData.length > 0) {
          setNextClass({
            name: subjectData[0].name,
            time: "10:45 AM",
            room: "Science Lab 2"
          });
        }
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
      } finally {
        setLoadingStats(false);
      }
    }

    loadData();
  }, [mounted]);

  if (!mounted) return null;

  const quickActionsMap = {
    student: [
      { icon: BookOpen, label: "Study Studio", description: "3 pending tasks", highlight: true, href: "/study" },
      { icon: Bot, label: "OrbAI Studio", description: "Gemini 3.8 reasoning", highlight: false, href: "/ai" },
      { icon: Utensils, label: "Smart Canteen", description: "Zero-cash meal pre-order", highlight: false, href: "/canteen" },
      { icon: Trophy, label: "House Cup", description: "Phoenix is #1 with 1,420 pts", highlight: false, href: "/houses" },
    ],
    teacher: [
      { icon: FileSpreadsheet, label: "AI Exam Maker", description: "CBSE question papers", highlight: true, href: "/exam-maker" },
      { icon: ClipboardCheck, label: "1-Tap Attendance", description: "Class 9B pending", highlight: false, href: "/attendance" },
      { icon: UserCheck, label: "Substitute Cover", description: "Morning period cover", highlight: false, href: "/substitutes" },
      { icon: FileText, label: "Syllabus Progress", description: "Term 2 tracking", highlight: false, href: "/academics" },
    ],
    parent: [
      { icon: CreditCard, label: "Fee Payment", description: "Zero-fee UPI", highlight: true, href: "/fees" },
      { icon: FileCheck, label: "Permission Slips", description: "Field trip consent", highlight: false, href: "/permission-slips" },
      { icon: Utensils, label: "Canteen Wallet", description: "Daily meal allowance", highlight: false, href: "/canteen" },
      { icon: MapPin, label: "Live Bus Tracker", description: "Route 14 Active", highlight: false, href: "/safety" },
    ],
    admin: [
      { icon: UserCheck, label: "Teacher Cover", description: "Substitute allocation", highlight: true, href: "/substitutes" },
      { icon: Heart, label: "Health & Clinic", description: "Sick bay student log", highlight: false, href: "/infirmary" },
      { icon: PackageSearch, label: "Lost & Found", description: "Photo property board", highlight: false, href: "/lost-found" },
      { icon: CreditCard, label: "Fee Ledger", description: "UPI bank reconciliation", highlight: false, href: "/fees" },
    ]
  };

  const actionsToRender = quickActionsMap[role as keyof typeof quickActionsMap] || quickActionsMap.student;

  const roleLabels: Record<string, string> = {
    admin: "School Principal & Admin",
    teacher: "Faculty & Teacher",
    parent: "Parent & Guardian",
    student: "Student"
  };

  const houseData = [
    { name: "Phoenix", points: 1420, color: "#D4AF37", rank: "1st" },
    { name: "Pegasus", points: 1385, color: "#10B981", rank: "2nd" },
    { name: "Orion", points: 1290, color: "#38BDF8", rank: "3rd" },
    { name: "Centaur", points: 1240, color: "#A855F7", rank: "4th" },
  ];

  return (
    <div className="mx-auto max-w-7xl pt-2 space-y-8 pb-24 font-sans">
      
      {/* ========================================================================= */}
      {/* 1. TOP BANNER / GREETING */}
      {/* ========================================================================= */}
      <motion.div 
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.21, 0.47, 0.32, 0.98] }}
        className="flex flex-col sm:flex-row sm:items-end sm:justify-between border-b border-white/[0.08] pb-6 gap-4"
      >
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-orbitus-gold/30 bg-orbitus-gold/10 px-3.5 py-1 text-[11px] font-semibold tracking-widest uppercase text-orbitus-gold mb-3 shadow-[0_0_20px_rgba(212,175,55,0.15)]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>Academic Term 2 • Session Live</span>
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

        {/* Quick Date Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-semibold text-zinc-300 shadow-sm backdrop-blur-xl">
            <Calendar className="h-4 w-4 text-orbitus-gold" />
            <span>Today: {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
          </div>
        </div>
      </motion.div>

      {/* ========================================================================= */}
      {/* 2. LIVING SCHOOL HEARTBEAT (Dynamic Day-in-the-Life Morphing Showcase) */}
      {/* ========================================================================= */}
      <LivingSchoolHeartbeat role={role} />

      {/* ========================================================================= */}
      {/* 3. MAIN DOPPELRAND GRID (Overview Metrics & Quick Access) */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        
        {/* ========================================================================= */}
        {/* CARD 1: OVERVIEW METRICS (7 Columns) */}
        {/* ========================================================================= */}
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
                    <p className="text-xs text-zinc-400">Live attendance and academic schedules</p>
                  </div>
                </div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-orbitus-gold flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Live Sync
                </span>
              </div>

              {/* Role-Specific Metric Content */}
              {role === 'student' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Term Attendance</span>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-5xl font-mono font-medium text-white">{loadingStats ? "--" : attendance}</span>
                      <span className="text-xl font-light text-orbitus-gold">%</span>
                    </div>
                    <div className="mt-3 flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Regular • Above 75% Threshold</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Next Upcoming Class</span>
                    <div className="mt-2">
                      <span className="text-2xl font-semibold tracking-tight text-white block">
                        {nextClass?.name || "Advanced Physics"}
                      </span>
                      <span className="text-xs font-mono text-orbitus-gold font-medium mt-1 block">
                        {nextClass?.time || "10:45 AM"} • {nextClass?.room || "Science Lab 2"}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {role === 'teacher' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Today&apos;s Lectures</span>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-5xl font-mono font-medium text-white">4</span>
                      <span className="text-xl font-light text-orbitus-gold">/ 5 Completed</span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-2">Next: Grade 10-A Physics (02:15 PM)</p>
                  </div>

                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Pending Exam Evaluation</span>
                    <div className="mt-2">
                      <span className="text-2xl font-semibold tracking-tight text-white block">
                        Mid-Term Test Papers
                      </span>
                      <span className="text-xs font-semibold text-amber-400 mt-1 block">
                        28 papers awaiting rubric review
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {role === 'parent' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Ward Attendance</span>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-5xl font-mono font-medium text-white">96.4</span>
                      <span className="text-xl font-light text-orbitus-gold">%</span>
                    </div>
                    <p className="text-xs text-emerald-400 font-semibold mt-2">Present in school today</p>
                  </div>

                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Tuition Fee Status</span>
                    <div className="mt-2">
                      <span className="text-2xl font-semibold tracking-tight text-white block">
                        Term 2 Tuition
                      </span>
                      <span className="text-xs font-semibold text-emerald-400 mt-1 block">
                        Fully Settled • Zero Outstanding
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {role === 'admin' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Total School Attendance</span>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-5xl font-mono font-medium text-white">92.8</span>
                      <span className="text-xl font-light text-orbitus-gold">%</span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-2">1,142 / 1,230 students checked in</p>
                  </div>

                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Bus Fleet Status</span>
                    <div className="mt-2">
                      <span className="text-2xl font-semibold tracking-tight text-white block">
                        8 Routes In Service
                      </span>
                      <span className="text-xs font-semibold text-emerald-400 mt-1 block">
                        All buses running on scheduled time
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Status Ribbon */}
            <div className="mt-8 pt-6 border-t border-white/[0.06] flex items-center justify-between text-xs text-zinc-400">
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Real-time Data Synchronized
              </span>
              <span className="font-mono text-[11px] text-orbitus-gold">Verified</span>
            </div>

          </div>
        </div>

        {/* ========================================================================= */}
        {/* CARD 2: QUICK ACTIONS (5 Columns) */}
        {/* ========================================================================= */}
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

              {/* Actions Grid */}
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
              <span>Shortcuts configured</span>
              <span className="text-orbitus-gold font-semibold">Ready</span>
            </div>

          </div>
        </div>

        {/* ========================================================================= */}
        {/* CARD 3: LIVE SCHOOL BUS TRACKER STRIP (Full 12 Columns) */}
        {/* ========================================================================= */}
        <div className="lg:col-span-12 rounded-[2.5rem] border border-white/[0.08] bg-white/[0.02] p-2 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
          <div className="rounded-[calc(2.5rem-0.5rem)] border border-white/[0.06] bg-[#0A0A0E] p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
            
            <div className="flex items-center gap-4 w-full md:w-auto">
              <div className="h-12 w-12 rounded-2xl bg-orbitus-gold/10 border border-orbitus-gold/25 text-orbitus-gold flex items-center justify-center shrink-0 shadow-[0_0_25px_rgba(212,175,55,0.2)]">
                <Bus className="h-6 w-6" strokeWidth={1.5} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">Route 14 Express Bus</span>
                  <span className="rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Active GPS
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mt-1">
                  Driver: Rajesh Kumar • Bus KA-01-MJ-8821 • Next Stop: Sector 18 Hub
                </p>
              </div>
            </div>

            <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
              <div className="text-left md:text-right">
                <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Speed &amp; Delay</div>
                <div className="text-sm font-bold text-white font-mono">
                  {transitData.speed} km/h • {transitData.delayMinutes > 0 ? `+${transitData.delayMinutes} min` : "On Schedule"}
                </div>
              </div>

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

        {/* ========================================================================= */}
        {/* CARD 4: HOUSE CUP STANDINGS & MERIT SPOTLIGHT (Full 12 Columns) */}
        {/* ========================================================================= */}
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

            {/* 4 Houses Bar */}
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
