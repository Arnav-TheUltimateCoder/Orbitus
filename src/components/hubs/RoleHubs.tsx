"use client";

import { useCampusStore } from "@/context/CampusContext";
import { AlertTriangle, ArrowLeft, BookOpen, Bus, CheckCircle2, ClipboardCheck, Clock3, GraduationCap, ShieldAlert, Users } from "lucide-react";
import { useRouter } from "next/navigation";

function HubTop({ title, copy }: { title: string; copy: string }) {
  const router = useRouter();
  return <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
    <div><button onClick={() => router.push("/")} className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900 mb-3"><ArrowLeft className="w-3.5 h-3.5" /> Back to Orbitus</button><h1 className="text-3xl font-black tracking-tight text-slate-950">{title}</h1><p className="mt-1 text-sm text-slate-500">{copy}</p></div>
    <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold inline-flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Live workspace</div>
  </div>;
}

import { StudentDashboard } from "@/components/student/StudentDashboard";

export function StudentHub() {
  return <StudentDashboard />;
}

import { AdminDashboard } from "@/components/admin/AdminDashboard";

export function AdminCenter() {
  return <AdminDashboard />;
}
