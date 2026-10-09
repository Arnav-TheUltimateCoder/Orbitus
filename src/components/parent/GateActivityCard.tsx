"use client";

import React from "react";
import { ShieldCheck, History, ArrowRightCircle } from "lucide-react";
import { PremiumCard } from "@/components/ui/PremiumCard";

const mockGateLogs = [
  { id: "1", type: "entry", time: "07:42 AM", location: "Main Gate Alpha", method: "RFID Card" },
  { id: "2", type: "scan", time: "08:15 AM", location: "Central Library", method: "Biometric" },
];

export default function GateActivityCard() {
  return (
    <PremiumCard className="flex flex-col h-full overflow-hidden relative">
      <div className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-orbitus-gold/5 blur-[40px] pointer-events-none" />
      
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orbitus-gold/20 text-orbitus-gold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-lg text-zinc-950 dark:text-white tracking-tight leading-none mb-1">
              Campus Security Sync
            </h3>
            <p className="text-[10px] uppercase font-bold tracking-widest text-zinc-500 dark:text-white/50">
              Live IoT Activity Logs
            </p>
          </div>
        </div>
        <div className="px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 shadow-sm text-xs text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-bold">Secured</span>
        </div>
      </div>

      <div className="flex-1 space-y-4">
        {mockGateLogs.map((log, i) => (
          <div key={log.id} className="relative flex gap-4 p-4 rounded-[1.25rem] bg-zinc-50 dark:bg-white/[0.02] border border-zinc-200 dark:border-white/10 group hover:border-orbitus-gold/30 transition-colors">
            {/* Timeline line */}
            {i !== mockGateLogs.length - 1 && (
              <div className="absolute left-6 top-12 bottom-[-16px] w-[2px] bg-zinc-200 dark:bg-white/10" />
            )}
            
            <div className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center border-2 border-white dark:border-zinc-950 z-10 ${
              log.type === "entry" ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400" : "bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400"
            }`}>
              <History className="w-4 h-4" />
            </div>

            <div className="flex-1 pt-1">
              <div className="flex justify-between items-start mb-1">
                <p className="font-bold text-sm text-zinc-950 dark:text-white">
                  {log.type === "entry" ? "Campus Entry Logged" : "Resource Access"}
                </p>
                <span className="text-xs font-bold text-zinc-500 dark:text-white/50">{log.time}</span>
              </div>
              <p className="text-xs text-zinc-600 dark:text-white/60">
                Location: <strong className="text-zinc-900 dark:text-white/80">{log.location}</strong>
              </p>
              <div className="mt-2 inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-zinc-200 dark:bg-white/10 text-zinc-700 dark:text-white/70">
                {log.method}
              </div>
            </div>
          </div>
        ))}
      </div>

      <button className="mt-6 w-full py-3 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-white/5 dark:hover:bg-white/10 text-zinc-950 dark:text-white text-xs font-bold transition-all flex items-center justify-center gap-2">
        View Full Security Audit <ArrowRightCircle className="w-4 h-4" />
      </button>
    </PremiumCard>
  );
}
