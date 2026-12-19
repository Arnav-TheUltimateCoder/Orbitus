"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Bus, Clock, Utensils, FileSpreadsheet, Trophy, ArrowRight, ArrowUpRight, 
  CheckCircle2, CloudSun, ShieldCheck, Heart, UserCheck, AlertCircle, 
  Sparkles, BookOpen, Compass, CreditCard, ChevronRight, Zap, RefreshCw
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Magnet from "@/components/react-bits/Magnet";

export type DayPhase = "morning" | "academic" | "recess" | "faculty" | "afternoon";

interface PhaseConfig {
  id: DayPhase;
  label: string;
  timeRange: string;
  shortDesc: string;
  badge: string;
}

const PHASES: PhaseConfig[] = [
  {
    id: "morning",
    label: "Morning Transit",
    timeRange: "07:00 – 08:30",
    shortDesc: "Live Bus Radar, traffic weather & front-gate arrival counts",
    badge: "Active Transit",
  },
  {
    id: "academic",
    label: "Academic Prime",
    timeRange: "08:30 – 11:30",
    shortDesc: "Class rhythm ribbon, period countdown timers & study studio",
    badge: "In Session",
  },
  {
    id: "recess",
    label: "Recess Rush",
    timeRange: "11:30 – 12:30",
    shortDesc: "Smart Canteen counters, nutritional macros & express QR tokens",
    badge: "Recess Active",
  },
  {
    id: "faculty",
    label: "Faculty & Field",
    timeRange: "13:00 – 15:30",
    shortDesc: "AI Exam Maker, substitute cover matching & clinic bed occupancy",
    badge: "Instruction & Clinic",
  },
  {
    id: "afternoon",
    label: "After-School Drive",
    timeRange: "15:30+",
    shortDesc: "House Cup standings, homework hub & zero-fee fee clearance",
    badge: "Championship & Slips",
  },
];

function getAutoPhase(): DayPhase {
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();

  // 07:00 (420) to 08:30 (510)
  if (minutes >= 420 && minutes < 510) return "morning";
  // 08:30 (510) to 11:30 (690)
  if (minutes >= 510 && minutes < 690) return "academic";
  // 11:30 (690) to 12:30 (750)
  if (minutes >= 690 && minutes < 750) return "recess";
  // 12:30 (750) to 15:30 (930)
  if (minutes >= 750 && minutes < 930) return "faculty";
  // 15:30+ or early morning
  return "afternoon";
}

interface LivingSchoolHeartbeatProps {
  role?: string;
}

export default function LivingSchoolHeartbeat({ role = "student" }: LivingSchoolHeartbeatProps) {
  const router = useRouter();
  const [activePhase, setActivePhase] = useState<DayPhase>("morning");
  const [isAutoTime, setIsAutoTime] = useState<boolean>(true);
  const [canteenTokenStatus, setCanteenTokenStatus] = useState<"ready" | "collected">("ready");
  const [examVariant, setExamVariant] = useState<"A" | "B">("A");

  // Sync with clock on initial mount
  useEffect(() => {
    const detected = getAutoPhase();
    setActivePhase(detected);
  }, []);

  const handlePhaseSelect = (phase: DayPhase) => {
    setActivePhase(phase);
    setIsAutoTime(false);
  };

  const handleResetToAuto = () => {
    setIsAutoTime(true);
    setActivePhase(getAutoPhase());
  };

  const currentPhaseConfig = PHASES.find(p => p.id === activePhase) || PHASES[0];

  return (
    <div className="w-full space-y-6">
      
      {/* ========================================================================= */}
      {/* 1. TACTILE TIME PHASE SCRUBBER (Interactive School Day Rhythm Bar) */}
      {/* ========================================================================= */}
      <div className="rounded-3xl border border-[#E6DEC8] dark:border-white/[0.08] bg-[#FFFDF8] dark:bg-[#0A0A0E] p-3 sm:p-4 backdrop-blur-2xl shadow-sm dark:shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          {/* Left: Mode Title & Real-Time Indicator */}
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-2xl bg-orbitus-gold/10 border border-orbitus-gold/25 text-orbitus-gold flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(212,175,55,0.2)]">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#1C1917] dark:text-white">Today&apos;s Schedule</span>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span className="font-mono text-[10px] text-zinc-400">
                  {isAutoTime ? "Live" : "Preview"}
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Updates automatically as the school day moves forward.
              </p>
            </div>
          </div>

          {/* Right: Phase Selector Tabs & Clock Sync Toggle */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
            {PHASES.map((phase) => {
              const isSelected = activePhase === phase.id;
              return (
                <button
                  key={phase.id}
                  onClick={() => handlePhaseSelect(phase.id)}
                  className={`flex flex-col text-left px-3.5 py-2 rounded-xl transition-all whitespace-nowrap ${
                    isSelected
                      ? "bg-orbitus-gold text-black font-bold shadow-[0_0_20px_rgba(212,175,55,0.3)] scale-[1.02]"
                      : "bg-white/[0.03] text-zinc-400 hover:text-white hover:bg-white/[0.06] border border-white/[0.06]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">{phase.label}</span>
                    <span className={`font-mono text-[9px] ${isSelected ? "text-zinc-900" : "text-zinc-500"}`}>
                      {phase.timeRange}
                    </span>
                  </div>
                </button>
              );
            })}

            {!isAutoTime && (
              <button
                onClick={handleResetToAuto}
                title="Reset to current clock time"
                className="flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-mono font-semibold hover:bg-emerald-500/20 transition-all ml-1 shrink-0"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Sync Now</span>
              </button>
            )}
          </div>

        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. DYNAMIC MORPHING STAGE (The Heartbeat Spotlight) */}
      {/* ========================================================================= */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activePhase}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.35, ease: [0.21, 0.47, 0.32, 0.98] }}
          className="rounded-[2.5rem] border border-[#E6DEC8] dark:border-white/[0.08] bg-[#EFE8D8]/60 dark:bg-white/[0.02] p-2 backdrop-blur-3xl shadow-sm dark:shadow-[0_25px_60px_rgba(0,0,0,0.6)]"
        >
          <div className="rounded-[calc(2.5rem-0.5rem)] border border-[#EAE2D0] dark:border-white/[0.06] bg-[#FFFDF8] dark:bg-[#0A0A0E] p-6 sm:p-8 lg:p-10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
            
            {/* Header Strip of the Active Phase */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-[#E6DEC8] dark:border-white/[0.06] mb-8 gap-4">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-orbitus-gold/25 bg-orbitus-gold/10 px-3 py-0.5 text-[10px] font-mono uppercase tracking-widest text-[#8C6214] dark:text-orbitus-gold mb-2 shadow-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span>Phase: {currentPhaseConfig.timeRange} • {currentPhaseConfig.badge}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-[#1C1917] dark:text-white">
                  {currentPhaseConfig.label}
                </h2>
                <p className="text-xs sm:text-sm text-[#57534E] dark:text-zinc-400 mt-1 max-w-xl">
                  {currentPhaseConfig.shortDesc}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-zinc-400 px-3 py-1.5 rounded-xl border border-white/10 bg-white/[0.03]">
                  School Day Schedule: Day 114
                </span>
              </div>
            </div>

            {/* =================================================================== */}
            {/* STAGE CONTENT: PHASE 1 (07:00 – 08:30: MORNING TRANSIT & RADAR)     */}
            {/* =================================================================== */}
            {activePhase === "morning" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                
                {/* Left: Weather & Gate Arrival Counters */}
                <div className="lg:col-span-5 space-y-4">
                  
                  {/* Traffic Weather Pill */}
                  <div className="p-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
                        <CloudSun className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">Morning Weather &amp; Route Flow</div>
                        <div className="text-[11px] text-zinc-400 mt-0.5">24°C • Clear Skies • North Transit Normal</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                      Clear
                    </span>
                  </div>

                  {/* Front-Gate Smart Card Influx */}
                  <div className="p-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] space-y-3">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-zinc-400 font-semibold uppercase tracking-wider text-[10px]">
                        Front-Gate Student Check-In
                      </span>
                      <span className="font-mono font-bold text-emerald-400">92.8% On Ground</span>
                    </div>
                    <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                      <div className="bg-emerald-400 h-full rounded-full transition-all duration-700" style={{ width: "92.8%" }} />
                    </div>
                    <div className="flex justify-between items-center text-[11px] text-zinc-400">
                      <span>1,142 / 1,230 students tapped in</span>
                      <span className="font-mono text-zinc-500">14ms Card Tap Sync</span>
                    </div>
                  </div>

                  {/* Proximity Alarm Status */}
                  <div className="p-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="h-4 w-4 text-orbitus-gold" />
                      <span className="text-xs text-zinc-300">500m Parent Proximity Alarm</span>
                    </div>
                    <span className="text-[11px] font-mono text-emerald-400 font-bold">Armed &amp; Broadcasting</span>
                  </div>

                </div>

                {/* Right: Bus Radar Visual Card */}
                <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-zinc-950 p-6 sm:p-7 text-white shadow-inner">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-xl bg-amber-500/20 text-orbitus-gold border border-amber-500/30 flex items-center justify-center font-mono font-bold text-xs">
                        14
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">Route 14 Express Bus • Driver Rajesh Kumar</div>
                        <div className="text-[10px] text-zinc-400 font-mono">Vehicle KA-01-MJ-8821 • Capacity: 32 / 34</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 bg-white/5 px-2.5 py-1 rounded-xl border border-white/10">
                      <span className="text-[11px] font-mono font-semibold text-emerald-400">34 km/h</span>
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    </div>
                  </div>

                  {/* Bus Stop Radar Timeline */}
                  <div className="space-y-3.5 pl-5 relative before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-white/10">
                    <div className="relative">
                      <div className="absolute -left-5 top-1 h-3.5 w-3.5 rounded-full border-2 border-emerald-400 bg-zinc-950 flex items-center justify-center">
                        <div className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      </div>
                      <div className="text-xs font-semibold text-zinc-300">Maple Enclave • 07:32 AM (Departed)</div>
                      <div className="text-[10px] text-zinc-500">12 students boarded • Smart card verified</div>
                    </div>

                    <div className="relative p-3 rounded-xl bg-white/[0.04] border border-orbitus-gold/40 shadow-sm">
                      <div className="absolute -left-5 top-4 h-3.5 w-3.5 rounded-full border-2 border-orbitus-gold bg-zinc-950 flex items-center justify-center">
                        <div className="h-1.5 w-1.5 rounded-full bg-orbitus-gold" />
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-xs font-bold text-white">Elm Gate Hub (Approaching Stop)</div>
                          <div className="text-[11px] text-amber-300/80 font-mono">Arriving in 3 mins • 800m away</div>
                        </div>
                        <span className="text-[10px] font-mono uppercase bg-amber-500/20 text-orbitus-gold px-2 py-0.5 rounded-md">
                          Next Stop
                        </span>
                      </div>
                    </div>

                    <div className="relative">
                      <div className="absolute -left-5 top-1 h-3.5 w-3.5 rounded-full border-2 border-zinc-700 bg-zinc-950" />
                      <div className="text-xs font-semibold text-zinc-500">Main School Gate • 08:00 AM</div>
                      <div className="text-[10px] text-zinc-600">Final scheduled drop-off</div>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between">
                    <span className="text-xs text-zinc-400 font-mono">Real-time GPS Stream Active</span>
                    <button
                      onClick={() => router.push("/safety")}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-orbitus-gold hover:underline uppercase tracking-wider"
                    >
                      <span>Open Live Transit Map</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

              </div>
            )}

            {/* =================================================================== */}
            {/* STAGE CONTENT: PHASE 2 (08:30 – 11:30: ACADEMIC PRIME & RHYTHM)     */}
            {/* =================================================================== */}
            {activePhase === "academic" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                
                {/* Left: Active Period Countdown & Next Transition */}
                <div className="lg:col-span-5 space-y-5">
                  <div className="p-5 rounded-2xl border border-white/[0.08] bg-white/[0.02] space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-orbitus-gold font-bold">
                        Current Lecture Block
                      </span>
                      <span className="rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 text-[10px] font-mono font-bold">
                        Period 3 of 7
                      </span>
                    </div>

                    <div>
                      <div className="text-2xl font-bold text-white tracking-tight">
                        Advanced Chemistry &amp; Physics
                      </div>
                      <div className="text-xs text-zinc-400 font-mono mt-1">
                        10:45 AM – 11:30 AM • Science Lab 2 (Room SL-2)
                      </div>
                    </div>

                    <div className="pt-2">
                      <div className="flex justify-between text-xs text-zinc-400 mb-1.5">
                        <span>Period Elapsed</span>
                        <span className="font-mono text-orbitus-gold font-bold">24 Minutes Remaining</span>
                      </div>
                      <div className="w-full bg-white/5 h-2.5 rounded-full overflow-hidden">
                        <div className="bg-orbitus-gold h-full rounded-full transition-all duration-500" style={{ width: "46%" }} />
                      </div>
                    </div>
                  </div>

                  {/* Next Transition Bell Alert */}
                  <div className="p-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Clock className="h-4 w-4 text-amber-400" />
                      <div>
                        <div className="text-xs font-bold text-white">Next Bell: 11:30 AM</div>
                        <div className="text-[11px] text-zinc-400">Recess &amp; Smart Canteen Window</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-zinc-500">Scheduled Bell</span>
                  </div>
                </div>

                {/* Right: Socratic Study Studio Quick Launcher */}
                <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-zinc-950 p-6 sm:p-7 text-white shadow-inner">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-xl bg-orbitus-gold/10 border border-orbitus-gold/25 text-orbitus-gold flex items-center justify-center">
                        <BookOpen className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">OrbAI Socratic Study Studio</div>
                        <div className="text-[10px] text-zinc-400">Class 10 Physics • Electromagnetic Induction</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                      Tutor Ready
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/5 text-xs text-zinc-300 leading-relaxed italic mb-4">
                    &ldquo;Remember: Faraday&apos;s Law tells us that changing magnetic flux induces an electromotive force. How would reversing the coil direction alter the galvanometer deflection?&rdquo;
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-5">
                    <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                      <span className="text-[10px] uppercase font-mono text-zinc-400">Active Flashcards</span>
                      <div className="text-lg font-bold text-white font-mono mt-0.5">8 / 12 Reviewed</div>
                    </div>
                    <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                      <span className="text-[10px] uppercase font-mono text-zinc-400">Lab Practice Worksheet</span>
                      <div className="text-lg font-bold text-white font-mono mt-0.5">Ready to Review</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-white/10">
                    <button
                      onClick={() => router.push("/classes")}
                      className="text-xs text-zinc-400 hover:text-white transition-colors"
                    >
                      View Full Class Timetable
                    </button>
                    <Magnet magnetStrength={0.25}>
                      <button
                        onClick={() => router.push("/study")}
                        className="flex items-center gap-2 rounded-full bg-white text-zinc-950 px-4 py-2 text-xs font-bold uppercase tracking-wider hover:bg-orbitus-gold hover:text-black transition-all shadow-md"
                      >
                        <span>Launch Study Studio</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </Magnet>
                  </div>
                </div>

              </div>
            )}

            {/* =================================================================== */}
            {/* STAGE CONTENT: PHASE 3 (11:30 – 12:30: RECESS RUSH & CANTEEN)       */}
            {/* =================================================================== */}
            {activePhase === "recess" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                
                {/* Left: Canteen Allowance Cap & Nutritional Macros */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="p-5 rounded-2xl border border-white/[0.08] bg-white/[0.02] space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-orbitus-gold font-bold">
                        Student Meal Allowance Cap
                      </span>
                      <span className="text-xs font-mono font-bold text-emerald-400">
                        ₹75.00 / ₹150.00
                      </span>
                    </div>

                    <div className="w-full bg-white/5 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-emerald-400 h-full rounded-full transition-all duration-500" style={{ width: "50%" }} />
                    </div>

                    <div className="flex justify-between items-center text-[11px] text-zinc-400">
                      <span>₹75.00 spent on pre-order</span>
                      <span className="text-emerald-400 font-semibold">₹75.00 Remaining Today</span>
                    </div>
                  </div>

                  {/* Nutritional Macro Bars */}
                  <div className="p-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] space-y-2.5">
                    <div className="text-xs font-bold text-white">Nutritional Macro Checks</div>
                    <div className="flex items-center justify-between text-xs text-zinc-300">
                      <span>Total Calories</span>
                      <span className="font-mono font-bold text-white">390 kcal</span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-zinc-300">
                      <span>Protein Contribution</span>
                      <span className="font-mono font-bold text-white">10.0 g</span>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                        Gluten-Free
                      </span>
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                        Nut-Free Approved
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Express Pickup Token Card */}
                <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-zinc-950 p-6 sm:p-7 text-white shadow-inner">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
                    <div>
                      <div className="text-xs font-bold text-white">Pre-Ordered Meal Tray</div>
                      <div className="text-[10px] font-mono text-zinc-400">Counter 2 • Recess 11:30 AM</div>
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      <span>{canteenTokenStatus === "ready" ? "Tray Ready at Counter" : "Collected"}</span>
                    </div>
                  </div>

                  {/* Items List */}
                  <div className="space-y-2.5 text-xs pb-4 border-b border-white/5">
                    <div className="flex justify-between items-center text-zinc-300">
                      <span>Steamed Idli &amp; Sambar (2 pcs)</span>
                      <span className="font-mono font-bold">₹40.00</span>
                    </div>
                    <div className="flex justify-between items-center text-zinc-300">
                      <span>Fresh Seasonal Fruit Bowl</span>
                      <span className="font-mono font-bold">₹35.00</span>
                    </div>
                  </div>

                  {/* Digital Token & Pickup Pass */}
                  <div className="py-4 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] uppercase font-mono text-zinc-400">Express Pickup Token</div>
                      <div className="text-3xl font-mono font-bold text-orbitus-gold">#T-402</div>
                    </div>

                    <button
                      onClick={() => setCanteenTokenStatus(canteenTokenStatus === "ready" ? "collected" : "ready")}
                      className="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border border-white/10 bg-white/5 hover:bg-white/10 transition-all text-white"
                    >
                      {canteenTokenStatus === "ready" ? "Mark Picked Up" : "Reset Token"}
                    </button>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                    <span className="text-xs text-zinc-400">Zero-cash transaction recorded</span>
                    <button
                      onClick={() => router.push("/canteen")}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-orbitus-gold hover:underline uppercase tracking-wider"
                    >
                      <span>Open Canteen Hub</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

              </div>
            )}

            {/* =================================================================== */}
            {/* STAGE CONTENT: PHASE 4 (13:00 – 15:30: FACULTY & CLINIC)            */}
            {/* =================================================================== */}
            {activePhase === "faculty" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                
                {/* Left: Substitute Cover & Health Clinic Status */}
                <div className="lg:col-span-5 space-y-4">
                  {/* Substitute Matcher Card */}
                  <div className="p-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] space-y-3">
                    <div className="flex justify-between items-center text-xs">
                      <div className="flex items-center gap-2">
                        <UserCheck className="h-4 w-4 text-orbitus-gold" />
                        <span className="font-bold text-white">Substitute Teacher Cover</span>
                      </div>
                      <span className="font-mono text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                        Matched
                      </span>
                    </div>
                    <div className="text-xs text-zinc-300">
                      <strong>Period 5 (Grade 9-B Mathematics):</strong> Assigned to Prof. Sharma (Free Period 5).
                    </div>
                    <button
                      onClick={() => router.push("/substitutes")}
                      className="text-[11px] font-bold text-orbitus-gold hover:underline uppercase tracking-wider block"
                    >
                      View Daily Cover Schedule &rarr;
                    </button>
                  </div>

                  {/* Clinic Sick-Bay Bed Status */}
                  <div className="p-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] space-y-3">
                    <div className="flex justify-between items-center text-xs">
                      <div className="flex items-center gap-2">
                        <Heart className="h-4 w-4 text-rose-400" />
                        <span className="font-bold text-white">School Infirmary &amp; Clinic</span>
                      </div>
                      <span className="font-mono text-[10px] text-zinc-400">2 / 6 Beds Occupied</span>
                    </div>
                    <p className="text-xs text-zinc-300">
                      Student resting in Bay 2 (Mild fever • 37.8°C). Parent notified via portal alert.
                    </p>
                    <button
                      onClick={() => router.push("/infirmary")}
                      className="text-[11px] font-bold text-rose-400 hover:underline uppercase tracking-wider block"
                    >
                      Open Clinic Log &rarr;
                    </button>
                  </div>
                </div>

                {/* Right: AI Exam Maker Blueprint Studio */}
                <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-zinc-950 p-6 sm:p-7 text-white shadow-inner">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
                    <div>
                      <div className="text-xs font-bold text-white">AI Exam Maker • Assessment Blueprint</div>
                      <div className="text-[10px] font-mono text-zinc-400">Configured Standard • Grade 10 Science</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setExamVariant("A")}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                          examVariant === "A" ? "bg-white text-black" : "bg-white/5 text-zinc-400"
                        }`}
                      >
                        Set A
                      </button>
                      <button
                        onClick={() => setExamVariant("B")}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                          examVariant === "B" ? "bg-white text-black" : "bg-white/5 text-zinc-400"
                        }`}
                      >
                        Set B
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3 text-xs mb-4">
                    <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5">
                      <div className="flex justify-between text-white font-semibold">
                        <span>Section A (MCQs — 1 Mark)</span>
                        <span className="font-mono text-[10px] text-zinc-400">[5 Marks Total]</span>
                      </div>
                      <p className="text-zinc-400 mt-1">
                        {examVariant === "A"
                          ? "Q1. What is the magnetic field strength inside a long cylindrical current carrier?"
                          : "Q1. How does the magnetic field depend on the radius of a circular conducting loop?"}
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5">
                      <div className="flex justify-between text-white font-semibold">
                        <span>Section B &amp; C (Derivations &amp; Marking Rubric)</span>
                        <span className="font-mono text-[10px] text-zinc-400">[35 Marks Total]</span>
                      </div>
                      <p className="text-zinc-400 mt-1">
                        Includes step-by-step marking scheme, partial credit rules, and model answer keys.
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                    <span className="text-xs font-mono text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Blueprint Generated in 1.4s
                    </span>
                    <button
                      onClick={() => router.push("/exam-maker")}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-orbitus-gold hover:underline uppercase tracking-wider"
                    >
                      <span>Open AI Exam Studio</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

              </div>
            )}

            {/* =================================================================== */}
            {/* STAGE CONTENT: PHASE 5 (15:30+: AFTER-SCHOOL DRIVE & HOUSE CUP)     */}
            {/* =================================================================== */}
            {activePhase === "afternoon" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                
                {/* Left: Homework & Slips + Fee Settlement Receipt */}
                <div className="lg:col-span-5 space-y-4">
                  {/* Digital Permission Slips Card */}
                  <div className="p-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] space-y-2.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-white">Pending Field Trip Consent</span>
                      <span className="font-mono text-[10px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
                        1 Slip Pending
                      </span>
                    </div>
                    <div className="text-xs text-zinc-300">
                      National Science Museum Field Trip • 1-tap guardian signature required.
                    </div>
                    <button
                      onClick={() => router.push("/permission-slips")}
                      className="text-[11px] font-bold text-orbitus-gold hover:underline uppercase tracking-wider block"
                    >
                      Sign Consent Slip &rarr;
                    </button>
                  </div>

                  {/* Zero-Fee UPI Settlement Card */}
                  <div className="p-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] space-y-2.5">
                    <div className="flex justify-between items-center text-xs">
                      <div className="flex items-center gap-2">
                        <CreditCard className="h-4 w-4 text-emerald-400" />
                        <span className="font-bold text-white">Term 2 Tuition Settlement</span>
                      </div>
                      <span className="font-mono text-[10px] text-emerald-400 font-bold">0.0% Fee</span>
                    </div>
                    <div className="text-xs text-zinc-300">
                      Receipt #REC-2026-9942 • Direct institutional bank settlement verified.
                    </div>
                    <button
                      onClick={() => router.push("/fees")}
                      className="text-[11px] font-bold text-emerald-400 hover:underline uppercase tracking-wider block"
                    >
                      View Digital Receipt PDF &rarr;
                    </button>
                  </div>
                </div>

                {/* Right: School House Cup Live Standings */}
                <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-zinc-950 p-6 sm:p-7 text-white shadow-inner">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-xl bg-orbitus-gold/10 border border-orbitus-gold/25 text-orbitus-gold flex items-center justify-center">
                        <Trophy className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">School House Cup Championship Race</div>
                        <div className="text-[10px] text-zinc-400">Term 2 Standings • Merit Points Tally</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-orbitus-gold bg-orbitus-gold/10 px-2 py-0.5 rounded-md border border-orbitus-gold/20">
                      Live Race
                    </span>
                  </div>

                  {/* 4 Houses Standings */}
                  <div className="space-y-3 mb-5">
                    {[
                      { name: "Phoenix", rank: "1st", color: "#D4AF37", pts: 1420, lead: "+35 pts lead" },
                      { name: "Pegasus", rank: "2nd", color: "#10B981", pts: 1385, lead: "Trailing by 35" },
                      { name: "Orion", rank: "3rd", color: "#38BDF8", pts: 1290, lead: "Debate Merit +50" },
                      { name: "Centaur", rank: "4th", color: "#A855F7", pts: 1240, lead: "Track Meet +30" },
                    ].map((house, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs font-bold text-zinc-400">{house.rank}</span>
                          <div className="h-3 w-3 rounded-full" style={{ backgroundColor: house.color }} />
                          <div>
                            <span className="text-xs font-bold text-white">{house.name} House</span>
                            <span className="text-[10px] text-zinc-500 ml-2">{house.lead}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="font-mono font-bold text-white text-sm">{house.pts}</span>
                          <span className="font-mono text-[10px] text-zinc-400 ml-1">pts</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                    <span className="text-xs text-zinc-400 font-mono">Next Award: Friday Assembly</span>
                    <button
                      onClick={() => router.push("/houses")}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-orbitus-gold hover:underline uppercase tracking-wider"
                    >
                      <span>Full Championship Board</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

              </div>
            )}

          </div>
        </motion.div>
      </AnimatePresence>

    </div>
  );
}
