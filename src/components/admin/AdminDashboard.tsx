"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Users, Bus, IndianRupee, AlertTriangle, CheckCircle2, ShieldAlert, FileText, ClipboardCheck, Bell, Activity } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useCampusStore } from "@/context/CampusContext";

import { useRouter } from "next/navigation";

// Fallback data
const DEMO_METRICS = {
  totalStudents: 4,
  presentToday: 3,
  feeCollected: 50000,
  feePending: 25000,
  activeBuses: 1,
};

const DEMO_EXCEPTIONS = {
  absentToday: 1,
  busesDelayed: 0,
  pendingFee: 25000,
  unresolvedIncidents: 0,
  pendingApprovals: 0,
};

const DEMO_ACTIVITY = [
  { id: "1", action: "attendance.marked", resource: "attendance", created_at: new Date().toISOString() },
  { id: "2", action: "payment.verified", resource: "payments", created_at: new Date(Date.now() - 3600000).toISOString() },
];

const DEMO_CLASS_STRENGTH = [
  { id: "s1", name: "Grade 9 - A", count: 2 },
  { id: "s2", name: "Grade 10 - B", count: 2 },
];

import { PremiumCard } from "@/components/ui/PremiumCard";
import { motion } from "framer-motion";

export function AdminDashboard() {
  const router = useRouter();
  const [metrics, setMetrics] = useState(DEMO_METRICS);
  const [exceptions, setExceptions] = useState(DEMO_EXCEPTIONS);
  const [activities, setActivities] = useState(DEMO_ACTIVITY);
  const [classStrength, setClassStrength] = useState(DEMO_CLASS_STRENGTH);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const { data: session } = await supabase.auth.getSession();
        if (!session.session) {
          // If no auth, stick to demo data
          setLoading(false);
          return;
        }

        const today = new Date().toISOString().split("T")[0];

        // Fetch Total Students
        const { count: studentsCount } = await supabase
          .from("students")
          .select("*", { count: "exact", head: true })
          .eq("is_active", true);

        // Fetch Present Today
        const { count: presentCount } = await supabase
          .from("attendance")
          .select("*", { count: "exact", head: true })
          .eq("session_date", today)
          .eq("status", "present");
          
        // Fetch Absent Today
        const { count: absentCount } = await supabase
          .from("attendance")
          .select("*", { count: "exact", head: true })
          .eq("session_date", today)
          .eq("status", "absent");

        // Fetch Invoices
        const { data: invoices } = await supabase
          .from("invoices")
          .select("total_amount, status");
          
        let feeCollected = 0;
        let feePending = 0;
        invoices?.forEach(inv => {
          if (inv.status === "paid" || inv.status === "settled") feeCollected += inv.total_amount;
          else if (inv.status === "unpaid" || inv.status === "overdue") feePending += inv.total_amount;
        });

        // Fetch Active Buses
        const { count: busesCount } = await supabase
          .from("routes")
          .select("*", { count: "exact", head: true })
          .eq("is_active", true);
          
        // Fetch Delayed Buses
        const { count: delayedCount } = await supabase
          .from("bus_telemetry")
          .select("*", { count: "exact", head: true })
          .gt("delay_minutes", 0);
          
        // Fetch Unresolved Incidents
        const { count: incidentCount } = await supabase
          .from("incidents")
          .select("*", { count: "exact", head: true })
          .not("status", "in", '("resolved","closed")');
          
        // Fetch Pending Approvals
        const { count: approvalsCount } = await supabase
          .from("approvals")
          .select("*", { count: "exact", head: true })
          .eq("status", "pending");

        // Fetch Recent Activity
        const { data: auditLogs } = await supabase
          .from("audit_logs")
          .select("id, action, resource, created_at")
          .order("created_at", { ascending: false })
          .limit(10);
          
        // Fetch Class Strength
        // Because joining via count can be tricky with Supabase JS if no foreign key is perfectly configured,
        // we'll fetch sections and students
        const { data: sections } = await supabase.from("sections").select("id, name, classes(name)");
        const { data: allStudents } = await supabase.from("students").select("section_id").eq("is_active", true);
        
        const strengthData = (sections || []).map(sec => {
          const className = sec.classes ? (sec.classes as any).name : "";
          return {
            id: sec.id,
            name: `${className} - ${sec.name}`,
            count: allStudents?.filter(s => s.section_id === sec.id).length || 0
          };
        });

        // If we have actual data, update state, otherwise stick to demo data
        if (studentsCount !== null) {
          setMetrics({
            totalStudents: studentsCount,
            presentToday: presentCount || 0,
            feeCollected,
            feePending,
            activeBuses: busesCount || 0,
          });
          
          setExceptions({
            absentToday: absentCount || 0,
            busesDelayed: delayedCount || 0,
            pendingFee: feePending,
            unresolvedIncidents: incidentCount || 0,
            pendingApprovals: approvalsCount || 0,
          });
          
          if (auditLogs) setActivities(auditLogs);
          if (strengthData.length > 0) setClassStrength(strengthData);
        }

      } catch (err) {
        console.error("Error fetching admin metrics:", err);
      } finally {
        setLoading(false);
      }
    }
    
    fetchData();
  }, []);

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
    <div className="max-w-[1600px] mx-auto space-y-12 p-4 md:p-8 lg:px-12 xl:px-16 animate-in fade-in duration-1000">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200/50 dark:border-white/5 pb-8">
        <div>
          <button onClick={() => router.push("/")} className="inline-flex items-center gap-1.5 text-xs font-bold text-orbitus-gold hover:text-orbitus-gold/80 mb-4 transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Orbitus
          </button>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-zinc-950 dark:text-white">Command Center</h1>
          <p className="mt-2 text-base text-zinc-500 dark:text-white/50">Real-time operational overview.</p>
        </div>
        <div className="px-4 py-2.5 rounded-full bg-orbitus-gold/10 border border-orbitus-gold/20 text-orbitus-gold text-xs font-bold inline-flex items-center gap-2 shadow-[0_0_15px_rgba(212,175,55,0.15)]">
          <span className="w-2 h-2 rounded-full bg-orbitus-gold animate-pulse" /> Live operations
        </div>
      </div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="space-y-12"
      >
        {/* TOP METRICS ROW */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          <PremiumCard variants={itemVariants} className="hover:-translate-y-1" innerClassName="p-6 md:p-8 cursor-pointer">
            <div className="flex justify-between items-start">
              <p className="text-sm font-semibold text-zinc-500 dark:text-white/50 tracking-wide uppercase">Total Students</p>
              <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-white/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-zinc-900 dark:text-white" />
              </div>
            </div>
            <div className="mt-6">
              <p className="text-4xl font-black tracking-tighter text-zinc-950 dark:text-white">{metrics.totalStudents}</p>
              <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-2">Active enrollments</p>
            </div>
          </PremiumCard>

          <PremiumCard variants={itemVariants} className="hover:-translate-y-1" innerClassName="p-6 md:p-8 cursor-pointer">
            <div className="flex justify-between items-start">
              <p className="text-sm font-semibold text-zinc-500 dark:text-white/50 tracking-wide uppercase">Present Today</p>
              <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-white/10 flex items-center justify-center">
                <ClipboardCheck className="w-5 h-5 text-zinc-900 dark:text-white" />
              </div>
            </div>
            <div className="mt-6">
              <p className="text-4xl font-black tracking-tighter text-zinc-950 dark:text-white">{metrics.presentToday}</p>
              <p className="text-xs font-bold text-zinc-500 dark:text-white/40 mt-2">out of {metrics.totalStudents}</p>
            </div>
          </PremiumCard>

          <PremiumCard variants={itemVariants} className="hover:-translate-y-1" innerClassName="p-6 md:p-8 cursor-pointer">
            <div className="flex justify-between items-start">
              <p className="text-sm font-semibold text-zinc-500 dark:text-white/50 tracking-wide uppercase">Fee Status</p>
              <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-white/10 flex items-center justify-center">
                <IndianRupee className="w-5 h-5 text-zinc-900 dark:text-white" />
              </div>
            </div>
            <div className="mt-6">
              <p className="text-2xl font-black tracking-tighter text-zinc-950 dark:text-white flex items-center gap-1.5">
                <span className="text-zinc-950 dark:text-white">₹{metrics.feeCollected.toLocaleString()}</span>
                <span className="text-base text-zinc-400 dark:text-white/30 font-semibold">/ ₹{metrics.feePending.toLocaleString()}</span>
              </p>
              <p className="text-xs font-bold text-zinc-500 dark:text-white/40 mt-2">Collected vs Pending</p>
            </div>
          </PremiumCard>

          <PremiumCard variants={itemVariants} glow className="hover:-translate-y-1" innerClassName="p-6 md:p-8 cursor-pointer">
            <div className="flex justify-between items-start">
              <p className="text-sm font-semibold text-zinc-500 dark:text-white/50 tracking-wide uppercase">Active Buses</p>
              <div className="w-10 h-10 rounded-xl bg-orbitus-gold/20 flex items-center justify-center border border-orbitus-gold/30">
                <Bus className="w-5 h-5 text-orbitus-gold" />
              </div>
            </div>
            <div className="mt-6">
              <p className="text-4xl font-black tracking-tighter text-zinc-950 dark:text-white">{metrics.activeBuses}</p>
              <p className="text-xs font-bold text-orbitus-gold mt-2">On route right now</p>
            </div>
          </PremiumCard>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* EXCEPTION ALERTS PANEL */}
          <div className="lg:col-span-2 space-y-8">
            <PremiumCard variants={itemVariants}>
              <div className="flex items-center gap-3 font-black text-zinc-950 dark:text-white text-lg tracking-tight mb-8">
                <ShieldAlert className="w-6 h-6 text-amber-500" strokeWidth={2.5} /> Attention Required
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="flex items-center justify-between p-5 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20 transition-all hover:scale-[1.02]">
                  <div>
                    <p className="text-sm font-bold text-amber-900 dark:text-amber-400">Students Absent</p>
                    <p className="text-xs font-medium text-amber-700/70 dark:text-amber-500 mt-1">Need to verify leave</p>
                  </div>
                  <div className="text-2xl font-black text-amber-600 dark:text-amber-400">{exceptions.absentToday}</div>
                </div>

                <div className="flex items-center justify-between p-5 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 transition-all hover:scale-[1.02]">
                  <div>
                    <p className="text-sm font-bold text-rose-900 dark:text-rose-400">Unresolved Incidents</p>
                    <p className="text-xs font-medium text-rose-700/70 dark:text-rose-500 mt-1">Awaiting action</p>
                  </div>
                  <div className="text-2xl font-black text-rose-600 dark:text-rose-400">{exceptions.unresolvedIncidents}</div>
                </div>

                <div className="flex items-center justify-between p-5 rounded-2xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10 transition-all hover:scale-[1.02]">
                  <div>
                    <p className="text-sm font-bold text-zinc-900 dark:text-white">Pending Approvals</p>
                    <p className="text-xs font-medium text-zinc-500 dark:text-white/40 mt-1">Leaves, documents</p>
                  </div>
                  <div className="text-2xl font-black text-zinc-700 dark:text-white/80">{exceptions.pendingApprovals}</div>
                </div>

                <div className="flex items-center justify-between p-5 rounded-2xl bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20 transition-all hover:scale-[1.02]">
                  <div>
                    <p className="text-sm font-bold text-blue-900 dark:text-blue-400">Buses Delayed</p>
                    <p className="text-xs font-medium text-blue-700/70 dark:text-blue-500 mt-1">Check route status</p>
                  </div>
                  <div className="text-2xl font-black text-blue-600 dark:text-blue-400">{exceptions.busesDelayed}</div>
                </div>
              </div>
            </PremiumCard>

            {/* CLASS-WISE STRENGTH TABLE */}
            <PremiumCard variants={itemVariants}>
              <div className="flex items-center gap-3 font-black text-zinc-950 dark:text-white text-lg tracking-tight mb-8">
                <Users className="w-6 h-6 text-zinc-900 dark:text-white" strokeWidth={2.5} /> Class Strength
              </div>
              <div className="overflow-x-auto rounded-[1.25rem] border border-zinc-200 dark:border-white/10">
                <table className="w-full text-left text-sm text-zinc-600 dark:text-white/60">
                  <thead className="bg-zinc-50 dark:bg-white/[0.02] font-semibold">
                    <tr>
                      <th className="px-6 py-4">Section</th>
                      <th className="px-6 py-4 text-right">Students</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-white/5 bg-white dark:bg-transparent">
                    {classStrength.length === 0 ? (
                      <tr>
                        <td colSpan={2} className="px-6 py-10 text-center text-zinc-400 dark:text-white/40 font-medium">No classes configured</td>
                      </tr>
                    ) : classStrength.map((c) => (
                      <tr key={c.id} className="hover:bg-zinc-50/50 dark:hover:bg-white/[0.01] transition-colors">
                        <td className="px-6 py-4 font-semibold text-zinc-900 dark:text-white">{c.name}</td>
                        <td className="px-6 py-4 text-right font-medium">{c.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </PremiumCard>
          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-8">
            {/* QUICK ACTIONS */}
            <PremiumCard variants={itemVariants} className="ring-0 dark:ring-0" innerClassName="bg-zinc-950 dark:bg-zinc-950 p-6 shadow-2xl hover:bg-zinc-950 dark:hover:bg-zinc-950">
              <p className="text-orbitus-gold text-xs font-black tracking-widest uppercase mb-6 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-orbitus-gold" />
                Quick Actions
              </p>
              <div className="space-y-3">
                {[
                  { label: "Student Management", href: "/admin/students" },
                  { label: "Communication Center", href: "/admin/comms" },
                  { label: "Reports & Analytics", href: "/admin/reports" },
                  { label: "Staff Management", href: "/admin/teachers" },
                  { label: "Fee & Finance", href: "/admin/fees" },
                  { label: "Academics & Exams", href: "/admin/academics" },
                  { label: "System Governance", href: "/admin/system" },
                ].map((action, i) => (
                  <button key={i} onClick={() => router.push(action.href)} className="group w-full flex items-center justify-between px-5 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 transition-all duration-300 text-sm font-semibold text-left text-white active:scale-95">
                    {action.label} 
                    <ArrowLeft className="w-4 h-4 text-white/40 group-hover:text-white transition-all duration-300 group-hover:translate-x-1" style={{transform: "rotate(135deg)"}} />
                  </button>
                ))}
              </div>
            </PremiumCard>

            {/* RECENT ACTIVITY FEED */}
            <PremiumCard variants={itemVariants}>
              <div className="flex items-center gap-3 font-black text-zinc-950 dark:text-white text-lg tracking-tight mb-8">
                <Activity className="w-6 h-6 text-zinc-900 dark:text-white" strokeWidth={2.5} /> Activity Feed
              </div>
              <div className="space-y-5">
                {activities.length === 0 ? (
                  <p className="text-sm font-medium text-zinc-500 dark:text-white/40 text-center py-6">No recent activity.</p>
                ) : activities.map((log) => (
                  <div key={log.id} className="flex gap-4 text-sm group">
                    <div className="mt-1 shrink-0">
                      <div className="w-2.5 h-2.5 rounded-full bg-orbitus-gold shadow-[0_0_8px_rgba(212,175,55,0.5)] transition-transform duration-300 group-hover:scale-125" />
                    </div>
                    <div>
                      <p className="font-semibold text-zinc-900 dark:text-white tracking-tight">{log.action}</p>
                      <p className="text-xs font-medium text-zinc-500 dark:text-white/50 mt-1">{log.resource} • {new Date(log.created_at).toLocaleTimeString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </PremiumCard>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
