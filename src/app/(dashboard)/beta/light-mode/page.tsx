"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sparkles, ArrowUpRight, Shield, BookOpen, Users, Clock3, Calendar, 
  CheckCircle2, Bus, MapPin, Zap, ChevronRight, Copy, Check, 
  Maximize2, Minimize2, Layers, Compass, Palette, Bell, FileText, ArrowRight
} from "lucide-react";
import { OrbitusAnimatedLogo } from "@/components/ui/OrbitusAnimatedLogo";
import { OrbitusLogo } from "@/components/ui/OrbitusLogo";

export default function BetaLightModePage() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "landing" | "anatomy">("dashboard");
  const [isCopied, setIsCopied] = useState(false);
  const [submittedTasks, setSubmittedTasks] = useState<Record<string, boolean>>({});

  const copyTokens = () => {
    const tokens = `/* Orbitus Light Mode Luxury Design Tokens */
:root {
  --canvas-bg: #FAFBFD;
  --surface-outer: rgba(0, 0, 0, 0.02);
  --surface-inner: #FFFFFF;
  --hairline-outer: rgba(0, 0, 0, 0.05);
  --hairline-inner: rgba(0, 0, 0, 0.035);
  --gold-burnished: #946E1E;
  --gold-champagne: #FDF8ED;
  --gold-glow: rgba(212, 175, 55, 0.15);
  --text-primary: #09090B;
  --text-muted: #71717A;
  --shadow-diffused: 0 1px 3px rgba(0,0,0,0.02), 0 16px 36px -4px rgba(0,0,0,0.04);
  --shadow-specular: inset 0 1px 0 rgba(255, 255, 255, 0.95);
}`;
    navigator.clipboard.writeText(tokens);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const toggleTask = (id: string) => {
    setSubmittedTasks(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="w-full space-y-8 pb-32 pt-2">
      {/* Top Banner / Sandbox Navigation */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-200/80 dark:border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-2.5 w-2.5 rounded-full bg-amber-500 animate-pulse shadow-[0_0_10px_rgba(245,158,11,0.8)]" />
            <span className="text-[11px] font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              Isolated Sandbox • /beta/light-mode
            </span>
          </div>
          <h1 className="mt-2 text-3xl font-medium tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
            Orbitus Light Mode <span className="italic text-[#946E1E] dark:text-orbitus-gold">Awwwards-Tier Blueprint</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Zero impact on production dark UI. Built with machined double-bezel cards, diffused ambient lighting, and burnished gold alchemy.
          </p>
        </div>

        {/* View Switcher Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={copyTokens}
            className="flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-white/5 px-3.5 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-200 shadow-sm transition-all hover:bg-zinc-50 dark:hover:bg-white/10"
          >
            {isCopied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{isCopied ? "Tokens Copied" : "Copy CSS Spec"}</span>
          </button>

          <div className="flex rounded-xl bg-zinc-100 dark:bg-white/10 p-1 border border-zinc-200/80 dark:border-white/10">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                activeTab === "dashboard"
                  ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Dashboard Hub</span>
            </button>
            <button
              onClick={() => setActiveTab("landing")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                activeTab === "landing"
                  ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Hero Landing</span>
            </button>
            <button
              onClick={() => setActiveTab("anatomy")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                activeTab === "anatomy"
                  ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              }`}
            >
              <Palette className="h-3.5 w-3.5" />
              <span>Tokens & Anatomy</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Preview Container - Explicitly Forced into Light Mode Canvas */}
      <div className="relative rounded-[2.5rem] border border-zinc-200/90 bg-[#FAFBFD] p-4 sm:p-8 md:p-12 text-zinc-900 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.06)] overflow-hidden font-sans">
        
        {/* Ambient Warm Atmosphere Orbs */}
        <div className="pointer-events-none absolute -top-[15%] left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full bg-amber-100/35 blur-[120px]" />
        <div className="pointer-events-none absolute -bottom-[10%] right-0 w-[550px] h-[550px] rounded-full bg-orange-50/40 blur-[130px]" />
        <div className="pointer-events-none absolute top-1/3 -left-20 w-[400px] h-[400px] rounded-full bg-sky-50/60 blur-[100px]" />

        {/* Fine Architectural Grid Pattern Overlay */}
        <div 
          className="pointer-events-none absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage: `linear-gradient(to right, #000000 1px, transparent 1px), linear-gradient(to bottom, #000000 1px, transparent 1px)`,
            backgroundSize: '4rem 4rem',
            maskImage: 'radial-gradient(ellipse 80% 60% at 50% 10%, black 20%, transparent 100%)',
            WebkitMaskImage: 'radial-gradient(ellipse 80% 60% at 50% 10%, black 20%, transparent 100%)'
          }}
        />

        <div className="relative z-10">
          <AnimatePresence mode="wait">
            
            {/* ========================================================================= */}
            {/* VIEW 1: DASHBOARD BENTO EXPERIENCE */}
            {/* ========================================================================= */}
            {activeTab === "dashboard" && (
              <motion.div
                key="dashboard-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1] }}
                className="space-y-8"
              >
                {/* Dashboard Sub-Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-amber-600/20 bg-[#FDF8ED] px-3 py-1 text-[11px] font-semibold tracking-wider uppercase text-[#946E1E] mb-2 shadow-[0_2px_8px_rgba(212,175,55,0.08)]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#946E1E] animate-ping" />
                      Academic Term 2 • Active Session
                    </div>
                    <h2 className="text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
                      Good morning, <span className="italic font-serif font-normal text-zinc-600">Arnav</span>
                    </h2>
                    <p className="text-sm text-zinc-500 mt-1">Here is your campus pulse and transit telemetry for today.</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 rounded-full border border-black/[0.06] bg-white/80 px-4 py-2 text-xs font-medium text-zinc-700 backdrop-blur-md shadow-sm">
                      <Clock3 className="h-3.5 w-3.5 text-[#946E1E]" />
                      <span>Next Period: <strong className="text-zinc-900 font-semibold">Adv. Physics</strong> (10:15 AM)</span>
                    </div>
                  </div>
                </div>

                {/* The Master Bento Grid */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  
                  {/* CARD 1: LIVE TRANSIT TELEMETRY (Double-Bezel Hardware Frame) */}
                  <div className="md:col-span-8 rounded-[2.25rem] border border-black/[0.04] bg-black/[0.015] p-2 backdrop-blur-3xl shadow-[0_16px_40px_-12px_rgba(0,0,0,0.04)]">
                    <div className="h-full rounded-[calc(2.25rem-0.5rem)] border border-black/[0.03] bg-white/90 p-7 shadow-[inset_0_1px_0_rgba(255,255,255,1),0_1px_3px_rgba(0,0,0,0.02)] flex flex-col justify-between">
                      
                      <div className="flex items-start justify-between pb-6 border-b border-zinc-100">
                        <div className="flex items-center gap-3.5">
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-500/25 bg-[#FDF8ED] text-[#946E1E] shadow-[0_4px_16px_rgba(212,175,55,0.12)]">
                            <Bus className="h-6 w-6" strokeWidth={1.5} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-lg font-semibold tracking-tight text-zinc-900">Route 14 Express</h3>
                              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 border border-emerald-200">
                                Live In Transit
                              </span>
                            </div>
                            <p className="text-xs text-zinc-500 mt-0.5">Driver: Rajesh K. • Tata Marcopolo EV • Plate DL-01-AX-9921</p>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-2xl font-bold tracking-tight text-zinc-950">4 mins</div>
                          <span className="text-[11px] font-medium text-emerald-600 flex items-center justify-end gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> Arriving at North Gate
                          </span>
                        </div>
                      </div>

                      {/* Interactive Telemetry Stepper */}
                      <div className="py-6">
                        <div className="relative flex items-center justify-between">
                          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-[3px] bg-zinc-100 rounded-full" />
                          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2/3 h-[3px] bg-gradient-to-r from-emerald-500 to-[#946E1E] rounded-full" />

                          {[
                            { name: "Depot", time: "08:15", status: "completed" },
                            { name: "Sector 18 Hub", time: "08:32", status: "completed" },
                            { name: "Cyber City Crossing", time: "08:46", status: "current" },
                            { name: "Orbitus Campus Main", time: "08:58", status: "upcoming" }
                          ].map((stop, idx) => (
                            <div key={idx} className="relative z-10 flex flex-col items-center">
                              <div className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold border-2 transition-all ${
                                stop.status === "completed" 
                                  ? "bg-emerald-500 border-white text-white shadow-sm" 
                                  : stop.status === "current"
                                  ? "bg-[#946E1E] border-white text-white ring-4 ring-amber-100 animate-pulse shadow-md"
                                  : "bg-white border-zinc-200 text-zinc-400"
                              }`}>
                                {idx + 1}
                              </div>
                              <span className="text-xs font-semibold text-zinc-800 mt-2">{stop.name}</span>
                              <span className="text-[10px] font-medium text-zinc-400">{stop.time}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-zinc-100 text-xs text-zinc-500">
                        <span className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-[#946E1E]" /> Current Coordinates: 28.5355° N, 77.3910° E
                        </span>
                        <button className="font-semibold text-[#946E1E] hover:underline flex items-center gap-1">
                          Open Cockpit HUD <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>

                    </div>
                  </div>

                  {/* CARD 2: ATTENDANCE & BIO SHIELD (Double-Bezel) */}
                  <div className="md:col-span-4 rounded-[2.25rem] border border-amber-600/15 bg-[#FDF8ED]/40 p-2 backdrop-blur-3xl shadow-[0_16px_40px_-12px_rgba(212,175,55,0.06)]">
                    <div className="h-full rounded-[calc(2.25rem-0.5rem)] border border-amber-600/15 bg-white/95 p-7 shadow-[inset_0_1px_0_rgba(255,255,255,1)] flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <div className="rounded-2xl border border-amber-500/20 bg-[#FDF8ED] p-3 text-[#946E1E]">
                          <Shield className="h-5 w-5" strokeWidth={1.5} />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#946E1E] bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                          Bio-Verified
                        </span>
                      </div>

                      <div className="my-6">
                        <div className="flex items-baseline gap-2">
                          <span className="text-5xl font-semibold tracking-tight text-zinc-950">98.4%</span>
                          <span className="text-xs font-semibold text-emerald-600">+1.2% this mo</span>
                        </div>
                        <h4 className="font-medium text-sm text-zinc-900 mt-2">Attendance Health</h4>
                        <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                          RFID gate tap registered at 08:24 AM via Turnstile #3. Parent notification dispatched.
                        </p>
                      </div>

                      <div className="pt-4 border-t border-zinc-100 flex items-center justify-between text-xs">
                        <span className="text-zinc-500">Current Streak:</span>
                        <strong className="text-zinc-900 font-semibold">22 Consecutive Days</strong>
                      </div>
                    </div>
                  </div>

                  {/* CARD 3: TODAY'S TIMETABLE (Horizontal Doppelrand) */}
                  <div className="md:col-span-7 rounded-[2.25rem] border border-black/[0.04] bg-black/[0.015] p-2 backdrop-blur-3xl">
                    <div className="h-full rounded-[calc(2.25rem-0.5rem)] border border-black/[0.03] bg-white/90 p-7 shadow-[inset_0_1px_0_rgba(255,255,255,1)]">
                      <div className="flex items-center justify-between mb-5">
                        <div className="flex items-center gap-2">
                          <Clock3 className="h-5 w-5 text-[#946E1E]" strokeWidth={1.5} />
                          <h3 className="font-semibold text-base text-zinc-900">Today&apos;s Schedule</h3>
                        </div>
                        <span className="text-xs text-zinc-400 font-medium">Monday, Cycle 4</span>
                      </div>

                      <div className="space-y-3">
                        {[
                          { period: "Period 1", time: "09:00 - 09:45", title: "Pure Mathematics", room: "Lecture Hall A", teacher: "Dr. Alok Nath", active: false },
                          { period: "Period 2", time: "09:50 - 10:35", title: "Advanced Physics", room: "Lab 3 (Optics)", teacher: "Prof. Mukherjee", active: true },
                          { period: "Period 3", time: "10:45 - 11:30", title: "AI Studio Lab", room: "Turing Mac Suite", teacher: "Ms. Sunita Roy", active: false },
                        ].map((slot, i) => (
                          <div 
                            key={i} 
                            className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all ${
                              slot.active 
                                ? "bg-[#FDF8ED] border-amber-500/30 shadow-[0_4px_16px_rgba(212,175,55,0.08)]" 
                                : "bg-zinc-50/70 border-zinc-100 hover:bg-zinc-100/60"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <span className={`text-[11px] font-bold px-2.5 py-1 rounded-lg ${
                                slot.active ? "bg-[#946E1E] text-white" : "bg-white text-zinc-600 border border-zinc-200/60"
                              }`}>
                                {slot.period}
                              </span>
                              <div>
                                <h4 className="text-sm font-semibold text-zinc-900">{slot.title}</h4>
                                <p className="text-xs text-zinc-500">{slot.room} • {slot.teacher}</p>
                              </div>
                            </div>
                            <span className="text-xs font-semibold text-zinc-500">{slot.time}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* CARD 4: DELIVERABLES & QUIZZES */}
                  <div className="md:col-span-5 rounded-[2.25rem] border border-black/[0.04] bg-black/[0.015] p-2 backdrop-blur-3xl">
                    <div className="h-full rounded-[calc(2.25rem-0.5rem)] border border-black/[0.03] bg-white/90 p-7 shadow-[inset_0_1px_0_rgba(255,255,255,1)] flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-5">
                          <div className="flex items-center gap-2">
                            <FileText className="h-5 w-5 text-[#946E1E]" strokeWidth={1.5} />
                            <h3 className="font-semibold text-base text-zinc-900">Priority Deliverables</h3>
                          </div>
                          <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                            2 Pending
                          </span>
                        </div>

                        <div className="space-y-3">
                          {[
                            { id: "task-1", title: "Quantum Optics Problem Set", due: "Today, 5:00 PM", subject: "Physics" },
                            { id: "task-2", title: "Linear Regression PyTorch Notebook", due: "Tomorrow, 11:59 PM", subject: "AI Studio" }
                          ].map(task => (
                            <div key={task.id} className="flex items-center justify-between p-3.5 rounded-2xl border border-zinc-100 bg-zinc-50/70">
                              <div>
                                <h4 className={`text-xs font-semibold ${submittedTasks[task.id] ? "line-through text-zinc-400" : "text-zinc-900"}`}>
                                  {task.title}
                                </h4>
                                <p className="text-[11px] text-zinc-500 mt-0.5">{task.subject} • Due {task.due}</p>
                              </div>
                              <button
                                onClick={() => toggleTask(task.id)}
                                className={`flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                                  submittedTasks[task.id]
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                    : "bg-zinc-950 text-white hover:bg-zinc-800 shadow-sm"
                                }`}
                              >
                                {submittedTasks[task.id] ? (
                                  <>
                                    <CheckCircle2 className="h-3 w-3" /> Submitted
                                  </>
                                ) : (
                                  "Submit"
                                )}
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="mt-6 pt-4 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-500">
                        <span>Multimodal Quiz Score:</span>
                        <strong className="text-emerald-600 font-bold">96/100 (Top 2%)</strong>
                      </div>
                    </div>
                  </div>

                </div>
              </motion.div>
            )}

            {/* ========================================================================= */}
            {/* VIEW 2: HERO LANDING PAGE IN LIGHT MODE */}
            {/* ========================================================================= */}
            {activeTab === "landing" && (
              <motion.div
                key="landing-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1] }}
                className="space-y-16"
              >
                {/* Floating Island Navigation */}
                <header className="mx-auto flex max-w-5xl items-center justify-between rounded-full border border-black/[0.05] bg-white/70 px-6 py-3.5 backdrop-blur-2xl shadow-[0_8px_30px_rgba(0,0,0,0.03)]">
                  <div className="flex items-center gap-3">
                    <OrbitusLogo className="h-8 w-8 rounded-full shadow-sm" />
                    <span className="text-xs font-bold tracking-[0.25em] uppercase text-zinc-950">Orbitus</span>
                  </div>
                  <nav className="hidden md:flex items-center gap-8 text-xs font-semibold tracking-widest uppercase text-zinc-500">
                    <a href="#platform" className="hover:text-zinc-950 transition-colors">Platform</a>
                    <a href="#security" className="hover:text-zinc-950 transition-colors">Safety</a>
                    <a href="#transit" className="hover:text-zinc-950 transition-colors">Transit</a>
                  </nav>
                  <div className="flex items-center gap-3">
                    <button className="text-xs font-semibold text-zinc-700 hover:text-zinc-950 px-3 py-1.5 transition-colors">
                      Sign In
                    </button>
                    <button className="rounded-full bg-zinc-950 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-zinc-800 transition-colors flex items-center gap-1.5">
                      <span>Onboard School</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  </div>
                </header>

                {/* Hero Title & Typography */}
                <div className="flex flex-col items-center text-center pt-8 max-w-4xl mx-auto">
                  <div className="inline-flex items-center gap-2 rounded-full border border-amber-600/20 bg-[#FDF8ED] px-4 py-1.5 text-xs font-semibold tracking-widest uppercase text-[#946E1E] mb-8 shadow-sm">
                    <Sparkles className="h-3.5 w-3.5 text-[#946E1E]" />
                    <span>The Next-Generation Campus OS</span>
                  </div>

                  <h1 className="text-6xl font-medium tracking-tighter sm:text-7xl md:text-8xl leading-[0.92] text-zinc-950">
                    Digital Campus <br />
                    <span className="bg-gradient-to-b from-zinc-950 via-zinc-800 to-zinc-400 bg-clip-text text-transparent italic pr-4">
                      Perfected.
                    </span>
                  </h1>

                  <p className="mt-8 max-w-2xl text-lg font-normal leading-relaxed text-zinc-500 md:text-xl">
                    Orbitus harmonizes academic intelligence, live school bus telemetry, zero-fee parent payments, and double-check security exits into a singular, fluid platform.
                  </p>

                  {/* Island Button Architecture with Trailing Icon Rotating Disk */}
                  <div className="mt-12 flex flex-col sm:flex-row items-center gap-5">
                    <button className="group relative flex h-14 items-center gap-4 rounded-full bg-zinc-950 pl-8 pr-2 transition-all hover:scale-105 active:scale-95 shadow-[0_12px_36px_rgba(0,0,0,0.15)] text-white">
                      <span className="text-xs font-bold tracking-widest uppercase">Launch Platform</span>
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-zinc-950 transition-transform duration-500 group-hover:rotate-45">
                        <ArrowUpRight className="h-4 w-4" />
                      </div>
                    </button>

                    <button className="group relative flex h-14 items-center gap-4 rounded-full border border-black/[0.08] bg-white/70 pl-8 pr-2 backdrop-blur-md transition-all hover:bg-white active:scale-95 text-zinc-900 shadow-sm">
                      <span className="text-xs font-bold tracking-widest uppercase">Schedule Demo</span>
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black/[0.04] text-zinc-900 transition-transform duration-500 group-hover:rotate-45">
                        <ArrowUpRight className="h-4 w-4" />
                      </div>
                    </button>
                  </div>
                </div>

                {/* 3 Floating Architectural Bento Cards */}
                <div className="relative pt-12">
                  {/* Decorative Central Orbitus Animated Logo */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.04] pointer-events-none">
                    <OrbitusAnimatedLogo className="h-[550px] w-[550px] text-zinc-950" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10 max-w-6xl mx-auto">
                    
                    {/* Bento Card 1 */}
                    <div className="rounded-[2.5rem] border border-black/[0.04] bg-black/[0.015] p-2 backdrop-blur-3xl transition-transform hover:scale-[1.02] duration-500 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.04)]">
                      <div className="flex h-full flex-col justify-between rounded-[calc(2.5rem-0.5rem)] bg-white/90 p-8 border border-black/[0.03] shadow-[inset_0_1px_0_rgba(255,255,255,1)]">
                        <div className="rounded-2xl border border-black/[0.06] bg-zinc-50 p-4 w-max mb-12 shadow-sm text-zinc-900">
                          <BookOpen className="h-6 w-6" strokeWidth={1.5} />
                        </div>
                        <div>
                          <h3 className="text-xl font-medium tracking-tight mb-2 text-zinc-900">For Students & Staff</h3>
                          <p className="text-sm text-zinc-500 leading-relaxed">
                            Multimodal GenAI quiz studios, instant class timetable telemetry, and offline-ready assignments.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Bento Card 2: Highlight Card with Burnished Gold Accent */}
                    <div className="rounded-[2.5rem] border border-amber-600/25 bg-[#FDF8ED]/50 p-2 backdrop-blur-3xl shadow-[0_20px_50px_-15px_rgba(212,175,55,0.12)] transition-transform hover:scale-[1.02] duration-500">
                      <div className="flex h-full flex-col justify-between rounded-[calc(2.5rem-0.5rem)] bg-white/95 p-8 border border-amber-600/20 shadow-[inset_0_1px_0_rgba(255,255,255,1)]">
                        <div className="flex items-center justify-between mb-12">
                          <div className="rounded-2xl border border-amber-500/25 bg-[#FDF8ED] p-4 text-[#946E1E] shadow-[0_4px_16px_rgba(212,175,55,0.12)]">
                            <Users className="h-6 w-6" strokeWidth={1.5} />
                          </div>
                          <span className="flex h-2.5 w-2.5 rounded-full bg-[#946E1E] ring-4 ring-amber-100 animate-ping" />
                        </div>
                        <div>
                          <h3 className="text-xl font-medium tracking-tight mb-2 text-zinc-900">For Modern Parents</h3>
                          <p className="text-sm text-zinc-600 leading-relaxed">
                            Sub-meter school bus GPS telemetry, instant zero-fee UPI fee clearances, and real-time attendance alerts.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Bento Card 3 */}
                    <div className="rounded-[2.5rem] border border-black/[0.04] bg-black/[0.015] p-2 backdrop-blur-3xl transition-transform hover:scale-[1.02] duration-500 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.04)]">
                      <div className="flex h-full flex-col justify-between rounded-[calc(2.5rem-0.5rem)] bg-white/90 p-8 border border-black/[0.03] shadow-[inset_0_1px_0_rgba(255,255,255,1)]">
                        <div className="rounded-2xl border border-black/[0.06] bg-zinc-50 p-4 w-max mb-12 shadow-sm text-zinc-900">
                          <Shield className="h-6 w-6" strokeWidth={1.5} />
                        </div>
                        <div>
                          <h3 className="text-xl font-medium tracking-tight mb-2 text-zinc-900">Zero-Compromise Security</h3>
                          <p className="text-sm text-zinc-500 leading-relaxed">
                            Mandatory double-handshake dismissal verification, dynamic parent pickup OTPs, and RFID gates.
                          </p>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              </motion.div>
            )}

            {/* ========================================================================= */}
            {/* VIEW 3: TOKENS & ANATOMY INSPECTOR */}
            {/* ========================================================================= */}
            {activeTab === "anatomy" && (
              <motion.div
                key="anatomy-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1] }}
                className="space-y-10"
              >
                <div>
                  <h3 className="text-2xl font-semibold text-zinc-950">Architecture & Palette Alchemy</h3>
                  <p className="text-sm text-zinc-500 mt-1">
                    How Orbitus Light mirrors the craftsmanship and physics of Orbitus Dark without losing contrast or tactile weight.
                  </p>
                </div>

                {/* Swatches Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { name: "Alabaster Ceramic", hex: "#FAFBFD", desc: "Global daylight canvas with 2.5% masked grid", role: "Canvas Ground" },
                    { name: "Pure Slab White", hex: "#FFFFFF", desc: "Core card surface with 95% opacity and blur", role: "Card Core" },
                    { name: "Burnished Brass", hex: "#946E1E", desc: "5.2:1 AAA contrast for typography & active icons", role: "Action Accent" },
                    { name: "Champagne Silk", hex: "#FDF8ED", desc: "Atmospheric ambient halos and badge fills", role: "Jewel Glow" }
                  ].map((color, i) => (
                    <div key={i} className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-sm">
                      <div 
                        className="h-20 w-full rounded-xl border border-black/[0.08] mb-3 flex items-end p-2.5"
                        style={{ backgroundColor: color.hex }}
                      >
                        <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-md ${
                          color.hex === "#946E1E" ? "text-white bg-black/30" : "text-zinc-900 bg-white/70"
                        }`}>
                          {color.hex}
                        </span>
                      </div>
                      <h4 className="text-sm font-semibold text-zinc-900">{color.name}</h4>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">{color.role}</span>
                      <p className="text-xs text-zinc-500 mt-1">{color.desc}</p>
                    </div>
                  ))}
                </div>

                {/* Double-Bezel Anatomy Exploded Diagram */}
                <div className="rounded-[2.25rem] border border-black/[0.04] bg-white p-8 shadow-sm">
                  <h4 className="text-lg font-semibold text-zinc-900 mb-2">The "Double-Bezel" (Doppelrand) Spec</h4>
                  <p className="text-sm text-zinc-500 mb-6">
                    Never place a card flatly on a light background. We use concentric radii and nested shells to simulate machined hardware.
                  </p>

                  <div className="space-y-4 font-mono text-xs">
                    <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200">
                      <span className="text-amber-700 font-bold block mb-1">Layer 1: Outer Shell (Chassis)</span>
                      <code>border border-black/[0.04] bg-black/[0.015] p-2 rounded-[2.5rem] backdrop-blur-3xl</code>
                    </div>

                    <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 ml-6">
                      <span className="text-amber-700 font-bold block mb-1">Layer 2: Inner Core (Floating Slab)</span>
                      <code>rounded-[calc(2.5rem-0.5rem)] bg-white/90 border border-black/[0.03] shadow-[inset_0_1px_0_rgba(255,255,255,1)]</code>
                    </div>

                    <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 ml-12">
                      <span className="text-amber-700 font-bold block mb-1">Layer 3: Jewel Accent (Hardware Touch)</span>
                      <code>bg-[#FDF8ED] border border-amber-500/25 text-[#946E1E] shadow-[0_4px_16px_rgba(212,175,55,0.12)]</code>
                    </div>
                  </div>
                </div>

              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
