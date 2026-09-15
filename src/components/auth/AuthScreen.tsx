"use client";

import React, { useState } from "react";
import { useCampusStore } from "@/context/CampusContext";
import {
  DEMO_STAFF_LOGINS,
  emailForAdmission,
  emailForParentPhone,
  isDevMode,
} from "@/lib/auth";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  School,
  Lock,
  KeyRound,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Bus,
  GraduationCap,
  Building2,
} from "lucide-react";

export default function AuthScreen() {
  const { setRole, authIntent, currentSchool, fastLogin } = useCampusStore();
  const staffRole = authIntent === "teacher" || authIntent === "driver" || authIntent === "admin" ? authIntent : null;
  const [isStudent, setIsStudent] = useState(authIntent !== "parent" && authIntent !== null);
  const [parentPhone, setParentPhone] = useState("9876543210");
  const [parentPin, setParentPin] = useState("4209");
  const [admissionNo, setAdmissionNo] = useState(currentSchool.code || "GR-2024-418");
  const [studentPin, setStudentPin] = useState("1408");
  const [staffEmail, setStaffEmail] = useState(
    staffRole === "admin"
      ? currentSchool.adminEmail
      : staffRole
      ? `teacher@${currentSchool.slug}.orbitus`
      : DEMO_STAFF_LOGINS.admin.email
  );
  const [staffPin, setStaffPin] = useState(
    staffRole === "admin"
      ? currentSchool.adminPassword
      : staffRole
      ? "1408"
      : DEMO_STAFF_LOGINS.admin.password
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function signIn(email: string, password: string, fallbackRole: "parent" | "student" | "teacher" | "driver" | "admin") {
    setError("");
    setLoading(true);
    try {
      if (!isSupabaseConfigured()) {
        if (!isDevMode()) {
          setError("Authentication is not configured.");
          return;
        }
        setRole(fallbackRole);
        return;
      }
      const client = createSupabaseBrowserClient();
      if (!client) {
        setError("Authentication is not configured.");
        return;
      }
      const { error: signError } = await client.auth.signInWithPassword({ email, password });
      if (signError) {
        setError(signError.message);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
      
      {/* Ambient Glow Effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] bg-emerald-600/20 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] bg-indigo-600/20 blur-[120px] rounded-full pointer-events-none"></div>

      {/* Top Header Pill */}
      <div className="absolute top-8 flex items-center gap-3 px-4 py-2 rounded-full bg-slate-800/80 border border-slate-700/60 backdrop-blur-md text-slate-300 text-xs font-semibold z-10">
        <School className="w-4 h-4 text-emerald-400" />
        <span>{currentSchool.name} · {currentSchool.city} | CampusOS Cloud</span>
        <span className="w-1 h-1 rounded-full bg-slate-600" />
        <button
          onClick={() => setRole("roles")}
          className="text-emerald-400 hover:text-emerald-300 font-bold transition-colors"
        >
          All Roles &rarr;
        </button>
      </div>


      {/* Center Master Container */}
      <div className="w-full max-w-4xl h-[560px] bg-white rounded-3xl overflow-hidden relative shadow-2xl shadow-black/50 z-10 flex">
        
        {/* PANEL 1: Parent Central Portal (Left Form) */}
        <div 
          className={`absolute top-0 left-0 w-1/2 h-full bg-white p-12 flex flex-col justify-center transition-all duration-700 ease-in-out ${
            isStudent ? "opacity-0 pointer-events-none -translate-x-8" : "opacity-100 pointer-events-auto translate-x-0"
          }`}
        >
          <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Parent Central</h2>
          </div>

          <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); void signIn(emailForParentPhone(parentPhone), parentPin, "parent"); }}>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Registered Mobile Number</label>
              <div className="relative">
                <input 
                  type="text" 
                  value={parentPhone}
                  onChange={(e) => setParentPhone(e.target.value)}
                  className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Secure PIN</label>
              <div className="relative">
                <input 
                  type="password" 
                  value={parentPin}
                  onChange={(e) => setParentPin(e.target.value)}
                  className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl text-lg tracking-widest font-black text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                />
                <KeyRound className="absolute right-3 top-3.5 w-5 h-5 text-slate-400" />
              </div>
              <p className="text-[10px] font-semibold text-slate-400 mt-2 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-emerald-500" /> Default PIN: Last 4 digits of phone
              </p>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-lg shadow-slate-900/20 disabled:opacity-60"
            >
              Unlock Parent Hub <ArrowRight className="w-4 h-4" />
            </button>

            <div className="relative flex items-center justify-center mt-6 mb-6">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200"></div></div>
              <span className="relative bg-white px-3 text-xs text-slate-400 font-semibold uppercase tracking-widest">Or</span>
            </div>

            <button type="button" className="w-full py-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-transform active:scale-95">
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Continue with Registered Gmail
            </button>
          </form>
        </div>

        {/* PANEL 2: Student & Staff Deck (Right Form) */}
        <div 
          className={`absolute top-0 right-0 w-1/2 h-full bg-white p-12 flex flex-col justify-center transition-all duration-700 ease-in-out ${
            !isStudent ? "opacity-0 pointer-events-none translate-x-8" : "opacity-100 pointer-events-auto translate-x-0"
          }`}
        >
          <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">{staffRole ? `${staffRole === "admin" ? "School Admin" : staffRole[0].toUpperCase() + staffRole.slice(1)} Access` : "Student Deck"}</h2>
          </div>

          <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); void signIn(staffRole ? staffEmail : emailForAdmission(admissionNo), staffRole ? staffPin : studentPin, staffRole || "student"); }}>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{staffRole ? "School email" : "Admission / GR Number"}</label>
              <div className="relative">
                <input 
                  type="text" 
                  value={staffRole ? staffEmail : admissionNo}
                  onChange={(e) => staffRole ? setStaffEmail(e.target.value) : setAdmissionNo(e.target.value)}
                  className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Secure PIN</label>
              <div className="relative">
                <input 
                  type="password" 
                  value={staffRole ? staffPin : studentPin}
                  onChange={(e) => staffRole ? setStaffPin(e.target.value) : setStudentPin(e.target.value)}
                  className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl text-lg tracking-widest font-black text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
                <Lock className="absolute right-3 top-3.5 w-5 h-5 text-slate-400" />
              </div>
              <p className="text-[10px] font-semibold text-slate-400 mt-2 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-indigo-500" /> {staffRole ? "Use the school-issued password" : "Default PIN: Date of Birth (DDMM)"}
              </p>
            </div>

            <button 
              type="submit"
              className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-lg shadow-indigo-600/25"
            >
              {staffRole ? "Continue to workspace" : "Launch Student Deck"} <ArrowRight className="w-4 h-4" />
            </button>

            <div className="relative flex items-center justify-center mt-6 mb-6">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200"></div></div>
              <span className="relative bg-white px-3 text-xs text-slate-400 font-semibold uppercase tracking-widest">Or</span>
            </div>

            <button type="button" className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-transform active:scale-95">
              Continue with GitHub Edu
            </button>
          </form>
        </div>

        {/* PANEL 3: Sliding Color Overlay */}
        <div 
          className={`absolute top-0 left-0 w-1/2 h-full bg-gradient-to-br from-teal-700 to-emerald-600 z-20 flex items-center justify-center p-12 text-center text-white transition-transform duration-700 ease-in-out ${
            !isStudent ? "translate-x-full" : "translate-x-0"
          }`}
          style={{ boxShadow: "inset 0 0 40px rgba(0,0,0,0.1)" }}
        >
          <div className="flex flex-col items-center max-w-sm">
            <School className="w-12 h-12 mb-6 opacity-90" />
            
            <h3 className="text-3xl font-black tracking-tight mb-4 leading-tight">
              {!isStudent ? "Student or Faculty?" : "Parent or Guardian?"}
            </h3>
            
            <p className="text-sm font-medium text-emerald-100 mb-8 leading-relaxed">
              {!isStudent 
                ? "Switch over to access your curriculum, submit assignments, or manage your classroom."
                : "Switch over to track bus telemetry, pay fees seamlessly, and monitor academic progress."}
            </p>
            
            <button
              onClick={() => setIsStudent(!isStudent)}
              className="px-8 py-3 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-sm border border-white/40 text-white font-bold text-sm transition-all active:scale-95"
            >
              {!isStudent ? "Switch to Student View" : "Switch to Parent View"}
            </button>
          </div>
        </div>

      </div>

      {/* Demo-only role shortcuts */}
      {isDevMode() && <div className="absolute bottom-8 flex flex-col items-center gap-3 z-10">
        <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Judge Fast-Pass (Hackathon Mode)</p>
        <div className="flex items-center gap-3 p-1.5 bg-slate-800/80 backdrop-blur-md rounded-2xl border border-slate-700/50">
          <button onClick={() => setRole("teacher")} className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-slate-300 hover:bg-slate-700 hover:text-white transition-all">
            <Sparkles className="w-4 h-4 text-purple-400" /> Teacher View
          </button>
          <div className="w-px h-4 bg-slate-700"></div>
          <button onClick={() => setRole("driver")} className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-slate-300 hover:bg-slate-700 hover:text-white transition-all">
            <Bus className="w-4 h-4 text-blue-400" /> Driver HUD
          </button>
          <div className="w-px h-4 bg-slate-700"></div>
          <button onClick={() => setRole("admin")} className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-slate-300 hover:bg-slate-700 hover:text-white transition-all">
            <Building2 className="w-4 h-4 text-emerald-400" /> Admin Core
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-400 font-semibold">
          <button onClick={() => setRole("roles")} className="text-emerald-400 hover:underline">
            &larr; Role Selection Hub
          </button>
          <span>•</span>
          <button onClick={() => setRole("register")} className="text-slate-300 hover:text-white transition-colors">
            Register School / College Portal
          </button>
        </div>
      </div>}

    </div>
  );
}

