"use client";

import { AlertTriangle, Clock, CheckCircle, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "../../../lib/supabase/client";
import { useCampusStore } from "../../../context/CampusContext";

type Incident = {
  id: string;
  title: string;
  category: string;
  severity: "low" | "medium" | "high" | "critical";
  status: "open" | "acknowledged" | "in_progress" | "resolved" | "closed";
  created_at: string;
  reported_by_user?: { full_name: string };
};

export default function IncidentsPage() {
  const { schoolId } = useCampusStore();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchIncidents();
  }, [schoolId]);

  const fetchIncidents = async () => {
    if (!schoolId) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const { data, error } = await supabase
      .from('incidents')
      .select(`
        id, title, category, severity, status, created_at,
        reported_by_user:users!reported_by(full_name)
      `)
      .eq('school_id', schoolId)
      .order('created_at', { ascending: false });
      
    if (data) {
      setIncidents(data as any[]);
    }
    setLoading(false);
  };

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    
    // Optimistic UI update
    setIncidents(prev => prev.map(inc => inc.id === id ? { ...inc, status: newStatus as any } : inc));
    
    await supabase.from('incidents').update({ status: newStatus }).eq('id', id);
  };

  const activeIncidents = incidents.filter(inc => !["resolved", "closed"].includes(inc.status));
  const criticalCount = activeIncidents.filter(inc => inc.severity === 'critical' || inc.severity === 'high').length;
  const resolvedToday = incidents.filter(inc => ["resolved", "closed"].includes(inc.status) && new Date(inc.created_at).toDateString() === new Date().toDateString()).length;

  return (
    <div className="flex flex-col gap-6">
      
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Incident Control</h1>
        <p className="text-sm text-gray-500">Monitor and resolve school disciplinary and maintenance issues.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        
        {/* Open Incidents List */}
        <div className="col-span-1 lg:col-span-2 flex flex-col rounded-xl border bg-white shadow-sm dark:border-white/10 dark:bg-orbitus-dark">
          <div className="border-b p-4 dark:border-white/10 flex justify-between items-center">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Active Incidents</h2>
            <span className="text-xs font-bold text-gray-500">{activeIncidents.length} Pending</span>
          </div>
          
          <div className="divide-y dark:divide-neutral-800 flex-1 overflow-y-auto max-h-[600px]">
            {loading ? (
              <div className="flex h-32 items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
              </div>
            ) : activeIncidents.length === 0 ? (
              <div className="flex h-32 items-center justify-center text-sm text-gray-500">
                No active incidents found.
              </div>
            ) : (
              activeIncidents.map((inc) => (
                <div key={inc.id} className="flex flex-col gap-3 p-4 hover:bg-gray-50 sm:flex-row sm:items-start sm:justify-between dark:hover:bg-gray-950">
                  <div className="flex gap-4">
                    <div className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      ['critical', 'high'].includes(inc.severity) ? 'bg-rose-100 text-rose-600 dark:bg-rose-900/30' :
                      inc.severity === 'medium' ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/30' :
                      'bg-blue-100 text-blue-600 dark:bg-blue-900/30'
                    }`}>
                      <AlertTriangle className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white">{inc.title}</h3>
                      <p className="mt-1 text-sm text-gray-500">Reported by {inc.reported_by_user?.full_name || 'Unknown'}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <span className="rounded bg-gray-50 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-white/50 capitalize">{inc.category}</span>
                        <span className="rounded border px-2 py-0.5 text-xs font-bold uppercase tracking-wider dark:border-white/10">{inc.status.replace('_', ' ')}</span>
                        <span className="flex items-center gap-1 text-xs text-gray-500"><Clock className="h-3 w-3" /> {new Date(inc.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                  </div>
                  {inc.status === 'open' ? (
                    <button onClick={() => handleStatusUpdate(inc.id, 'acknowledged')} className="rounded-lg border px-4 py-2 text-sm font-bold text-gray-700 hover:bg-gray-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-gray-800">
                      Acknowledge
                    </button>
                  ) : (
                    <button onClick={() => handleStatusUpdate(inc.id, 'resolved')} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700">
                      Resolve
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Stats Panel */}
        <div className="col-span-1 flex flex-col gap-4">
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 dark:border-rose-900/50 dark:bg-rose-950/30">
            <h3 className="text-sm font-bold text-rose-800 dark:text-rose-400">Critical Alerts</h3>
            <p className="mt-2 text-4xl font-black text-rose-900 dark:text-rose-500">{loading ? '-' : criticalCount}</p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 dark:border-emerald-900/50 dark:bg-emerald-950/30">
            <h3 className="text-sm font-bold text-emerald-800 dark:text-emerald-400">Resolved Today</h3>
            <div className="mt-2 flex items-center gap-2">
              <p className="text-4xl font-black text-emerald-900 dark:text-emerald-500">{loading ? '-' : resolvedToday}</p>
              <CheckCircle className="h-6 w-6 text-emerald-500" />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

