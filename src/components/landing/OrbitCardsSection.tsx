"use client";

import React from "react";
import { Radio, Zap, Shield, BookOpen, CheckCircle2 } from "lucide-react";
import SpotlightCard from "@/components/react-bits/SpotlightCard";

export default function OrbitCardsSection() {
  return (
    <section id="features" className="relative z-10 max-w-6xl mx-auto px-6 sm:px-8 py-28 md:py-36 border-t border-black/[0.06] dark:border-white/10">
      
      {/* Section Header */}
      <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-600/20 bg-[#FDF8ED] dark:bg-orbitus-gold/10 px-4 py-1.5 text-[11px] font-semibold tracking-widest uppercase text-[#946E1E] dark:text-orbitus-gold mb-6 shadow-sm">
          <span>Core Capabilities</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-medium tracking-tight text-zinc-950 dark:text-white leading-[1.05]">
          Built for Your School Day. <br />
          <span className="italic font-serif font-light text-[#946E1E] dark:text-orbitus-gold">
            Everything Works Together.
          </span>
        </h2>
        <p className="mt-4 text-base text-zinc-600 dark:text-zinc-400 max-w-xl leading-relaxed">
          Crafted with hardware precision. Seamlessly connects school leadership, teachers, transit drivers, and parents.
        </p>
      </div>

      {/* 2x2 Doppelrand Grid matching the Orbit UI Reference */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
        
        {/* ========================================================================= */}
        {/* CARD 1: LIVE BUS FLEET GPS & DYNAMIC ROUTE UPDATES */}
        {/* ========================================================================= */}
        <SpotlightCard className="h-full flex flex-col justify-between">
          <div>
            {/* Header: Icon */}
            <div className="mb-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 text-zinc-900 dark:text-white shadow-sm">
                <Radio className="h-6 w-6 text-[#946E1E] dark:text-orbitus-gold" strokeWidth={1.5} />
              </div>
            </div>

            {/* Typography */}
            <h3 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
              Live Bus Fleet GPS &amp; Route Updates
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2.5 leading-relaxed">
              High-frequency GPS updates directly to parents&apos; phones. Automatic alerts trigger when buses enter neighborhood pickup areas.
            </p>

            {/* Hardware Mockup Slab: Bus Live HUD */}
            <div className="mt-6 p-4 rounded-2xl bg-zinc-950 dark:bg-[#070707] text-white border border-white/10 shadow-inner flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <div className="h-9 w-9 rounded-full bg-amber-500/20 text-[#D4AF37] border border-amber-500/30 flex items-center justify-center font-mono text-xs font-bold shadow-sm">
                  04
                </div>
                <div>
                  <div className="text-xs font-bold text-white tracking-wide">Route North • Bus 04</div>
                  <div className="text-[11px] text-zinc-400 font-medium">Arriving at Elm Gate in 3 min</div>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-white/5 px-2.5 py-1 rounded-xl border border-white/10">
                <span className="text-[11px] font-mono font-semibold text-emerald-400">32 km/h</span>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </div>
            </div>
          </div>

          {/* Footer Metadata */}
          <div className="mt-8 pt-4 border-t border-zinc-100 dark:border-white/5 flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Sub-second GPS updates</span>
            <span className="font-mono text-[11px]">Instant Sync</span>
          </div>
        </SpotlightCard>

        {/* ========================================================================= */}
        {/* CARD 2: DIRECT UPI & TUITION SETTLEMENTS */}
        {/* ========================================================================= */}
        <SpotlightCard className="h-full flex flex-col justify-between">
          <div>
            {/* Header: Icon */}
            <div className="mb-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 text-zinc-900 dark:text-white shadow-sm">
                <Zap className="h-6 w-6 text-[#946E1E] dark:text-orbitus-gold" strokeWidth={1.5} />
              </div>
            </div>

            {/* Typography */}
            <h3 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
              Direct UPI &amp; Tuition Settlements
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2.5 leading-relaxed">
              Zero gateway commission on tuition payments. Payments settle instantly to the school&apos;s account with automated reconciliation.
            </p>

            {/* Hardware Mockup Slab: Fee Settlement Receipt */}
            <div className="mt-6 p-4 rounded-2xl bg-zinc-950 dark:bg-[#070707] border border-white/10 shadow-inner space-y-2.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-400 font-medium">Gateway Fee Deducted</span>
                <span className="font-mono font-bold text-emerald-400">₹0.00 (0.0%)</span>
              </div>
              <div className="flex justify-between items-center text-xs pt-1 border-t border-white/5">
                <span className="text-zinc-400 font-medium">Settlement Speed</span>
                <span className="font-semibold text-white">Immediate RTGS/IMPS</span>
              </div>
            </div>
          </div>

          {/* Footer Metadata */}
          <div className="mt-8 pt-4 border-t border-zinc-100 dark:border-white/5 flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Verified Receipts</span>
            <span className="font-mono text-[11px]">Instant PDF</span>
          </div>
        </SpotlightCard>

        {/* ========================================================================= */}
        {/* CARD 3: SMART CARD & PARENT PASSCODE */}
        {/* ========================================================================= */}
        <SpotlightCard className="h-full flex flex-col justify-between">
          <div>
            {/* Header: Icon */}
            <div className="mb-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 text-zinc-900 dark:text-white shadow-sm">
                <Shield className="h-6 w-6 text-[#946E1E] dark:text-orbitus-gold" strokeWidth={1.5} />
              </div>
            </div>

            {/* Typography */}
            <h3 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
              Smart Card &amp; Parent Passcode
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2.5 leading-relaxed">
              Fast card taps with local offline caching. Parent passcode verification required before any primary student exits school gates.
            </p>

            {/* Hardware Mockup Slab: Gate Verification Pills */}
            <div className="mt-6 p-4 rounded-2xl bg-zinc-950 dark:bg-[#070707] border border-white/10 shadow-inner flex flex-wrap gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 border border-white/10 px-3 py-1.5 text-xs font-semibold text-zinc-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Offline Gate Mode
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 border border-white/10 px-3 py-1.5 text-xs font-semibold text-zinc-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Parent Passcode Check
              </span>
            </div>
          </div>

          {/* Footer Metadata */}
          <div className="mt-8 pt-4 border-t border-zinc-100 dark:border-white/5 flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Gate Reader Integration</span>
            <span className="font-mono text-[11px]">14ms Response</span>
          </div>
        </SpotlightCard>

        {/* ========================================================================= */}
        {/* CARD 4: ACADEMIC STUDIO & SMART GRADEBOOKS */}
        {/* ========================================================================= */}
        <SpotlightCard className="h-full flex flex-col justify-between">
          <div>
            {/* Header: Icon */}
            <div className="mb-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 text-zinc-900 dark:text-white shadow-sm">
                <BookOpen className="h-6 w-6 text-[#946E1E] dark:text-orbitus-gold" strokeWidth={1.5} />
              </div>
            </div>

            {/* Typography */}
            <h3 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
              Interactive Academic Studio &amp; Gradebooks
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2.5 leading-relaxed">
              Teachers generate custom quiz sets, lesson rubrics, and diagnostic gradebooks in seconds. Instant assistance for exam grading.
            </p>

            {/* Hardware Mockup Slab: 3-Metric Block */}
            <div className="mt-6 p-4 rounded-2xl bg-zinc-950 dark:bg-[#070707] border border-white/10 shadow-inner grid grid-cols-3 gap-3 text-center">
              <div>
                <div className="text-lg font-bold text-white font-mono tracking-tight">1-click</div>
                <div className="text-[10px] text-zinc-400 mt-0.5">Quiz Creation</div>
              </div>
              <div className="border-x border-white/10">
                <div className="text-lg font-bold text-white font-mono tracking-tight">Instant</div>
                <div className="text-[10px] text-zinc-400 mt-0.5">Grade Reports</div>
              </div>
              <div>
                <div className="text-lg font-bold text-white font-mono tracking-tight">Zero</div>
                <div className="text-[10px] text-zinc-400 mt-0.5">Paper Waste</div>
              </div>
            </div>
          </div>

          {/* Footer Metadata */}
          <div className="mt-8 pt-4 border-t border-zinc-100 dark:border-white/5 flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Curriculum Alignment</span>
            <span className="font-mono text-[11px]">CBSE / ICSE / IB Ready</span>
          </div>
        </SpotlightCard>

      </div>
    </section>
  );
}
