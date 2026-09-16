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

  return (
    <div className="max-w-7xl mx-auto space-y-8 p-4 pb-20">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <button onClick={() => router.push("/")} className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900 mb-3">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Orbitus
          </button>
          <h1 className="text-3xl font-black tracking-tight text-slate-950">Command Center</h1>
          <p className="mt-1 text-sm text-slate-500">Real-time operational overview.</p>
        </div>
        <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold inline-flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Live operations
        </div>
      </div>

      {/* TOP METRICS ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="rounded-2xl bg-white/80 backdrop-blur-md border border-slate-200/60 p-6 flex flex-col justify-between hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex justify-between items-start">
            <p className="text-sm font-medium text-slate-500">Total Students</p>
            <Users className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="mt-4">
            <p className="text-3xl font-black text-slate-900">{metrics.totalStudents}</p>
            <p className="text-xs text-emerald-600 font-medium mt-1">Active enrollments</p>
          </div>
        </div>

        <div className="rounded-2xl bg-white/80 backdrop-blur-md border border-slate-200/60 p-6 flex flex-col justify-between hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex justify-between items-start">
            <p className="text-sm font-medium text-slate-500">Present Today</p>
            <ClipboardCheck className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="mt-4">
            <p className="text-3xl font-black text-slate-900">{metrics.presentToday}</p>
            <p className="text-xs text-slate-500 mt-1">out of {metrics.totalStudents}</p>
          </div>
        </div>

        <div className="rounded-2xl bg-white/80 backdrop-blur-md border border-slate-200/60 p-6 flex flex-col justify-between hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex justify-between items-start">
            <p className="text-sm font-medium text-slate-500">Fee Status</p>
            <IndianRupee className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="mt-4">
            <p className="text-xl font-black text-slate-900 flex items-center gap-1">
              <span className="text-emerald-600">₹{metrics.feeCollected.toLocaleString()}</span>
              <span className="text-sm text-slate-400 font-normal"> / ₹{metrics.feePending.toLocaleString()}</span>
            </p>
            <p className="text-xs text-slate-500 mt-1">Collected vs Pending</p>
          </div>
        </div>

        <div className="rounded-2xl bg-white/80 backdrop-blur-md border border-slate-200/60 p-6 flex flex-col justify-between hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex justify-between items-start">
            <p className="text-sm font-medium text-slate-500">Active Buses</p>
            <Bus className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="mt-4">
            <p className="text-3xl font-black text-slate-900">{metrics.activeBuses}</p>
            <p className="text-xs text-emerald-600 font-medium mt-1">On route</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* EXCEPTION ALERTS PANEL */}
        <div className="lg:col-span-2 space-y-6">
          <section className="rounded-2xl bg-white/80 backdrop-blur-md border border-slate-200/60 p-6">
            <div className="flex items-center gap-2 mb-6">
              <ShieldAlert className="w-5 h-5 text-amber-500" />
              <h2 className="text-lg font-bold text-slate-900">Attention Required</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center justify-between p-4 rounded-xl bg-amber-50/50 border border-amber-100">
                <div>
                  <p className="text-sm font-bold text-amber-900">Students Absent</p>
                  <p className="text-xs text-amber-700/70 mt-0.5">Need to verify leave</p>
                </div>
                <div className="text-xl font-black text-amber-600">{exceptions.absentToday}</div>
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl bg-red-50/50 border border-red-100">
                <div>
                  <p className="text-sm font-bold text-red-900">Unresolved Incidents</p>
                  <p className="text-xs text-red-700/70 mt-0.5">Awaiting action</p>
                </div>
                <div className="text-xl font-black text-red-600">{exceptions.unresolvedIncidents}</div>
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div>
                  <p className="text-sm font-bold text-slate-900">Pending Approvals</p>
                  <p className="text-xs text-slate-500 mt-0.5">Leaves, documents</p>
                </div>
                <div className="text-xl font-black text-slate-700">{exceptions.pendingApprovals}</div>
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl bg-blue-50/50 border border-blue-100">
                <div>
                  <p className="text-sm font-bold text-blue-900">Buses Delayed</p>
                  <p className="text-xs text-blue-700/70 mt-0.5">Check telemetry</p>
                </div>
                <div className="text-xl font-black text-blue-600">{exceptions.busesDelayed}</div>
              </div>
            </div>
          </section>

          {/* CLASS-WISE STRENGTH TABLE */}
          <section className="rounded-2xl bg-white/80 backdrop-blur-md border border-slate-200/60 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-slate-400" />
              Class Strength
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-slate-500 font-medium">
                  <tr>
                    <th className="px-4 py-3 rounded-tl-xl rounded-bl-xl">Section</th>
                    <th className="px-4 py-3 rounded-tr-xl rounded-br-xl text-right">Students</th>
                  </tr>
                </thead>
                <tbody>
                  {classStrength.length === 0 ? (
                    <tr>
                      <td colSpan={2} className="px-4 py-8 text-center text-slate-400">No classes configured</td>
                    </tr>
                  ) : classStrength.map((c) => (
                    <tr key={c.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                      <td className="px-4 py-3 font-medium text-slate-800">{c.name}</td>
                      <td className="px-4 py-3 text-right">{c.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-6">
          {/* QUICK ACTIONS */}
          <section className="rounded-2xl bg-[#103d42] text-white p-6 shadow-lg">
            <p className="text-emerald-200 text-sm font-bold mb-4">QUICK ACTIONS</p>
            <div className="space-y-3">
              <button onClick={() => router.push("/admin/students")} className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors text-sm font-bold text-left">
                Student Management <ArrowLeft className="w-4 h-4" style={{transform: "rotate(135deg)"}} />
              </button>
              <button onClick={() => router.push("/admin/comms")} className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors text-sm font-bold text-left">
                Communication Center <ArrowLeft className="w-4 h-4" style={{transform: "rotate(135deg)"}} />
              </button>
              <button onClick={() => router.push("/admin/reports")} className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors text-sm font-bold text-left">
                Reports & Analytics <ArrowLeft className="w-4 h-4" style={{transform: "rotate(135deg)"}} />
              </button>
              <button onClick={() => router.push("/admin/teachers")} className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors text-sm font-bold text-left">
                Staff Management <ArrowLeft className="w-4 h-4" style={{transform: "rotate(135deg)"}} />
              </button>
              <button onClick={() => router.push("/admin/fees")} className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors text-sm font-bold text-left">
                Fee & Finance <ArrowLeft className="w-4 h-4" style={{transform: "rotate(135deg)"}} />
              </button>
              <button onClick={() => router.push("/admin/academics")} className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors text-sm font-bold text-left">
                Academics & Exams <ArrowLeft className="w-4 h-4" style={{transform: "rotate(135deg)"}} />
              </button>
              <button onClick={() => router.push("/admin/system")} className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors text-sm font-bold text-left">
                System Governance & Backup <ArrowLeft className="w-4 h-4" style={{transform: "rotate(135deg)"}} />
              </button>
            </div>
          </section>

          {/* RECENT ACTIVITY FEED */}
          <section className="rounded-2xl bg-white/80 backdrop-blur-md border border-slate-200/60 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-slate-400" />
              Activity Feed
            </h2>
            <div className="space-y-4">
              {activities.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4">No recent activity.</p>
              ) : activities.map((log) => (
                <div key={log.id} className="flex gap-3 text-sm">
                  <div className="mt-0.5 shrink-0">
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">{log.action}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{log.resource} • {new Date(log.created_at).toLocaleTimeString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
