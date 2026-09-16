"use client";

import React from "react";
import { useCampusStore } from "@/context/CampusContext";
import { ActiveRole } from "@/types";
import { isDevMode } from "@/lib/auth";
import { useRouter, usePathname } from "next/navigation";
import {
  Bus,
  GraduationCap,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  WifiOff,
  User,
  CreditCard,
  Building2,
  School,
} from "lucide-react";

export default function Navbar() {
  const { role, setRole, telemetry, feeState, currentSchool, schools, setSelectedSchool } = useCampusStore();
  const router = useRouter();
  const pathname = usePathname();

  const roles: { id: ActiveRole; label: string; sub: string; icon: React.ComponentType<{ className?: string }> }[] = [
    {
      id: "admin",
      label: "Admin Center",
      sub: "Fleet & Operations",
      icon: Building2,
    },
    {
      id: "teacher",
      label: "Teacher Studio",
      sub: "GenAI Quiz Studio",
      icon: Sparkles,
    },
    {
      id: "parent",
      label: "Parent Dashboard",
      sub: "Bento Radar & Dues",
      icon: User,
    },
    {
      id: "driver",
      label: "Driver Cockpit",
      sub: "Telemetry & Route 14",
      icon: Bus,
    },
    {
      id: "student",
      label: "Student Hub",
      sub: "Schedule & Tasks",
      icon: GraduationCap,
    },
  ];

  return (
    <header className="sticky top-0 z-50 w-full glass-panel border-b border-white/40 shadow-sm backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo & School Branding (Tenant Selector) */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setRole("roles");
                router.push("/");
              }}
              className="flex items-center gap-2 text-left group"
              title="Switch Hub / Return to Roles"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white font-bold shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
                <span className="text-xl">OS</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-black tracking-tight text-xl text-slate-900 group-hover:text-emerald-700 transition-colors">
                    Orbitus
                  </span>
                  <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300/60">
                    Live
                  </span>
                </div>
              </div>
            </button>

            <div className="h-6 w-px bg-slate-200 hidden sm:block ml-1" />

            <div className="flex items-center gap-1.5 bg-slate-100/80 px-2.5 py-1 rounded-xl border border-slate-200">
              <School className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <select
                value={currentSchool.id}
                onChange={(e) => setSelectedSchool(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-700 border-none p-0 cursor-pointer focus:ring-0 outline-none"
              >
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} {s.slug === "mad-school" ? "★ (Test)" : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>


          {/* Role switching is deliberately limited to local demo mode. */}
          {isDevMode() && (
            <div className="flex items-center p-1 bg-slate-200/60 backdrop-blur-md rounded-2xl border border-slate-300/40">
              {roles.map((r) => {
              const Icon = r.icon;
              const isActive = pathname.startsWith('/' + r.id);
              return (
                <button
                  key={r.id}
                  onClick={() => router.push('/' + r.id)}
                  className={`flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? "bg-white text-slate-900 shadow-md shadow-slate-950/5 scale-[1.02]"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/40"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-emerald-600" : "text-slate-500"}`} />
                  <div className="text-left">
                    <span className="block leading-none">{r.label}</span>
                    <span className="text-[10px] text-slate-400 font-normal hidden xl:block mt-0.5 leading-none">
                      {r.sub}
                    </span>
                  </div>
                </button>
              );
              })}
            </div>
          )}

          {/* Status Indicators & Student Pill */}
          <div className="hidden lg:flex items-center gap-3">
            {/* Zero Commission Pill (F21) */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border bg-purple-50 text-purple-800 border-purple-200">
              <Sparkles className="w-3.5 h-3.5 text-purple-600" />
              <span>₹0 Commission Leakage Active</span>
            </div>
            {/* Bus Live Status Pill */}
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${
                telemetry.isOffline
                  ? "bg-amber-50 text-amber-800 border-amber-200"
                  : telemetry.delayMinutes > 0
                  ? "bg-rose-50 text-rose-800 border-rose-200"
                  : "bg-emerald-50 text-emerald-800 border-emerald-200"
              }`}
            >
              {telemetry.isOffline ? (
                <WifiOff className="w-3.5 h-3.5 text-amber-600" />
              ) : telemetry.delayMinutes > 0 ? (
                <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
              ) : (
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
              )}
              <span>
                {telemetry.isOffline
                  ? "Dead Reckoning (Offline)"
                  : telemetry.delayMinutes > 0
                  ? `Bus +${telemetry.delayMinutes}m Delay`
                  : `Bus 14: ${telemetry.speed} km/h`}
              </span>
            </div>

            {/* Fee Status Pill */}
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${
                feeState.status === "settled"
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : "bg-blue-50 text-blue-800 border-blue-200"
              }`}
            >
              {feeState.status === "settled" ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <CreditCard className="w-3.5 h-3.5 text-blue-600" />
              )}
              <span>{feeState.status === "settled" ? "Fees Settled" : "₹35,500 Due"}</span>
            </div>

            {/* Student Avatar */}
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center font-medium text-xs shadow-sm">
                AS
              </div>
              <div className="text-left text-xs leading-tight">
                <span className="font-bold text-slate-800 block">Aarav S.</span>
                <span className="text-slate-400">Class 9-B</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
