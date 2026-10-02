'use client';

import React, { useState, useEffect } from 'react';
import { RefreshCw, Radio, Terminal, Copy, Check, ChevronDown, ChevronUp, Cpu, Server, ShieldAlert } from 'lucide-react';

interface MaintenanceProps {
  role?: 'student' | 'teacher' | 'parent' | 'admin';
  errorCode?: string;
  realReason?: string;
  clusterNode?: string;
  estimatedMinutes?: number;
}

export default function MaintenanceScreen({
  role = 'student',
  errorCode = 'OBX-MAINT-503-ORBITAL_SYNC',
  realReason = 'Re-aligning database shards and migrating telemetry pipelines across the central cluster.',
  clusterNode = 'render-fra-ap-02',
  estimatedMinutes = 15,
}: MaintenanceProps) {
  const [copied, setCopied] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [glitch, setGlitch] = useState(false);

  // Random glitch effect trigger
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        setGlitch(true);
        setTimeout(() => setGlitch(false), 150);
      }
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const getRoleContent = () => {
    switch (role) {
      case 'student': return {
        heading: "Yo, pass the 10mm wrench...",
        realTalk: "Someone tripped over the main LAN wire in the server closet. We're swapping out some dead thermal paste and migrating the chapter checklist so your study streaks don't vanish into thin air. Chill for 10 mins, grab a snack, or actually look outside your window.",
        errorCode: "ERR_CODE // CHALK_DUST_IN_CPU_FAN",
        realReason: "PostgreSQL query pool exhausted during Class 9 mock test sync. Running table vacuum & rebuilding foreign key indexes."
      };
      case 'teacher': return {
        heading: "Hold on, someone jammed the roll-call printer.",
        realTalk: "We're tuning up the gradebook engine so it stops lagging when 40 teachers broadcast homework at the exact same second. Your draft marks and attendance entries are locked tight in Redis—nothing is lost. Go grab a chai in the staff room, we'll be right back.",
        errorCode: "ERR_CODE // REDIS_BUFFER_CHAI_OVERFLOW",
        realReason: "Flushing pending WebSocket broadcast queues and clearing orphaned session tokens before next period bell."
      };
      case 'parent': return {
        heading: "Hey, give us a second with the bus engine...",
        realTalk: "Our live GPS telemetry and fee payment gateway are getting their tires rotated. If you just tapped 'Pay Fees', don't panic—your money didn't evaporate and no double-charges will happen. The ledger is just catching its breath.",
        errorCode: "ERR_CODE // BUS_404_PUNCTURE_BREAK",
        realReason: "Rotating UPI merchant webhook keys and re-syncing live GPS coordinate polling sockets on Render."
      };
      case 'admin': return {
        heading: "Don't panic. Just pulling the server out of the rack.",
        realTalk: "Applying hotfixes directly to the multi-tenant database router so school partition boundaries don't leak. If you see smoke, it's just the cooling fans running at 100%. Check the raw trace below if you're curious.",
        errorCode: "ERR_CODE // KERNEL_PANIC_JUST_KIDDING",
        realReason: "Applying obx1 cohort migration scripts to schema.sql & repartitioning institutional tenant IDs on Neon."
      };
    }
  };

  const content = getRoleContent();

  const handleCopyDiagnostics = () => {
    const text = `Orbitus Core Telemetry\nError Code: ${content.errorCode}\nReason: ${content.realReason}\nNode: ${clusterNode}\nTimestamp: ${new Date().toISOString()}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-slate-100 flex items-center justify-center p-6 relative overflow-hidden select-none font-sans">
      
      {/* ── IMMERSIVE BACKGROUND EFFECTS ── */}
      {/* Animated Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_70%,transparent_100%)]" />
      
      {/* Slow spinning nebula blurs */}
      <div className="absolute w-[800px] h-[800px] rounded-full bg-emerald-500/10 blur-[150px] pointer-events-none -top-40 -right-40 animate-[spin_40s_linear_infinite]" />
      <div className="absolute w-[600px] h-[600px] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none -bottom-40 -left-40 animate-[spin_30s_linear_infinite_reverse]" />

      {/* ── MAIN TERMINAL ── */}
      <div className="max-w-lg w-full bg-neutral-950/80 backdrop-blur-3xl border border-neutral-800/80 rounded-[2rem] p-8 shadow-[0_0_80px_rgba(16,185,129,0.05)] relative z-10 overflow-hidden group">
        
        {/* Scanning Laser Line */}
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-emerald-500 to-transparent opacity-50 animate-[scan_3s_ease-in-out_infinite]" />

        {/* Core Icon Animation */}
        <div className="relative w-20 h-20 mx-auto mb-6 flex items-center justify-center">
          {/* Orbit rings */}
          <div className="absolute inset-0 rounded-full border border-emerald-500/20 animate-[spin_10s_linear_infinite]" />
          <div className="absolute inset-2 rounded-full border border-dashed border-emerald-500/40 animate-[spin_15s_linear_infinite_reverse]" />
          <div className="absolute inset-0 bg-emerald-500/10 rounded-full animate-pulse blur-md" />
          
          <Cpu className={`w-8 h-8 text-emerald-400 ${glitch ? 'opacity-50 translate-x-1' : 'opacity-100'}`} />
          
          <span className="absolute -top-1 -right-1 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-neutral-950" />
          </span>
        </div>

        {/* Status Header */}
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-mono text-[10px] font-bold uppercase tracking-[0.2em] border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
            <Radio className="w-3 h-3 animate-pulse" />
            Orbital Sync in Progress
          </span>

          <h1 className="text-3xl font-black mt-5 tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white to-neutral-500">
            {content.heading}
          </h1>

          <p className="text-neutral-400 text-sm mt-3 leading-relaxed px-4">
            {content.realTalk}
          </p>
        </div>

        {/* ETA HUD */}
        <div className="mt-8 relative p-[1px] rounded-2xl bg-gradient-to-b from-neutral-800 to-transparent">
          <div className="py-3 px-5 rounded-2xl bg-neutral-950/90 flex items-center justify-between text-xs font-mono">
            <span className="flex items-center gap-2 text-neutral-400">
              <Server className="w-4 h-4 text-neutral-500" />
              Est. Core Reboot
            </span>
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
              </span>
              <span className="text-amber-400 font-bold tracking-widest text-sm">T-MINUS {estimatedMinutes}M</span>
            </div>
          </div>
        </div>

        {/* ── DIAGNOSTIC LOG (Cyberpunk Style) ── */}
        <div className="mt-4 rounded-2xl bg-black border border-neutral-800 overflow-hidden font-mono text-left group-hover:border-neutral-700 transition-colors">
          <div 
            onClick={() => setShowDetails(!showDetails)}
            className="flex items-center justify-between px-4 py-3 bg-neutral-900/50 cursor-pointer hover:bg-neutral-900 transition"
          >
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-500" />
              <span className="text-xs text-neutral-300 font-bold tracking-widest">DEBUG_LOG</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[10px] text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20 flex items-center gap-1">
                <ShieldAlert className="w-3 h-3" /> {content.errorCode}
              </span>
              {showDetails ? <ChevronUp className="w-4 h-4 text-neutral-500" /> : <ChevronDown className="w-4 h-4 text-neutral-500" />}
            </div>
          </div>

          <div className={`p-4 text-xs space-y-3 text-neutral-400 transition-all ${showDetails ? 'block' : 'hidden'}`}>
            <div className="flex gap-2">
              <span className="text-emerald-500 opacity-50">&gt;</span>
              <p className="text-neutral-300 leading-snug">{content.realReason}</p>
            </div>
            
            <div className="pt-3 border-t border-neutral-900 flex items-center justify-between">
              <div className="flex gap-4">
                <div>
                  <span className="text-neutral-600 block text-[10px] mb-0.5">TARGET_NODE</span>
                  <span className="text-emerald-400">{clusterNode}</span>
                </div>
              </div>
              <button
                onClick={handleCopyDiagnostics}
                className="flex items-center gap-1.5 text-neutral-400 hover:text-white transition bg-neutral-900 px-3 py-1.5 rounded-lg border border-neutral-800"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'COPIED' : 'COPY'}
              </button>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-8">
          <button
            onClick={() => window.location.reload()}
            className="relative flex items-center justify-center gap-2 w-full py-3.5 rounded-xl bg-neutral-100 hover:bg-white text-neutral-950 font-bold text-sm transition-all overflow-hidden group/btn"
          >
            {/* Button hover glow */}
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-teal-400 opacity-0 group-hover/btn:opacity-10 transition-opacity" />
            <RefreshCw className="w-4 h-4 group-hover/btn:rotate-180 transition-transform duration-500" />
            FORCE REFRESH
          </button>
        </div>

      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scan {
          0% { transform: translateY(-20px); }
          50% { transform: translateY(400px); }
          100% { transform: translateY(-20px); }
        }
      `}} />
    </div>
  );
}
