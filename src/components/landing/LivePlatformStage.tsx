"use client";

import React, { useState } from "react";
import { 
  Bus, Zap, Utensils, FileSpreadsheet, Trophy, CheckCircle2, 
  ArrowUpRight, Clock, MapPin, QrCode, Download, ShieldCheck, 
  ChevronRight, RefreshCw, Sparkles, Filter, AlertCircle
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

type StageTab = "transit" | "fees" | "canteen" | "exams" | "houses";

export default function LivePlatformStage() {
  const [activeTab, setActiveTab] = useState<StageTab>("transit");
  const [canteenSelected, setCanteenSelected] = useState<string[]>(["idli", "fruit"]);
  const [alarmActive, setAlarmActive] = useState(true);
  const [examVariant, setExamVariant] = useState<"A" | "B">("A");
  const [activeHouse, setActiveHouse] = useState<string>("phoenix");

  const canteenItems = [
    { id: "idli", name: "Steamed Idli & Sambar", cal: "280 kcal", protein: "8g", price: 40, tag: "Gluten-Free" },
    { id: "fruit", name: "Fresh Seasonal Fruit Bowl", cal: "110 kcal", protein: "2g", price: 35, tag: "Nut-Free" },
    { id: "juice", name: "Cold-Pressed Sweet Lime", cal: "90 kcal", protein: "1g", price: 30, tag: "No Added Sugar" },
    { id: "wrap", name: "Spiced Paneer Wheat Wrap", cal: "340 kcal", protein: "14g", price: 55, tag: "High Protein" },
  ];

  const totalCanteenPrice = canteenItems
    .filter(item => canteenSelected.includes(item.id))
    .reduce((sum, item) => sum + item.price, 0);

  const houses = [
    { id: "phoenix", name: "Phoenix", color: "#D4AF37", pts: 1420, rank: "1st", motto: "Rising Through Wisdom", badge: "Gold Crest" },
    { id: "pegasus", name: "Pegasus", color: "#10B981", pts: 1385, rank: "2nd", motto: "Excellence in Motion", badge: "Emerald Wing" },
    { id: "orion", name: "Orion", color: "#38BDF8", pts: 1290, rank: "3rd", motto: "Aim Beyond Stars", badge: "Stellar Star" },
    { id: "centaur", name: "Centaur", color: "#A855F7", pts: 1240, rank: "4th", motto: "Strength in Unity", badge: "Iron Shield" },
  ];

  return (
    <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-20">
      
      {/* Outer Double-Bezel Frame */}
      <div className="rounded-[2.5rem] border border-black/[0.08] dark:border-white/[0.08] bg-black/[0.02] dark:bg-white/[0.02] p-2 sm:p-3 backdrop-blur-3xl shadow-[0_30px_90px_rgba(0,0,0,0.5)]">
        
        {/* Inner Hardware Body */}
        <div className="rounded-[calc(2.5rem-0.6rem)] border border-black/[0.06] dark:border-white/[0.06] bg-white dark:bg-[#0A0A0E] overflow-hidden shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]">
          
          {/* Hardware Header / Tab Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-black/[0.06] dark:border-white/[0.06] px-4 sm:px-6 py-3.5 bg-black/[0.01] dark:bg-white/[0.01] gap-4">
            
            {/* Window Controls & Live Platform Badge */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
              </div>
              <div className="h-3.5 w-px bg-zinc-200 dark:bg-white/10 mx-1" />
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <span className="font-mono text-[11px] font-semibold tracking-wider uppercase text-zinc-600 dark:text-zinc-400">
                  Interactive Platform Stage
                </span>
              </div>
            </div>

            {/* Interactive Feature Selectors */}
            <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar py-1">
              {[
                { id: "transit", label: "Bus GPS", icon: Bus },
                { id: "fees", label: "Zero-Fee UPI", icon: Zap },
                { id: "canteen", label: "Smart Canteen", icon: Utensils },
                { id: "exams", label: "AI Exam Maker", icon: FileSpreadsheet },
                { id: "houses", label: "House Cup", icon: Trophy },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as StageTab)}
                    className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
                      isActive 
                        ? "bg-zinc-950 text-white dark:bg-white dark:text-black shadow-sm"
                        : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

          </div>

          {/* Interactive Screen Stage */}
          <div className="p-6 sm:p-8 lg:p-10">
            
            {/* ========================================================================= */}
            {/* TAB 1: LIVE BUS FLEET GPS */}
            {/* ========================================================================= */}
            {activeTab === "transit" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                
                {/* Left: Info & Interactive Toggle */}
                <div className="lg:col-span-5 space-y-6">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#946E1E] dark:text-[#D4AF37] font-bold">
                      Route 14 Express • Morning Run
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-medium tracking-tight text-zinc-950 dark:text-white mt-1">
                      Direct GPS for School Buses
                    </h3>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2.5 leading-relaxed">
                      Parents track exact vehicle speed, live stops, and scheduled arrival without calling the school desk.
                    </p>
                  </div>

                  {/* Interactive Driver Card */}
                  <div className="p-4 rounded-2xl border border-black/[0.06] dark:border-white/[0.08] bg-zinc-50 dark:bg-white/[0.02] flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-zinc-900 dark:text-white">Rajesh Kumar (Driver)</div>
                      <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 mt-0.5">Vehicle KA-01-MJ-8821</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">34 km/h</div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Normal Flow</div>
                    </div>
                  </div>

                  {/* Proximity Toggle */}
                  <div className="flex items-center justify-between p-4 rounded-2xl border border-black/[0.06] dark:border-white/[0.08] bg-zinc-50 dark:bg-white/[0.02]">
                    <div className="flex items-center gap-3">
                      <Clock className="h-4 w-4 text-[#946E1E] dark:text-[#D4AF37]" />
                      <div>
                        <div className="text-xs font-bold text-zinc-900 dark:text-white">500m Parent Proximity Alarm</div>
                        <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Sends notification when bus is 2 stops away</div>
                      </div>
                    </div>
                    <button
                      onClick={() => setAlarmActive(!alarmActive)}
                      className={`h-6 w-11 rounded-full transition-colors relative p-0.5 ${alarmActive ? "bg-emerald-500" : "bg-zinc-300 dark:bg-zinc-700"}`}
                    >
                      <div className={`h-5 w-5 rounded-full bg-white transition-transform ${alarmActive ? "translate-x-5" : "translate-x-0"}`} />
                    </button>
                  </div>
                </div>

                {/* Right: Mock GPS Visual Tracker */}
                <div className="lg:col-span-7 rounded-2xl border border-black/[0.08] dark:border-white/10 bg-zinc-950 p-6 text-white shadow-inner">
                  
                  <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-xl bg-amber-500/20 text-[#D4AF37] border border-amber-500/30 flex items-center justify-center font-mono font-bold text-xs">
                        14
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">Route 14: North Sector Corridor</div>
                        <div className="text-[10px] text-zinc-400 font-mono">Next Stop: Elm Gate Stop</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 text-[11px] font-mono text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      <span>On Schedule</span>
                    </div>
                  </div>

                  {/* Route Timeline */}
                  <div className="space-y-4 relative pl-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-white/10">
                    <div className="relative">
                      <div className="absolute -left-6 top-1 h-4 w-4 rounded-full border-2 border-emerald-400 bg-zinc-950 flex items-center justify-center">
                        <div className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      </div>
                      <div className="text-xs font-semibold text-zinc-300">Depot Departure • 07:15 AM</div>
                      <div className="text-[11px] text-zinc-500">Departed on schedule</div>
                    </div>

                    <div className="relative">
                      <div className="absolute -left-6 top-1 h-4 w-4 rounded-full border-2 border-emerald-400 bg-zinc-950 flex items-center justify-center">
                        <div className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      </div>
                      <div className="text-xs font-semibold text-zinc-300">Maple Enclave • 07:32 AM</div>
                      <div className="text-[11px] text-zinc-500">12 students boarded • Smart card verified</div>
                    </div>

                    <div className="relative p-3 rounded-xl bg-white/[0.04] border border-white/10">
                      <div className="absolute -left-6 top-4 h-4 w-4 rounded-full border-2 border-[#D4AF37] bg-zinc-950 flex items-center justify-center">
                        <div className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]" />
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-xs font-bold text-white">Elm Gate Stop (Current Transit)</div>
                          <div className="text-[11px] text-amber-300/80 font-mono">Arriving in 3 mins • 800m away</div>
                        </div>
                        <span className="text-[10px] font-mono uppercase bg-amber-500/20 text-[#D4AF37] px-2 py-0.5 rounded-md">
                          Approaching
                        </span>
                      </div>
                    </div>

                    <div className="relative">
                      <div className="absolute -left-6 top-1 h-4 w-4 rounded-full border-2 border-zinc-700 bg-zinc-950" />
                      <div className="text-xs font-semibold text-zinc-500">Main School Gate • 08:00 AM</div>
                      <div className="text-[11px] text-zinc-600">Final drop-off point</div>
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* ========================================================================= */}
            {/* TAB 2: ZERO-FEE UPI SETTLEMENT */}
            {/* ========================================================================= */}
            {activeTab === "fees" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                
                {/* Left: Info */}
                <div className="lg:col-span-5 space-y-6">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#946E1E] dark:text-[#D4AF37] font-bold">
                      Direct School Treasury Link
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-medium tracking-tight text-zinc-950 dark:text-white mt-1">
                      Zero-Fee UPI Collections
                    </h3>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2.5 leading-relaxed">
                      Parents pay directly from GPay, PhonePe, or BHIM. Zero payment gateway cuts — 100% of the funds reach the school account instantly.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3.5 rounded-2xl border border-black/[0.06] dark:border-white/[0.08] bg-zinc-50 dark:bg-white/[0.02]">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <div className="text-xs text-zinc-700 dark:text-zinc-300">
                        <strong>Instant Reconciliation:</strong> Student fee ledger updates the second payment succeeds.
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3.5 rounded-2xl border border-black/[0.06] dark:border-white/[0.08] bg-zinc-50 dark:bg-white/[0.02]">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <div className="text-xs text-zinc-700 dark:text-zinc-300">
                        <strong>Digital CBSE Tax Receipts:</strong> Instant PDF generated with unique receipt serial and verification seal.
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right: Mock Digital Receipt Slab */}
                <div className="lg:col-span-7 rounded-2xl border border-black/[0.08] dark:border-white/10 bg-zinc-950 p-6 sm:p-8 text-white shadow-inner">
                  
                  <div className="flex items-center justify-between border-b border-white/10 pb-5 mb-5">
                    <div>
                      <div className="text-sm font-bold text-white">Official Tuition Receipt</div>
                      <div className="text-[11px] font-mono text-zinc-400">Receipt #REC-2026-9942</div>
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Settled</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pb-5 border-b border-white/5 text-xs">
                    <div>
                      <span className="text-zinc-400 block text-[10px] uppercase tracking-wider">Student Name</span>
                      <strong className="text-white font-semibold">Aarav Sharma</strong>
                    </div>
                    <div>
                      <span className="text-zinc-400 block text-[10px] uppercase tracking-wider">Class &amp; Section</span>
                      <strong className="text-white font-semibold">Grade 10-A (Roll #14)</strong>
                    </div>
                  </div>

                  {/* Fee Breakdown */}
                  <div className="py-4 space-y-2 text-xs">
                    <div className="flex justify-between text-zinc-300">
                      <span>Term 2 Tuition &amp; Academic Instruction</span>
                      <span className="font-mono">₹45,000.00</span>
                    </div>
                    <div className="flex justify-between text-zinc-300">
                      <span>Advanced STEM &amp; Physics Laboratory</span>
                      <span className="font-mono">₹4,500.00</span>
                    </div>
                    <div className="flex justify-between text-emerald-400 font-semibold pt-1 border-t border-white/5">
                      <span>Payment Gateway Surcharge</span>
                      <span className="font-mono">₹0.00 (0.0% Fee)</span>
                    </div>
                  </div>

                  {/* Total & UPI Stamp */}
                  <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-zinc-400 font-mono">Net Paid via UPI</div>
                      <div className="text-2xl font-mono font-bold text-white">₹49,500.00</div>
                    </div>
                    <div className="p-2 bg-white rounded-xl">
                      <QRCodeSVG value="https://orbitus.school/receipt/verify/9942" size={48} />
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* ========================================================================= */}
            {/* TAB 3: SMART CANTEEN PRE-ORDER */}
            {/* ========================================================================= */}
            {activeTab === "canteen" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                
                {/* Left: Interactive Menu Picker */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-wider text-[#946E1E] dark:text-[#D4AF37] font-bold">
                        Zero-Cash Recess Counter
                      </span>
                      <h3 className="text-xl sm:text-2xl font-medium tracking-tight text-zinc-950 dark:text-white">
                        Smart Canteen Meal Tray
                      </h3>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-mono text-zinc-500 block">Student Allowance</span>
                      <span className="text-sm font-mono font-bold text-emerald-600 dark:text-emerald-400">₹150.00 Daily Cap</span>
                    </div>
                  </div>

                  {/* Canteen Items Selection */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {canteenItems.map((item) => {
                      const isSelected = canteenSelected.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            if (isSelected) {
                              setCanteenSelected(canteenSelected.filter(id => id !== item.id));
                            } else {
                              setCanteenSelected([...canteenSelected, item.id]);
                            }
                          }}
                          className={`p-3.5 rounded-2xl border text-left transition-all ${
                            isSelected 
                              ? "border-[#D4AF37] bg-amber-500/[0.04] dark:bg-orbitus-gold/10 text-zinc-900 dark:text-white shadow-sm"
                              : "border-black/[0.06] dark:border-white/10 bg-zinc-50 dark:bg-white/[0.02] text-zinc-700 dark:text-zinc-300 hover:border-black/20 dark:hover:border-white/20"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-xs font-bold">{item.name}</span>
                            <span className="font-mono text-xs font-bold text-[#946E1E] dark:text-[#D4AF37]">₹{item.price}</span>
                          </div>
                          <div className="flex items-center gap-2 text-[10px] text-zinc-500 dark:text-zinc-400">
                            <span>{item.cal}</span>
                            <span>•</span>
                            <span className="text-emerald-600 dark:text-emerald-400">{item.tag}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                </div>

                {/* Right: Live Tray Receipt */}
                <div className="lg:col-span-5 rounded-2xl border border-black/[0.08] dark:border-white/10 bg-zinc-950 p-6 text-white shadow-inner space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="text-xs font-bold text-white">Pre-Ordered Meal Tray</span>
                    <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                      Pickup: Recess 11:15 AM
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    {canteenItems.filter(i => canteenSelected.includes(i.id)).map(item => (
                      <div key={item.id} className="flex justify-between text-zinc-300">
                        <span>{item.name}</span>
                        <span className="font-mono">₹{item.price}</span>
                      </div>
                    ))}
                    {canteenSelected.length === 0 && (
                      <div className="text-zinc-500 text-xs py-4 text-center italic">
                        No items selected. Tap an item on the left to add to your tray.
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] uppercase font-mono text-zinc-400">Tray Total</div>
                      <div className="text-xl font-mono font-bold text-white">₹{totalCanteenPrice}.00</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] uppercase font-mono text-emerald-400">Express QR Token</div>
                      <div className="text-sm font-mono font-bold text-[#D4AF37]">#T-402</div>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/5 text-[11px] text-zinc-400 flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>Parent pre-approves allergens &amp; daily budget caps.</span>
                  </div>
                </div>

              </div>
            )}

            {/* ========================================================================= */}
            {/* TAB 4: AI EXAM MAKER */}
            {/* ========================================================================= */}
            {activeTab === "exams" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                
                {/* Left: Control Panel */}
                <div className="lg:col-span-5 space-y-6">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#946E1E] dark:text-[#D4AF37] font-bold">
                      Curriculum-Aligned Paper Maker
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-medium tracking-tight text-zinc-950 dark:text-white mt-1">
                      AI Exam Paper Maker
                    </h3>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2.5 leading-relaxed">
                      Teachers generate CBSE/ICSE exam question sheets in 30 seconds, complete with section marks, diagrams, and model answer keys.
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setExamVariant("A")}
                      className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                        examVariant === "A"
                          ? "bg-zinc-950 text-white dark:bg-white dark:text-black"
                          : "border border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-400"
                      }`}
                    >
                      Variant Set A
                    </button>
                    <button
                      onClick={() => setExamVariant("B")}
                      className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                        examVariant === "B"
                          ? "bg-zinc-950 text-white dark:bg-white dark:text-black"
                          : "border border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-400"
                      }`}
                    >
                      Variant Set B
                    </button>
                  </div>

                  <div className="p-3.5 rounded-2xl border border-black/[0.06] dark:border-white/[0.08] bg-zinc-50 dark:bg-white/[0.02] flex items-center justify-between text-xs text-zinc-700 dark:text-zinc-300">
                    <span>Includes Complete Marking Rubric</span>
                    <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">Ready to Print</span>
                  </div>
                </div>

                {/* Right: Mock Question Paper */}
                <div className="lg:col-span-7 rounded-2xl border border-black/[0.08] dark:border-white/10 bg-zinc-950 p-6 sm:p-7 text-white shadow-inner font-sans">
                  
                  {/* Paper Header */}
                  <div className="text-center border-b border-white/10 pb-4 mb-4">
                    <div className="text-[11px] font-mono tracking-widest uppercase text-[#D4AF37]">
                      CBSE Periodic Assessment • Term 2 (2026)
                    </div>
                    <div className="text-base font-bold text-white mt-1">
                      Grade 10 — Physics &amp; Chemistry (Set {examVariant})
                    </div>
                    <div className="flex items-center justify-center gap-4 text-[11px] text-zinc-400 font-mono mt-1">
                      <span>Max Marks: 40</span>
                      <span>•</span>
                      <span>Time: 90 Minutes</span>
                    </div>
                  </div>

                  {/* Questions Section Preview */}
                  <div className="space-y-3.5 text-xs">
                    <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5">
                      <div className="flex justify-between items-start">
                        <span className="font-bold text-white">Q1. Section A (MCQ — 1 Mark)</span>
                        <span className="text-[10px] font-mono text-zinc-400">[1M]</span>
                      </div>
                      <p className="text-zinc-300 mt-1">
                        {examVariant === "A" 
                          ? "What is the direction of the magnetic field lines inside a current-carrying solenoid?" 
                          : "Why does an electric current in a circular loop produce a uniform magnetic field at its centre?"}
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5">
                      <div className="flex justify-between items-start">
                        <span className="font-bold text-white">Q2. Section B (Short Answer — 3 Marks)</span>
                        <span className="text-[10px] font-mono text-zinc-400">[3M]</span>
                      </div>
                      <p className="text-zinc-300 mt-1">
                        Explain why copper cannot displace zinc from its salt solution with reference to the reactivity series.
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-zinc-400 font-mono">
                    <span>Generated in 1.4 seconds</span>
                    <span className="text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Verified Blueprint
                    </span>
                  </div>

                </div>

              </div>
            )}

            {/* ========================================================================= */}
            {/* TAB 5: HOUSE CUP STANDINGS */}
            {/* ========================================================================= */}
            {activeTab === "houses" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                
                {/* Left: Info */}
                <div className="lg:col-span-5 space-y-6">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#946E1E] dark:text-[#D4AF37] font-bold">
                      Student Merit &amp; Sports
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-medium tracking-tight text-zinc-950 dark:text-white mt-1">
                      Annual House Cup Race
                    </h3>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2.5 leading-relaxed">
                      Points update automatically from teacher merits, sports day meets, debate rounds, and academic milestones.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl border border-black/[0.06] dark:border-white/[0.08] bg-zinc-50 dark:bg-white/[0.02]">
                    <div className="text-xs font-bold text-zinc-900 dark:text-white">Recent Merit Spotlight</div>
                    <div className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                      Aarav Sharma won <strong>+50 pts</strong> for Phoenix House in the National Science Olympiad.
                    </div>
                  </div>
                </div>

                {/* Right: Live Standings */}
                <div className="lg:col-span-7 rounded-2xl border border-black/[0.08] dark:border-white/10 bg-zinc-950 p-6 sm:p-7 text-white shadow-inner space-y-3.5">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-1">
                    <span className="text-xs font-bold text-white">Current House Standings</span>
                    <span className="text-[10px] font-mono text-zinc-400">Term 2 Tally</span>
                  </div>

                  {houses.map((house) => {
                    const isSelected = activeHouse === house.id;
                    return (
                      <div
                        key={house.id}
                        onClick={() => setActiveHouse(house.id)}
                        className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                          isSelected 
                            ? "bg-white/[0.06] border-white/20" 
                            : "bg-white/[0.02] border-white/5 hover:bg-white/[0.04]"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-xs font-bold text-zinc-400">{house.rank}</span>
                            <div className="h-3 w-3 rounded-full" style={{ backgroundColor: house.color }} />
                            <div>
                              <div className="text-xs font-bold text-white">{house.name} House</div>
                              <div className="text-[10px] text-zinc-400">{house.motto}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="font-mono text-sm font-bold text-white">{house.pts}</span>
                            <span className="text-[10px] font-mono text-zinc-400 ml-1">pts</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            )}

          </div>

          {/* Quiet Trust Strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 border-t border-black/[0.06] dark:border-white/[0.06] px-6 sm:px-8 py-5 bg-black/[0.01] dark:bg-white/[0.01] text-center">
            <div>
              <div className="text-lg font-mono font-bold text-zinc-950 dark:text-white">0% Fee</div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400">UPI Surcharges</div>
            </div>
            <div>
              <div className="text-lg font-mono font-bold text-zinc-950 dark:text-white">&lt; 1s Sync</div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Live Bus Signals</div>
            </div>
            <div>
              <div className="text-lg font-mono font-bold text-zinc-950 dark:text-white">100% Offline</div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Gate Card Check</div>
            </div>
            <div>
              <div className="text-lg font-mono font-bold text-zinc-950 dark:text-white">12 Modules</div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400">All Included</div>
            </div>
          </div>

        </div>

      </div>

    </section>
  );
}
