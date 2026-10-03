"use client";

import { useEffect, useState } from "react";
import { 
  Building2, Users, IndianRupee, TrendingUp, 
  Activity, AlertTriangle, ShieldCheck, MapPin, 
  Clock, ServerCrash, Zap, ArrowUpRight, CheckCircle2, XCircle, Mail, Phone, FileText
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

interface PlatformAnalytics {
  totalSchools: number;
  totalUsers: number;
  mrr: number;
  growth: {
    schools: string;
    users: string;
    mrr: string;
  };
}

interface School {
  id: string;
  name: string;
  slug: string;
  city: string;
  state: string;
  is_active: boolean;
  created_at: string;
}

interface RegistrationRequest {
  id: string;
  schoolName: string;
  contactName: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  plan: string;
  date: string;
}

const DEMO_ANALYTICS: PlatformAnalytics = {
  totalSchools: 24,
  totalUsers: 14500,
  mrr: 4800,
  growth: { schools: "+12%", users: "+18%", mrr: "+15%" }
};

const DEMO_SCHOOLS: School[] = [
  { id: "1", name: "Green Valley Public School", slug: "greenvalley", city: "Pune", state: "Maharashtra", is_active: true, created_at: new Date().toISOString() },
  { id: "2", name: "Delhi Public School", slug: "dps-rkpuram", city: "New Delhi", state: "Delhi", is_active: true, created_at: new Date().toISOString() },
  { id: "3", name: "St. Xavier's High", slug: "stxaviers-mumbai", city: "Mumbai", state: "Maharashtra", is_active: false, created_at: new Date().toISOString() }
];

const DEMO_REQUESTS: RegistrationRequest[] = [
  { id: "req_1", schoolName: "Oakridge International", contactName: "Anjali Sharma", email: "director@oakridge.edu.in", phone: "+91 98765 43210", city: "Hyderabad", state: "Telangana", plan: "Enterprise", date: "2 mins ago" },
  { id: "req_2", schoolName: "Sunshine Academy", contactName: "Rahul Verma", email: "admin@sunshine.org", phone: "+91 87654 32109", city: "Bangalore", state: "Karnataka", plan: "Standard", date: "1 hour ago" },
];

export function PlatformDashboard() {
  const router = useRouter();
  const [analytics, setAnalytics] = useState<PlatformAnalytics>(DEMO_ANALYTICS);
  const [schools, setSchools] = useState<School[]>(DEMO_SCHOOLS);
  const [requests, setRequests] = useState<RegistrationRequest[]>(DEMO_REQUESTS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        let headers: Record<string, string> = {};
        if (session) {
          headers = { Authorization: `Bearer ${session.access_token}` };
        } else {
          // If no session, fallback to demo data
          setLoading(false);
          return;
        }

        // Fetch Analytics
        const analyticsRes = await fetch("/api/v1/platform/analytics", { headers });
        if (analyticsRes.ok) {
          const resData = await analyticsRes.json();
          if (resData.success) {
            setAnalytics(resData.data);
          }
        }

        // Fetch Schools
        const schoolsRes = await fetch("/api/v1/platform/schools", { headers });
        if (schoolsRes.ok) {
          const resData = await schoolsRes.json();
          if (resData.success && resData.data.length > 0) {
            setSchools(resData.data);
          }
        }
      } catch (err: any) {
        console.error("Failed to fetch platform data:", err);
        setError("Unable to load live data. Displaying demo metrics.");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const handleApprove = (req: RegistrationRequest) => {
    // Remove from requests
    setRequests(prev => prev.filter(r => r.id !== req.id));
    
    // Add to active schools (mock generation of slug)
    const newSchool: School = {
      id: `sch_${Date.now()}`,
      name: req.schoolName,
      slug: req.schoolName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      city: req.city,
      state: req.state,
      is_active: true,
      created_at: new Date().toISOString()
    };
    
    setSchools(prev => [newSchool, ...prev]);
    
    // Update analytics
    setAnalytics(prev => ({
      ...prev,
      totalSchools: prev.totalSchools + 1
    }));
  };

  const handleReject = (id: string) => {
    setRequests(prev => prev.filter(r => r.id !== id));
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
          <p className="text-slate-400 font-medium">Loading Platform Overview...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 p-6 sm:p-8 selection:bg-indigo-500/30 font-sans">
      <div className="mx-auto max-w-7xl space-y-8 pb-24">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
              <ShieldCheck className="h-8 w-8 text-indigo-500" />
              Platform Overview
            </h1>
            <p className="text-slate-400 mt-1">SuperAdmin dashboard for monitoring all active tenants.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              System Operational
            </div>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-amber-200">{error}</p>
          </div>
        )}

        {/* Analytics KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <MetricCard 
            title="Total Active Schools" 
            value={analytics.totalSchools.toString()} 
            trend={analytics.growth.schools}
            icon={<Building2 className="h-6 w-6 text-indigo-400" />}
            color="bg-indigo-500/10 border-indigo-500/20"
          />
          <MetricCard 
            title="Total Users" 
            value={analytics.totalUsers.toLocaleString()} 
            trend={analytics.growth.users}
            icon={<Users className="h-6 w-6 text-blue-400" />}
            color="bg-blue-500/10 border-blue-500/20"
          />
          <MetricCard 
            title="Monthly Recurring Revenue" 
            value={`₹1${analytics.mrr.toLocaleString()}`} 
            trend={analytics.growth.mrr}
            icon={<IndianRupee className="h-6 w-6 text-emerald-400" />}
            color="bg-emerald-500/10 border-emerald-500/20"
          />
        </div>

        {/* Pending Registrations */}
        <div className="rounded-2xl backdrop-blur-xl bg-slate-900/80 border border-slate-800 p-6 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              <FileText className="h-5 w-5 text-amber-400" />
              Pending Registration Requests
              {requests.length > 0 && (
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/20 text-amber-400 text-xs font-bold border border-amber-500/30">
                  {requests.length}
                </span>
              )}
            </h2>
          </div>

          <div className="space-y-4">
            <AnimatePresence>
              {requests.map((req) => (
                <motion.div 
                  key={req.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20, filter: "blur(4px)" }}
                  className="flex flex-col md:flex-row items-start md:items-center justify-between p-5 rounded-xl bg-slate-800/40 border border-slate-700/50 hover:bg-slate-800/60 transition-colors gap-6"
                >
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <h4 className="text-sm font-semibold text-white">{req.schoolName}</h4>
                      <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {req.city}, {req.state}
                      </p>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-slate-300 flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-slate-500" /> {req.contactName}
                      </h4>
                      <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                        <Mail className="h-3 w-3" /> {req.email}
                      </p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Plan selected</h4>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                        {req.plan}
                      </span>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Applied</h4>
                      <p className="text-sm text-slate-300 flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-slate-500" /> {req.date}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 w-full md:w-auto pt-4 md:pt-0 border-t border-slate-700 md:border-0 mt-2 md:mt-0">
                    <button 
                      onClick={() => handleReject(req.id)}
                      className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-colors"
                    >
                      <XCircle className="h-4 w-4" /> Reject
                    </button>
                    <button 
                      onClick={() => handleApprove(req)}
                      className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-colors shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Approve Tenant
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {requests.length === 0 && (
              <div className="text-center py-12 border border-dashed border-slate-800 rounded-xl bg-slate-900/50">
                <CheckCircle2 className="h-10 w-10 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-400 font-medium">No pending registration requests.</p>
                <p className="text-sm text-slate-500 mt-1">You're all caught up!</p>
              </div>
            )}
          </div>
        </div>

        {/* Infrastructure & Activity Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active Schools List */}
          <div className="lg:col-span-2 rounded-2xl backdrop-blur-xl bg-slate-900/80 border border-slate-800 p-6 flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                <Activity className="h-5 w-5 text-slate-400" />
                Active Tenants (Schools)
              </h2>
              <button className="text-sm font-medium text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1">
                View All <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
            
            <div className="overflow-x-auto -mx-6 sm:mx-0">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="px-6 sm:px-4 py-3 font-medium">School Name</th>
                    <th className="px-6 sm:px-4 py-3 font-medium">Tenant Slug</th>
                    <th className="px-6 sm:px-4 py-3 font-medium">Location</th>
                    <th className="px-6 sm:px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  <AnimatePresence>
                    {schools.map((school) => (
                      <motion.tr 
                        key={school.id} 
                        initial={{ opacity: 0, backgroundColor: 'rgba(16, 185, 129, 0.1)' }}
                        animate={{ opacity: 1, backgroundColor: 'transparent' }}
                        transition={{ duration: 1 }}
                        className="hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="px-6 sm:px-4 py-4 font-medium text-slate-200">
                          {school.name}
                        </td>
                        <td className="px-6 sm:px-4 py-4 text-slate-400 font-mono text-xs">
                          {school.slug}
                        </td>
                        <td className="px-6 sm:px-4 py-4 text-slate-400 flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5" />
                          {school.city}, {school.state}
                        </td>
                        <td className="px-6 sm:px-4 py-4">
                          {school.is_active ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-500/10 text-slate-400 border border-slate-500/20">
                              Inactive
                            </span>
                          )}
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                  {schools.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                        No active schools found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* System Status */}
          <div className="rounded-2xl backdrop-blur-xl bg-slate-900/80 border border-slate-800 p-6 flex flex-col">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2 mb-6">
              <ServerCrash className="h-5 w-5 text-slate-400" />
              System Status
            </h2>
            <div className="space-y-4 flex-1">
              <StatusItem label="API Gateway" status="operational" uptime="99.99%" />
              <StatusItem label="Database Clusters" status="operational" uptime="100%" />
              <StatusItem label="Supabase Auth" status="operational" uptime="99.98%" />
              <StatusItem label="CDN & Storage" status="operational" uptime="99.99%" />
            </div>
            
            <div className="mt-8 pt-6 border-t border-slate-800">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Last incident</span>
                <span className="text-slate-200 flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  14 days ago
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

function MetricCard({ 
  title, 
  value, 
  trend, 
  icon, 
  color 
}: { 
  title: string; 
  value: string; 
  trend: string; 
  icon: React.ReactNode; 
  color: string; 
}) {
  return (
    <div className="rounded-2xl backdrop-blur-xl bg-slate-900/80 border border-slate-800 p-6 relative overflow-hidden group">
      <div className={`absolute top-0 right-0 p-4 opacity-50 transform translate-x-4 -translate-y-4 rounded-full blur-2xl transition-transform group-hover:scale-150 ${color.split(' ')[0]}`}>
        {icon}
      </div>
      <div className="relative z-10">
        <div className={`inline-flex p-2.5 rounded-xl border mb-4 ${color}`}>
          {icon}
        </div>
        <h3 className="text-slate-400 font-medium text-sm">{title}</h3>
        <div className="mt-2 flex items-baseline gap-3">
          <span className="text-3xl font-bold text-white">{value}</span>
          <span className="text-sm font-medium text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded-md">
            <TrendingUp className="h-3 w-3" />
            {trend}
          </span>
        </div>
      </div>
    </div>
  );
}

function StatusItem({ label, status, uptime }: { label: string; status: 'operational' | 'degraded' | 'down'; uptime: string }) {
  const statusColors = {
    operational: 'bg-emerald-500',
    degraded: 'bg-amber-500',
    down: 'bg-rose-500'
  };

  return (
    <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/30 border border-slate-800/50">
      <div className="flex items-center gap-3">
        <div className={`h-2.5 w-2.5 rounded-full ${statusColors[status]}`}></div>
        <span className="text-sm font-medium text-slate-200">{label}</span>
      </div>
      <span className="text-xs font-mono text-slate-400">{uptime}</span>
    </div>
  );
}
