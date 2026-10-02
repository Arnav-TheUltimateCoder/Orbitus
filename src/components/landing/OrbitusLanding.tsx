"use client";

import { useState } from "react";
import { useCampusStore } from "@/context/CampusContext";
import { ArrowRight, BookOpen, Bus, CheckCircle2, ShieldCheck, Sparkles, Users } from "lucide-react";
import type { AppRole } from "@/lib/auth";

const outcomes = [
  ["Live operations", "Transport, attendance, notices, and incidents in one protected system.", Bus],
  ["Learning momentum", "Teacher tools that turn curriculum into measurable student progress.", BookOpen],
  ["Family confidence", "One calm place for the information parents need, exactly when they need it.", Users],
  ["Leadership clarity", "A focused command center for the moments that need a school leader’s attention.", ShieldCheck],
];

export default function OrbitusLanding() {
  const { setRole, selectAuthRole } = useCampusStore();
  const [rolePickerOpen, setRolePickerOpen] = useState(false);
  const roles: { id: AppRole; title: string; detail: string }[] = [
    { id: "parent", title: "Parent", detail: "Family updates, fees, and transport" },
    { id: "student", title: "Student", detail: "Learning tasks and class schedule" },
    { id: "teacher", title: "Teacher", detail: "Attendance and AI teaching studio" },
    { id: "admin", title: "School admin", detail: "Command center and operations" },
    { id: "driver", title: "Driver", detail: "Live trip and passenger safety" },
  ];

  return (
    <main className="min-h-[100dvh] bg-[#071a1d] text-white overflow-hidden">
      <nav className="max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between">
        <button onClick={() => setRole("landing")} className="flex items-center gap-3 text-left" aria-label="Orbitus home">
          <span className="w-10 h-10 rounded-2xl bg-emerald-400 text-[#071a1d] grid place-items-center font-black tracking-tighter">O</span>
          <span className="font-black tracking-tight text-xl">orbitus</span>
        </button>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setRole("register")}
            className="hidden sm:inline-flex rounded-full px-4 py-2 text-xs font-bold border border-emerald-400/40 text-emerald-300 hover:bg-emerald-400/10 active:scale-[0.98] transition"
          >
            Register School / College
          </button>
          <button
            onClick={() => setRole("roles")}
            className="rounded-full px-5 py-2.5 text-sm font-bold bg-white text-[#071a1d] hover:bg-emerald-100 active:scale-[0.98] transition"
          >
            Sign in
          </button>
        </div>
      </nav>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-12 pb-20 lg:pt-20 lg:pb-28 grid lg:grid-cols-12 gap-12 items-end">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 text-emerald-300 text-sm font-bold mb-7">
            <span className="w-2 h-2 rounded-full bg-emerald-400" /> The connected digital campus platform
          </div>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl tracking-[-0.06em] leading-[0.94] font-black max-w-3xl">
            A clearer day for every person in school.
          </h1>
          <p className="mt-7 text-lg text-slate-300 leading-relaxed max-w-xl">
            Orbitus brings the essential moments of a school day into one trusted, real-time experience for families, educators, drivers, and leaders.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <button
              onClick={() => setRole("roles")}
              className="rounded-full px-6 py-3.5 bg-emerald-400 text-[#071a1d] font-extrabold hover:bg-emerald-300 active:scale-[0.98] transition inline-flex gap-2 items-center"
            >
              Enter Orbitus <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setRole("register")}
              className="rounded-full px-6 py-3.5 border border-emerald-400/50 bg-emerald-400/10 text-emerald-200 font-bold hover:bg-emerald-400/20 active:scale-[0.98] transition"
            >
              Register Campus (Test Setup)
            </button>
            <a
              href="#roles"
              className="rounded-full px-6 py-3.5 border border-white/20 text-white font-bold hover:border-emerald-300 hover:text-emerald-200 active:scale-[0.98] transition"
            >
              Explore the hubs
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[350px] rounded-[28px] border border-emerald-200/20 bg-gradient-to-br from-emerald-400/20 via-teal-900/30 to-slate-900/50 overflow-hidden p-6 shadow-2xl shadow-black/30">
          <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-emerald-300/30 blur-3xl" />
          <div className="relative h-full flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs font-bold text-emerald-100">
              <span>ORBITUS LIVE</span><span className="px-2 py-1 rounded-full bg-emerald-300/15">All systems connected</span>
            </div>
            <div className="space-y-3">
              <div className="ml-8 p-4 rounded-2xl bg-white text-[#071a1d] shadow-lg shadow-emerald-950/20">
                <div className="flex justify-between items-center"><span className="font-black">Bus route is live</span><Bus className="w-5 h-5 text-emerald-700" /></div>
                <p className="text-sm text-slate-500 mt-1">Arrival updates are shared safely with the right families.</p>
              </div>
              <div className="mr-10 p-4 rounded-2xl border border-white/15 bg-slate-950/45 backdrop-blur">
                <div className="flex gap-3 items-center"><CheckCircle2 className="w-5 h-5 text-emerald-300" /><span className="font-bold">Attendance is in sync</span></div>
                <p className="text-sm text-slate-300 mt-1">A teacher’s update reaches the family hub without a follow-up call.</p>
              </div>
              <div className="ml-4 flex gap-3 items-center text-sm text-emerald-100 font-semibold"><ShieldCheck className="w-5 h-5" /> Role-based, tenant-isolated access</div>
            </div>
          </div>
        </div>
      </section>

      <section id="roles" className="bg-[#f5f8f7] text-[#102a2e] py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl"><p className="text-emerald-700 font-bold mb-3">One platform, four focused experiences</p><h2 className="text-4xl sm:text-5xl tracking-[-0.05em] font-black">Every role gets exactly the right signal.</h2></div>
          <div className="mt-12 grid md:grid-cols-12 gap-5">
            {outcomes.map(([title, copy, Icon], index) => {
              const span = index === 0 ? "md:col-span-6" : index === 3 ? "md:col-span-12" : "md:col-span-3";
              return <article key={title as string} className={`${span} rounded-[24px] p-6 min-h-[230px] flex flex-col justify-between ${index === 0 ? "bg-[#103d42] text-white" : "bg-white border border-emerald-950/10"}`}>
                <div className={`w-11 h-11 rounded-2xl grid place-items-center ${index === 0 ? "bg-emerald-300 text-[#103d42]" : "bg-emerald-100 text-emerald-800"}`}><Icon className="w-5 h-5" /></div>
                <div><h3 className="text-xl font-black">{title as string}</h3><p className={`mt-2 text-sm leading-relaxed ${index === 0 ? "text-slate-200" : "text-slate-600"}`}>{copy as string}</p></div>
              </article>;
            })}
          </div>
          <div className="mt-5 rounded-[24px] bg-emerald-200 p-7 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
            <div><h3 className="text-2xl font-black">Built for the whole school, not another isolated tool.</h3><p className="mt-1 text-[#275157]">Orbitus keeps important context moving without exposing the wrong data to the wrong person.</p></div>
            <button onClick={() => setRole("roles")} className="shrink-0 rounded-full px-6 py-3 bg-[#103d42] text-white font-bold hover:bg-[#071a1d] active:scale-[0.98] transition">Choose your hub</button>
          </div>
        </div>
      </section>

      <footer className="max-w-7xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-slate-400">
        <span>Orbitus school operations</span>
        <div className="flex items-center gap-4">
          <button onClick={() => setRole("register")} className="text-emerald-400 hover:underline">
            Register School / College
          </button>
          <span>•</span>
          <button onClick={() => setRole("roles")} className="text-slate-300 hover:text-white">
            Role Hub Gateway
          </button>
          <span>•</span>
          <span className="inline-flex gap-2 items-center"><Sparkles className="w-4 h-4 text-emerald-300" /> Designed around the school day</span>
        </div>
      </footer>
      {rolePickerOpen && <div className="fixed inset-0 z-[100] bg-[#071a1d]/80 backdrop-blur-sm p-5 grid place-items-center">
        <div className="w-full max-w-3xl rounded-[28px] bg-white p-6 sm:p-8 text-[#102a2e] shadow-2xl">
          <div className="flex justify-between gap-5">
            <div>
              <p className="text-sm font-bold text-emerald-700">MAD School demo workspace</p>
              <h2 className="mt-1 text-3xl font-black tracking-tight">Which Orbitus hub do you need?</h2>
              <p className="mt-2 text-sm text-slate-500">Choose your role to continue to its secure sign-in, or register your institution.</p>
            </div>
            <button onClick={() => setRolePickerOpen(false)} className="h-10 px-3 rounded-xl text-sm font-bold text-slate-500 hover:bg-slate-100">Close</button>
          </div>
          <div className="mt-7 grid sm:grid-cols-2 gap-3">
            {roles.map((role) => (
              <button key={role.id} onClick={() => selectAuthRole(role.id)} className="text-left p-5 rounded-2xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 active:scale-[0.99] transition">
                <span className="font-black text-lg">{role.title}</span>
                <span className="block mt-1 text-sm text-slate-500">{role.detail}</span>
              </button>
            ))}
          </div>
          <div className="mt-5 pt-4 border-t border-slate-100 flex justify-between items-center text-xs">
            <span className="text-slate-400">Need a test sandbox for your school or college?</span>
            <button onClick={() => { setRolePickerOpen(false); setRole("register"); }} className="font-bold text-emerald-700 hover:underline">
              Register School / College &rarr;
            </button>
          </div>
        </div>
      </div>}
    </main>
  );
}

