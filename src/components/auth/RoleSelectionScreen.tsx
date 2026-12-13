"use client";

import React from "react";
import { useCampusStore } from "@/context/CampusContext";
import { AppRole, isDevMode } from "@/lib/auth";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Bus,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  KeyRound,
  School,
  Sparkles,
  Users,
  Zap,
  ClipboardCheck,
  IndianRupee,
} from "lucide-react";

export default function RoleSelectionScreen() {
  const {
    setRole,
    selectAuthRole,
    fastLogin,
    schools,
    currentSchool,
    setSelectedSchool,
  } = useCampusStore();

  const roleCards: {
    id: AppRole;
    title: string;
    subtitle: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    accentColor: string;
    tag: string;
    testCreds: string;
  }[] = [
    {
      id: "admin",
      title: "School / College Admin",
      subtitle: "Command Center & Governance",
      description:
        "Real-time operational exceptions, fleet tracking oversight, attendance metrics, and policy notices.",
      icon: Building2,
      accentColor: "from-emerald-500 to-teal-700",
      tag: "Leadership",
      testCreds: `${currentSchool.adminEmail} · ${currentSchool.adminPassword}`,
    },
    {
      id: "teacher",
      title: "Teacher / Faculty",
      subtitle: "AI Studio & Classroom",
      description:
        "GenAI quiz generation with Bloom's taxonomy, one-tap digital attendance, and student performance tracking.",
      icon: Sparkles,
      accentColor: "from-purple-500 to-indigo-700",
      tag: "Academics",
      testCreds: "Fast Test Entry available",
    },
    {
      id: "student",
      title: "Student",
      subtitle: "Student Deck & Timetable",
      description:
        "Today's active timetable, pending quizzes, teacher feedback, and subject performance streaks.",
      icon: GraduationCap,
      accentColor: "from-sky-500 to-blue-700",
      tag: "Learning",
      testCreds: "Fast Test Entry available",
    },
    {
      id: "parent",
      title: "Parent / Guardian",
      subtitle: "Parent Portal & Bus Tracking",
      description:
        "Live student bus tracking, direct UPI fee payments, arrival alerts, and school notices.",
      icon: Users,
      accentColor: "from-amber-500 to-orange-700",
      tag: "Family",
      testCreds: "Fast Test Entry available",
    },
    {
      id: "driver",
      title: "Bus / Fleet Driver",
      subtitle: "Driver Cockpit & Route 14",
      description:
        "Live GPS location updates, student pickup checklists, delay alerts, and safety tools.",
      icon: Bus,
      accentColor: "from-blue-600 to-cyan-700",
      tag: "Transport",
      testCreds: "Fast Test Entry available",
    },
    {
      id: "receptionist",
      title: "Reception / Admissions",
      subtitle: "Front Desk & Student Registration",
      description:
        "Student admission entry, visitor check-ins, appointments, document collection, and front-desk handoffs.",
      icon: ClipboardCheck,
      accentColor: "from-cyan-500 to-teal-700",
      tag: "Front Desk",
      testCreds: "Fast Test Entry available",
    },
    {
      id: "accountant",
      title: "Accounts / Finance",
      subtitle: "Fees & Financial Operations",
      description:
        "Fee collection, payment reconciliation, expense entry, receipts, and finance reporting.",
      icon: IndianRupee,
      accentColor: "from-amber-500 to-yellow-700",
      tag: "Finance",
      testCreds: "Fast Test Entry available",
    },
  ];

  return (
    <main className="min-h-screen bg-[#071a1d] text-white flex flex-col justify-between selection:bg-emerald-400 selection:text-[#071a1d]">
      {/* Top Navigation */}
      <header className="border-b border-white/10 bg-[#071a1d]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setRole("landing")}
              className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors py-2 px-3 rounded-xl hover:bg-white/5"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Orbitus
            </button>
            <div className="h-5 w-px bg-white/10 hidden sm:block" />
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-emerald-400 text-[#071a1d] grid place-items-center font-black text-sm">
                O
              </span>
              <span className="font-black text-lg tracking-tight">orbitus</span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 ml-1 hidden md:inline-block">
                Role Hubs
              </span>
            </div>
          </div>

          {/* School Selector & Registration CTA */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-2xl px-3 py-1.5 text-xs">
              <School className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="flex flex-col">
                <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">
                  Active School
                </span>
                <select
                  value={currentSchool.id}
                  onChange={(e) => setSelectedSchool(e.target.value)}
                  className="bg-transparent font-bold text-white outline-none cursor-pointer text-xs"
                >
                  {schools.map((s) => (
                    <option key={s.id} value={s.id} className="bg-[#071a1d] text-white">
                      {s.name} {s.slug === "mad-school" ? "★ (Test School)" : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={() => setRole("register")}
              className="hidden sm:inline-flex items-center gap-2 text-xs font-bold bg-white/10 hover:bg-white/15 text-emerald-300 border border-emerald-400/30 px-3.5 py-2 rounded-xl transition-all active:scale-95"
            >
              Register School <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        {/* Banner: Active Testing School Info */}
        <div className="mb-8 rounded-2xl bg-gradient-to-r from-emerald-950/60 via-teal-950/50 to-slate-900/60 border border-emerald-500/30 p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-400/20 text-emerald-300 grid place-items-center border border-emerald-400/40 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-extrabold text-sm sm:text-base text-white">
                  Testing with {currentSchool.name}
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-400 text-[#071a1d] uppercase tracking-wider">
                  Ready for Test
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                {currentSchool.tagline} · City: {currentSchool.city} · Fast-pass enabled for judging and evaluation.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs w-full md:w-auto justify-end">
            <button
              onClick={() => setRole("register")}
              className="px-3 py-1.5 rounded-lg bg-emerald-400/20 hover:bg-emerald-400/30 text-emerald-200 border border-emerald-400/30 font-bold transition-all text-xs"
            >
              + Register New School / College
            </button>
          </div>
        </div>

        {/* Header Title */}
        <div className="mb-8">
          <span className="text-emerald-400 font-bold text-xs uppercase tracking-widest block mb-2">
            Multi-Tenant Hub Gateway
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white">
            Select your Orbitus hub.
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
            Choose your role to launch its tailored experience. Use <strong>Fast Test Entry</strong> to jump straight in with demo data, or <strong>Sign in</strong> with standard credentials.
          </p>
        </div>

        {/* Roles Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {roleCards.map((r) => {
            const Icon = r.icon;
            return (
              <div
                key={r.id}
                className="group rounded-3xl bg-slate-900/60 border border-white/10 hover:border-emerald-500/50 p-6 flex flex-col justify-between transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-950/40 relative overflow-hidden backdrop-blur-sm"
              >
                {/* Subtle gradient background on hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${r.accentColor} text-white flex items-center justify-center shadow-lg`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/10 text-slate-300 border border-white/10">
                      {r.tag}
                    </span>
                  </div>

                  <h3 className="text-xl font-black text-white group-hover:text-emerald-300 transition-colors">
                    {r.title}
                  </h3>
                  <p className="text-xs font-bold text-emerald-400/90 mt-0.5">
                    {r.subtitle}
                  </p>
                  <p className="text-xs text-slate-400 mt-3 leading-relaxed">
                    {r.description}
                  </p>

                  {/* Test credentials chip */}
                  <div className="mt-4 p-2.5 rounded-xl bg-black/40 border border-white/5 text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="truncate">{r.testCreds}</span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10 flex flex-col gap-2">
                  {isDevMode() && (
                    <button
                      onClick={() => fastLogin(r.id, currentSchool.id)}
                      className="w-full py-2.5 px-4 rounded-xl bg-emerald-400 text-[#071a1d] hover:bg-emerald-300 font-extrabold text-xs flex items-center justify-center gap-2 transition-all active:scale-95 shadow-md shadow-emerald-400/20"
                    >
                      <Zap className="w-3.5 h-3.5 fill-current" /> Fast Test Entry ({r.title.split("/")[0].trim()})
                    </button>
                  )}

                  <button
                    onClick={() => selectAuthRole(r.id)}
                    className="w-full py-2 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-all border border-white/10"
                  >
                    Standard Sign In <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                </div>
              </div>
            );
          })}

          {/* Registration Portal Special Card */}
          <div className="rounded-3xl bg-gradient-to-br from-[#103d42] to-[#0d2f33] border border-emerald-400/30 p-6 flex flex-col justify-between shadow-xl relative overflow-hidden">
            <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-emerald-400/10 blur-2xl" />

            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-400 text-[#071a1d] flex items-center justify-center shadow-lg font-black text-xl">
                  +
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-400/20 text-emerald-300 border border-emerald-400/30">
                  Onboarding
                </span>
              </div>

              <h3 className="text-xl font-black text-white">
                School & College Registration
              </h3>
              <p className="text-xs font-bold text-emerald-300 mt-0.5">
                New Institution Portal
              </p>
              <p className="text-xs text-slate-200 mt-3 leading-relaxed">
                Register a new school or college. Create a test account with sample data, student records, and live bus routes.
              </p>

              <div className="mt-4 space-y-1.5 text-xs text-emerald-200/90 font-medium">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> K-12 Schools & Colleges
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> 1-Click Test School
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Instant Admin Tools
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10">
              <button
                onClick={() => setRole("register")}
                className="w-full py-3 px-4 rounded-xl bg-white hover:bg-emerald-50 text-[#071a1d] font-black text-xs flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-black/20"
              >
                Open Registration Portal <ArrowRight className="w-4 h-4 text-emerald-700" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-white/10 py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <span>Orbitus School Platform</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setRole("register")}
              className="text-emerald-400 hover:underline font-semibold"
            >
              School/College Registration
            </button>
            {isDevMode() && (
              <>
                <span>•</span>
                <button
                  onClick={() => fastLogin("admin", "mad-school")}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Quick Test: MAD School Admin
                </button>
              </>
            )}
          </div>
        </div>
      </footer>
    </main>
  );
}
