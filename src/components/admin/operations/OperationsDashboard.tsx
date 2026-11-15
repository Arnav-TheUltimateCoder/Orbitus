"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Users, Calendar, AlertCircle, Plus, Shield, Clock, CheckCircle2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

// Fallback data
const DEMO_VISITORS = [
  { id: "1", name: "Ramesh Kumar", phone: "+91 9876543210", purpose: "Admission Enquiry", host_name: "Front Desk", check_in: new Date().toISOString(), status: "checked_in" },
  { id: "2", name: "Anita Sharma", phone: "+91 9876543211", purpose: "Meet Principal", host_name: "Dr. Smith", check_in: new Date(Date.now() - 3600000).toISOString(), status: "checked_out" },
];

const DEMO_COMPLAINTS = [
  { id: "1", title: "Water cooler not working in Wing B", status: "open", priority: "high", reported_by: "Teacher A", date: new Date().toISOString() },
  { id: "2", title: "Bus #4 late by 30 mins", status: "resolved", priority: "medium", reported_by: "Parent X", date: new Date(Date.now() - 86400000).toISOString() },
];

const DEMO_PTM = [
  { id: "1", title: "Term 1 PTM - Grade 9 & 10", date: new Date(Date.now() + 86400000 * 5).toISOString(), status: "scheduled", classes: "Grade 9, 10" },
];

export function OperationsDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"visitors" | "complaints" | "ptm">("visitors");
  const [loading, setLoading] = useState(true);
  
  const [visitors, setVisitors] = useState(DEMO_VISITORS);
  const [complaints, setComplaints] = useState(DEMO_COMPLAINTS);
  const [ptms, setPtms] = useState(DEMO_PTM);

  useEffect(() => {
    async function fetchData() {
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        if (!sessionData.session) {
          setLoading(false);
          return;
        }
        
        const token = sessionData.session.access_token;
        
        // Fetch Visitors from FastAPI
        try {
          const vRes = await fetch("http://localhost:8000/api/v1/operations/visitors", {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (vRes.ok) {
            const data = await vRes.json();
            if (data && data.length > 0) setVisitors(data);
          }
        } catch (e) {
          console.error("FastAPI fetch error for visitors:", e);
        }
        
        // Fetch PTM from FastAPI
        try {
          const pRes = await fetch("http://localhost:8000/api/v1/operations/ptm", {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (pRes.ok) {
            const data = await pRes.json();
            if (data && data.length > 0) setPtms(data);
          }
        } catch (e) {
          console.error("FastAPI fetch error for PTMs:", e);
        }
        
        // Fetch Complaints from Supabase
        const { data: incData, error: incError } = await supabase
          .from("incidents")
          .select("*")
          .order("created_at", { ascending: false });
          
        if (!incError && incData && incData.length > 0) {
          setComplaints(incData.map(inc => ({
            id: inc.id,
            title: inc.title || inc.description?.substring(0, 50) || "Incident",
            status: inc.status,
            priority: inc.severity || "medium",
            reported_by: inc.reported_by || "System",
            date: inc.created_at
          })));
        }

      } catch (err) {
        console.error("Error fetching operations data:", err);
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
          <button onClick={() => router.push("/admin")} className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900 mb-3">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
          </button>
          <h1 className="text-3xl font-black tracking-tight text-slate-950">Operations Center</h1>
          <p className="mt-1 text-sm text-slate-500">Manage visitors, complaints, and PTM scheduling.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab("visitors")}
          className={`pb-3 px-4 text-sm font-bold border-b-2 transition-colors ${
            activeTab === "visitors" ? "border-emerald-500 text-emerald-700" : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          <span className="flex items-center gap-2"><Users className="w-4 h-4" /> Visitor Gate Pass</span>
        </button>
        <button
          onClick={() => setActiveTab("complaints")}
          className={`pb-3 px-4 text-sm font-bold border-b-2 transition-colors ${
            activeTab === "complaints" ? "border-emerald-500 text-emerald-700" : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          <span className="flex items-center gap-2"><AlertCircle className="w-4 h-4" /> Complaints</span>
        </button>
        <button
          onClick={() => setActiveTab("ptm")}
          className={`pb-3 px-4 text-sm font-bold border-b-2 transition-colors ${
            activeTab === "ptm" ? "border-emerald-500 text-emerald-700" : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          <span className="flex items-center gap-2"><Calendar className="w-4 h-4" /> PTM Scheduling</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="min-h-[400px]">
        {loading ? (
          <div className="flex items-center justify-center h-64 text-slate-400">
            <Clock className="w-6 h-6 animate-spin mr-2" /> Loading operations data...
          </div>
        ) : (
          <>
            {activeTab === "visitors" && <VisitorsTab visitors={visitors} />}
            {activeTab === "complaints" && <ComplaintsTab complaints={complaints} />}
            {activeTab === "ptm" && <PTMTab ptms={ptms} />}
          </>
        )}
      </div>
    </div>
  );
}

function VisitorsTab({ visitors }: { visitors: any[] }) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-bold text-slate-800">Active Visitors</h2>
        <button className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-bold shadow-sm hover:bg-emerald-700 flex items-center gap-2">
          <Plus className="w-4 h-4" /> New Pass
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visitors.map(v => (
          <div key={v.id} className="rounded-2xl bg-white/80 backdrop-blur-md border border-slate-200/60 p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-3">
              <div className="px-2.5 py-1 rounded-full bg-slate-100 text-xs font-bold text-slate-600 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" />
                Gate Pass
              </div>
              <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${v.status === 'checked_in' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                {v.status === 'checked_in' ? 'Inside School' : 'Checked Out'}
              </span>
            </div>
            
            <h3 className="text-lg font-bold text-slate-900">{v.name}</h3>
            <p className="text-sm text-slate-500 mt-1">{v.phone}</p>
            
            <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Host:</span>
                <span className="font-medium text-slate-800">{v.host_name}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Purpose:</span>
                <span className="font-medium text-slate-800">{v.purpose}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Check-in:</span>
                <span className="font-medium text-slate-800">{new Date(v.check_in).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
              </div>
            </div>
          </div>
        ))}
        {visitors.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-400">
            No visitors recorded today.
          </div>
        )}
      </div>
    </div>
  );
}

function ComplaintsTab({ complaints }: { complaints: any[] }) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-bold text-slate-800">Support & Complaints</h2>
        <button className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-bold shadow-sm hover:bg-emerald-700 flex items-center gap-2">
          <Plus className="w-4 h-4" /> Log Issue
        </button>
      </div>

      <div className="rounded-2xl bg-white/80 backdrop-blur-md border border-slate-200/60 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600 min-w-[600px]">
            <thead className="bg-slate-50/50 border-b border-slate-200 text-slate-500 font-medium">
              <tr>
                <th className="px-6 py-4">Issue</th>
                <th className="px-6 py-4">Reported By</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Priority</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {complaints.map(c => (
                <tr key={c.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900">{c.title}</td>
                  <td className="px-6 py-4">{c.reported_by}</td>
                  <td className="px-6 py-4">{new Date(c.date).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      c.priority === 'high' ? 'bg-red-50 text-red-700' :
                      c.priority === 'low' ? 'bg-blue-50 text-blue-700' :
                      'bg-amber-50 text-amber-700'
                    }`}>
                      {String(c.priority).toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {c.status === 'resolved' || c.status === 'closed' ? (
                      <span className="flex items-center gap-1.5 text-emerald-600 font-medium">
                        <CheckCircle2 className="w-4 h-4" /> Resolved
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-amber-600 font-medium">
                        <Clock className="w-4 h-4" /> {c.status}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {complaints.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    No issues found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function PTMTab({ ptms }: { ptms: any[] }) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-bold text-slate-800">PTM Schedule</h2>
        <button className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-bold shadow-sm hover:bg-emerald-700 flex items-center gap-2">
          <Plus className="w-4 h-4" /> Schedule PTM
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ptms.map(p => (
          <div key={p.id} className="rounded-2xl bg-white/80 backdrop-blur-md border border-slate-200/60 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  <Calendar className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 uppercase">
                  {p.status || "Scheduled"}
                </span>
              </div>
              
              <h3 className="text-lg font-bold text-slate-900 mt-4">{p.title}</h3>
              
              <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span className="font-medium">{new Date(p.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Users className="w-4 h-4 text-slate-400" />
                  <span className="font-medium">Classes: {p.classes || p.classes_involved || "All"}</span>
                </div>
              </div>
            </div>
            
            <div className="mt-6 flex gap-2">
              <button className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-bold transition-colors">
                View Slots
              </button>
              <button className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-sm font-bold transition-colors">
                Notify Parents
              </button>
            </div>
          </div>
        ))}
        {ptms.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-400">
            No upcoming PTMs scheduled.
          </div>
        )}
      </div>
    </div>
  );
}
