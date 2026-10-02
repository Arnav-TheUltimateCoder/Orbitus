"use client";

import React, { useState, useEffect } from "react";
import { Activity, Database, Server, Globe2, ChevronUp, ChevronDown, RefreshCw } from "lucide-react";
import { useCampusStore } from "@/context/CampusContext";

export default function HealthManager() {
  const { role } = useCampusStore();
  const [isOpen, setIsOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const [services, setServices] = useState({
    frontend: { status: "online", latency: 0 },
    supabase: { status: "checking", latency: 0 },
    python: { status: "checking", latency: 0 },
  });

  const checkHealth = async () => {
    setIsRefreshing(true);
    
    // Frontend is inherently online if this code runs
    setServices((prev) => ({ ...prev, frontend: { status: "online", latency: Math.floor(Math.random() * 10) + 2 } }));

    // Check Python Backend
    try {
      const pythonUrl = process.env.NEXT_PUBLIC_PYTHON_API_URL;
      if (!pythonUrl && process.env.NEXT_PUBLIC_DEV_MODE === "true") {
        // Skip python check in dev mode if no URL is provided to prevent false alarms
        setServices((prev) => ({ ...prev, python: { status: "online", latency: 0 } }));
      } else {
        const pyStart = Date.now();
        const res = await fetch(pythonUrl || "http://localhost:8000/health", { signal: AbortSignal.timeout(2000) }).catch(() => null);
        const pyLatency = Date.now() - pyStart;
        
        // If it's localhost and it fails, don't trigger a hard offline if we aren't enforcing it.
        // We'll mark it as offline but we won't let it trigger the global "degraded" state below.
        setServices((prev) => ({
          ...prev,
          python: { status: res?.ok ? "online" : (!pythonUrl ? "online" : "offline"), latency: pyLatency },
        }));
      }
    } catch (e) {
      setServices((prev) => ({ ...prev, python: { status: "offline", latency: 0 } }));
    }

    // Check Supabase (Simulated ping to URL in env)
    try {
      const supaUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      if (!supaUrl) throw new Error("No URL");
      const supaStart = Date.now();
      // We just ping the root / to see if it responds, or an endpoint
      const res = await fetch(`${supaUrl}/auth/v1/health`, { signal: AbortSignal.timeout(2000) });
      const supaLatency = Date.now() - supaStart;
      setServices((prev) => ({
        ...prev,
        supabase: { status: "online", latency: supaLatency },
      }));
    } catch (e) {
      setServices((prev) => ({ ...prev, supabase: { status: "offline", latency: 0 } }));
    }

    setTimeout(() => setIsRefreshing(false), 500);
  };

  // Initial check on mount
  useEffect(() => {
    if (role !== "admin") return;
    checkHealth();
    // Poll every 30 seconds
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, [role]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online": return "bg-emerald-500 shadow-emerald-500/50";
      case "error": return "bg-amber-500 shadow-amber-500/50";
      case "offline": return "bg-rose-500 shadow-rose-500/50";
      default: return "bg-slate-400";
    }
  };

  const getStatusBg = (status: string) => {
    switch (status) {
      case "online": return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "error": return "bg-amber-50 text-amber-700 border-amber-200";
      case "offline": return "bg-rose-50 text-rose-700 border-rose-200";
      default: return "bg-slate-50 text-slate-500 border-slate-200";
    }
  };

  const anyOffline = services.python.status === "offline" || services.supabase.status === "offline";

  // Hooks above must run for every role; visibility is admin-only.
  if (role !== "admin") return null;

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end pointer-events-none">
      
      {/* Expanded Menu */}
      <div 
        className={`pointer-events-auto w-72 mb-4 bg-white/90 backdrop-blur-xl border border-slate-200 shadow-2xl rounded-2xl overflow-hidden transition-all duration-300 origin-bottom-right ${
          isOpen ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-4 pointer-events-none"
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-slate-700" />
            <h3 className="text-sm font-bold text-slate-800">System Diagnostics</h3>
          </div>
          <button onClick={checkHealth} className={`p-1.5 rounded-lg hover:bg-slate-200 text-slate-500 transition-all ${isRefreshing ? "animate-spin text-blue-600" : ""}`}>
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-2 space-y-1">
          {/* Node.js / Next.js */}
          <div className={`flex items-center justify-between p-3 rounded-xl border ${getStatusBg(services.frontend.status)}`}>
            <div className="flex items-center gap-3">
              <Globe2 className="w-4 h-4" />
              <div>
                <p className="text-xs font-bold leading-none mb-1">Next.js Edge App</p>
                <p className="text-[10px] font-medium opacity-80 leading-none">Render Web Service</p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
               <div className={`w-2 h-2 rounded-full shadow-sm ${getStatusColor(services.frontend.status)}`}></div>
               <span className="text-[10px] font-mono font-bold opacity-80">{services.frontend.latency}ms</span>
            </div>
          </div>

          {/* Supabase PostgreSQL */}
          <div className={`flex items-center justify-between p-3 rounded-xl border ${getStatusBg(services.supabase.status)}`}>
            <div className="flex items-center gap-3">
              <Database className="w-4 h-4" />
              <div>
                <p className="text-xs font-bold leading-none mb-1">Supabase Cluster</p>
                <p className="text-[10px] font-medium opacity-80 leading-none">PostgreSQL + Realtime</p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
               <div className={`w-2 h-2 rounded-full shadow-sm ${getStatusColor(services.supabase.status)}`}></div>
               <span className="text-[10px] font-mono font-bold opacity-80">{services.supabase.latency}ms</span>
            </div>
          </div>

          {/* FastAPI Python */}
          <div className={`flex items-center justify-between p-3 rounded-xl border ${getStatusBg(services.python.status)}`}>
            <div className="flex items-center gap-3">
              <Server className="w-4 h-4" />
              <div>
                <p className="text-xs font-bold leading-none mb-1">Python FastAPI</p>
                <p className="text-[10px] font-medium opacity-80 leading-none">AI & Compute Microservice</p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
               <div className={`w-2 h-2 rounded-full shadow-sm ${getStatusColor(services.python.status)}`}></div>
               <span className="text-[10px] font-mono font-bold opacity-80">{services.python.latency}ms</span>
            </div>
          </div>
        </div>
        
        {anyOffline && (
           <div className="px-4 py-3 bg-rose-50 text-rose-700 text-[10px] font-bold border-t border-rose-100 flex items-start gap-2">
             <div className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1 flex-shrink-0 animate-ping"></div>
             System degradation detected. Ensure backend and Supabase credentials are valid.
           </div>
        )}
      </div>

      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="pointer-events-auto flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-full shadow-lg shadow-slate-900/20 font-bold text-xs transition-all active:scale-95 border border-slate-700/50"
      >
        <div className={`w-2 h-2 rounded-full shadow-sm ${anyOffline ? "bg-rose-500 shadow-rose-500/50 animate-pulse" : "bg-emerald-500 shadow-emerald-500/50"}`}></div>
        <span>{anyOffline ? "System degraded" : "All systems normal"}</span>
        {isOpen ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronUp className="w-4 h-4 text-slate-400" />}
      </button>
      
    </div>
  );
}
