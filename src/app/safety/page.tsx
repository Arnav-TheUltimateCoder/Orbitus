"use client";

import { useState } from "react";
import Link from "next/link";
import { OrbitusLogo } from "@/components/ui/OrbitusLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { 
  Shield, Bus, CheckCircle2, ArrowUpRight, Sparkles, 
  WifiOff, PhoneCall, AlertTriangle, QrCode, Lock,
  Radio, Clock, MapPin, Download, Check
} from "lucide-react";
import SmoothScroll from "@/components/landing/SmoothScroll";
import ShinyText from "@/components/react-bits/ShinyText";
import Magnet from "@/components/react-bits/Magnet";
import SpotlightCard from "@/components/react-bits/SpotlightCard";

export default function SafetyPage() {
  const [activeTab, setActiveTab] = useState<"transit" | "gate" | "passcode" | "emergency">("transit");
  const [passcodeCopied, setPasscodeCopied] = useState(false);

  const copyDemoCode = () => {
    navigator.clipboard.writeText("8492");
    setPasscodeCopied(true);
    setTimeout(() => setPasscodeCopied(false), 2000);
  };

  return (
    <SmoothScroll>
      <main className="overflow-x-hidden w-full max-w-full min-h-[100dvh] bg-[#FAFBFD] dark:bg-orbitus-dark text-zinc-950 dark:text-white transition-colors duration-500 font-sans relative selection:bg-orbitus-gold selection:text-white">
        
        {/* Ambient Radial Background Aura */}
        <div className="pointer-events-none fixed -top-[20%] left-1/2 -translate-x-1/2 w-[900px] h-[900px] rounded-full bg-amber-500/[0.07] dark:bg-orbitus-gold/[0.04] blur-[140px]" />
        <div className="pointer-events-none fixed bottom-0 right-0 w-[600px] h-[600px] rounded-full bg-emerald-500/[0.03] dark:bg-emerald-500/[0.02] blur-[120px]" />

        {/* Spatial Grid */}
        <div 
          className="pointer-events-none fixed inset-0 opacity-[0.03] dark:opacity-[0.04]"
          style={{
            backgroundImage: `linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)`,
            backgroundSize: '4rem 4rem',
            maskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, black 30%, transparent 100%)',
            WebkitMaskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, black 30%, transparent 100%)'
          }}
        />

        {/* Floating Island Navigation */}
        <header className="sticky top-0 z-50 px-4 sm:px-6 pt-4 pb-2">
          <nav className="max-w-6xl mx-auto flex items-center justify-between rounded-full border border-black/[0.06] dark:border-white/10 bg-white/75 dark:bg-[#070707]/80 px-4 sm:px-6 py-3 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none">
            <Link href="/" className="flex items-center gap-3 group">
              <OrbitusLogo className="h-8 w-8 rounded-full shadow-sm ring-1 ring-black/10 dark:ring-white/20 transition-transform group-hover:scale-105" />
              <span className="text-sm font-bold tracking-[0.2em] uppercase text-zinc-950 dark:text-white">Orbitus</span>
            </Link>

            <div className="hidden md:flex items-center gap-8 text-xs font-semibold tracking-wider uppercase text-zinc-600 dark:text-zinc-400">
              <Link href="/#features" className="hover:text-zinc-950 dark:hover:text-white transition-colors">Features</Link>
              <Link href="/portals" className="hover:text-zinc-950 dark:hover:text-white transition-colors">Portals</Link>
              <Link href="/safety" className="text-[#946E1E] dark:text-orbitus-gold font-bold">Safety</Link>
              <Link href="/apps" className="hover:text-zinc-950 dark:hover:text-white transition-colors flex items-center gap-1.5">
                <Download className="h-3 w-3 text-[#946E1E] dark:text-orbitus-gold" strokeWidth={2} /> Apps
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <ThemeToggle />
              <Link
                href="/auth/login"
                className="hidden sm:inline-block text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white px-3 py-1.5 transition-colors"
              >
                Sign In
              </Link>
              <Magnet magnetStrength={0.25}>
                <Link
                  href="/register"
                  className="flex items-center gap-2 rounded-full border border-black/10 dark:border-white/20 bg-zinc-950 text-white dark:bg-white dark:text-black px-4 py-2 text-xs font-bold uppercase tracking-wider hover:opacity-90 active:scale-95 transition-all shadow-sm"
                >
                  <span>Register</span>
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </Magnet>
            </div>
          </nav>
        </header>

        {/* Hero Section */}
        <section className="relative z-10 max-w-6xl mx-auto px-6 sm:px-8 pt-16 sm:pt-24 pb-20 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-600/20 bg-[#FDF8ED] dark:bg-orbitus-gold/10 px-4 py-1.5 text-xs font-semibold tracking-widest uppercase text-[#946E1E] dark:text-orbitus-gold mb-8 shadow-sm">
            <Shield className="h-3.5 w-3.5" />
            <ShinyText text="PHYSICAL & DIGITAL STUDENT PROTECTION" speed={3.2} />
          </div>

          <h1 className="max-w-5xl mx-auto text-5xl sm:text-7xl md:text-8xl tracking-tighter leading-[0.93] font-medium text-zinc-950 dark:text-white">
            Real-World Safety. <br />
            <span className="italic font-serif font-light text-[#946E1E] dark:text-orbitus-gold">
              Every Step of the Journey.
            </span>
          </h1>

          <p className="mt-8 max-w-2xl mx-auto text-base sm:text-lg md:text-xl text-zinc-600 dark:text-zinc-400 font-normal leading-relaxed">
            From morning bus pickups to afternoon dismissals, Orbitus protects students with live GPS tracking, parent verification exit passcodes, and offline gate redundancy.
          </p>

          <div className="mt-12 flex justify-center">
            <div className="inline-flex items-center gap-3 p-1.5 rounded-full border border-black/[0.06] dark:border-white/10 bg-white/70 dark:bg-white/[0.02] backdrop-blur-xl shadow-sm">
              {[
                { id: "transit", label: "Live Bus GPS", icon: Bus },
                { id: "gate", label: "Smart Gate Safety", icon: Shield },
                { id: "passcode", label: "Parent Exit Code", icon: Lock },
                { id: "emergency", label: "Emergency SOS", icon: AlertTriangle }
              ].map((pill) => {
                const Icon = pill.icon;
                const isSelected = activeTab === pill.id;
                return (
                  <button
                    key={pill.id}
                    onClick={() => setActiveTab(pill.id as any)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                      isSelected
                        ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-sm"
                        : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{pill.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4 Core Pillars of School Safety (Doppelrand Bento) */}
        <section className="relative z-10 max-w-6xl mx-auto px-6 sm:px-8 pb-24">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* PILLAR 1: LIVE BUS TRACKING */}
            <SpotlightCard className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-8">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 text-zinc-900 dark:text-white shadow-sm">
                    <Bus className="h-6 w-6 text-[#946E1E] dark:text-orbitus-gold" strokeWidth={1.5} />
                  </div>
                  <span className="rounded-full bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Sub-Second GPS
                  </span>
                </div>

                <h3 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                  Real-Time Bus Fleet GPS
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2.5 leading-relaxed">
                  Parents see exact vehicle coordinates, travel speeds, and arrival forecasts on their phones. Drivers broadcast continuous updates using standard smartphones—no expensive proprietary hardware required.
                </p>

                {/* Interactive Simulation Strip */}
                <div className="mt-6 p-4 rounded-2xl bg-zinc-950 dark:bg-[#070707] text-white border border-white/10 shadow-inner space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-amber-500/20 text-[#D4AF37] border border-amber-500/30 flex items-center justify-center font-mono text-xs font-bold">
                        14
                      </div>
                      <div>
                        <div className="text-xs font-bold">Route 14 Express</div>
                        <div className="text-[10px] text-zinc-400">Driver: Rajesh Kumar • Plate DL-01-AX-9921</div>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-400">32 km/h</span>
                  </div>
                  
                  <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-zinc-400">
                    <span>Next Stop: Sector 18 Hub</span>
                    <span className="text-emerald-400 font-semibold">Arriving in 4 min</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-zinc-100 dark:border-white/5 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                <span>Automatic Geofencing</span>
                <span className="font-mono text-[11px]">Zero Lag</span>
              </div>
            </SpotlightCard>

            {/* PILLAR 2: SMART GATE SAFETY */}
            <SpotlightCard className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-8">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 text-zinc-900 dark:text-white shadow-sm">
                    <Shield className="h-6 w-6 text-[#946E1E] dark:text-orbitus-gold" strokeWidth={1.5} />
                  </div>
                  <span className="rounded-full bg-zinc-100 dark:bg-white/10 border border-zinc-200/60 dark:border-white/10 px-3 py-1 text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
                    Offline Caching
                  </span>
                </div>

                <h3 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                  Fast Gate Taps with Zero-Internet Redundancy
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2.5 leading-relaxed">
                  Student smart cards scan instantly in under 15 milliseconds. Full local database caching guarantees attendance registers and gate passes work normally even during broadband internet cuts.
                </p>

                <div className="mt-6 p-4 rounded-2xl bg-zinc-950 dark:bg-[#070707] text-white border border-white/10 shadow-inner space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-400 font-medium">Scan Latency</span>
                    <span className="font-mono font-bold text-emerald-400">14ms (Instant)</span>
                  </div>
                  <div className="flex justify-between items-center text-xs pt-1 border-t border-white/5">
                    <span className="text-zinc-400 font-medium">Offline Storage Buffer</span>
                    <span className="font-semibold text-white">5,000+ Scans Cached</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-zinc-100 dark:border-white/5 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                <span>RFID &amp; NFC Compatible</span>
                <span className="font-mono text-[11px]">Auto-Sync on Reconnect</span>
              </div>
            </SpotlightCard>

            {/* PILLAR 3: PARENT EXIT PASSCODE */}
            <SpotlightCard className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-8">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 text-zinc-900 dark:text-white shadow-sm">
                    <Lock className="h-6 w-6 text-[#946E1E] dark:text-orbitus-gold" strokeWidth={1.5} />
                  </div>
                  <span className="rounded-full bg-amber-500/10 border border-amber-500/25 px-3 py-1 text-[11px] font-semibold text-[#946E1E] dark:text-orbitus-gold">
                    Dismissal Security
                  </span>
                </div>

                <h3 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                  Parent Passcode Verification
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2.5 leading-relaxed">
                  Primary and middle school students are released only after gate duty teachers verify the dynamic exit passcode displayed on the parent&apos;s authorized mobile phone app.
                </p>

                <div className="mt-6 p-4 rounded-2xl bg-zinc-950 dark:bg-[#070707] border border-white/10 shadow-inner flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Dynamic Exit Passcode</span>
                    <div className="text-2xl font-mono font-bold text-white tracking-widest mt-0.5">8492</div>
                  </div>
                  <button
                    onClick={copyDemoCode}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
                  >
                    {passcodeCopied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                    <span>{passcodeCopied ? "Copied" : "Copy Code"}</span>
                  </button>
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-zinc-100 dark:border-white/5 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                <span>Prevents Unauthorized Pickups</span>
                <span className="font-mono text-[11px]">Refreshes Daily</span>
              </div>
            </SpotlightCard>

            {/* PILLAR 4: EMERGENCY BROADCASTS */}
            <SpotlightCard className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-8">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 text-zinc-900 dark:text-white shadow-sm">
                    <AlertTriangle className="h-6 w-6 text-[#946E1E] dark:text-orbitus-gold" strokeWidth={1.5} />
                  </div>
                  <span className="rounded-full bg-rose-500/10 border border-rose-500/25 px-3 py-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                    Emergency Alert
                  </span>
                </div>

                <h3 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                  1-Tap Emergency Broadcasts
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2.5 leading-relaxed">
                  Instant crisis notifications for weather lockdowns, medical emergencies, or facility issues. Dispatches immediately to all registered parent phones, staff dashboards, and digital signs.
                </p>

                <div className="mt-6 p-4 rounded-2xl bg-zinc-950 dark:bg-[#070707] border border-white/10 shadow-inner flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                    <PhoneCall className="h-5 w-5 animate-pulse" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white block">Central Safety Desk Link</span>
                    <span className="text-[11px] text-zinc-400">Instant direct phone line to school security</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-zinc-100 dark:border-white/5 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                <span>Push Notification + SMS</span>
                <span className="font-mono text-[11px]">Instant Dispatch</span>
              </div>
            </SpotlightCard>

          </div>
        </section>

        {/* High-Impact CTA */}
        <section className="relative z-10 max-w-6xl mx-auto px-6 sm:px-8 py-20 text-center">
          <div className="rounded-[2.5rem] border border-black/[0.06] dark:border-white/10 bg-gradient-to-b from-white to-zinc-50 dark:from-[#0d0d0d] dark:to-[#050505] p-12 sm:p-20 shadow-sm relative overflow-hidden">
            <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-amber-500/10 dark:bg-orbitus-gold/10 blur-[100px]" />
            
            <div className="relative z-10 max-w-2xl mx-auto space-y-6">
              <h2 className="text-3xl sm:text-5xl font-medium tracking-tight text-zinc-950 dark:text-white">
                Protect your school community with Orbitus.
              </h2>
              <p className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Experience peace of mind every single morning and afternoon.
              </p>
              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Magnet magnetStrength={0.25}>
                  <Link
                    href="/register"
                    className="px-8 py-4 rounded-full bg-zinc-950 text-white dark:bg-white dark:text-black font-bold text-xs uppercase tracking-wider hover:opacity-90 active:scale-95 transition-all shadow-md"
                  >
                    Register Your School
                  </Link>
                </Magnet>
                <Link
                  href="/auth/login"
                  className="px-8 py-4 rounded-full border border-black/10 dark:border-white/20 bg-transparent text-zinc-900 dark:text-white font-bold text-xs uppercase tracking-wider hover:bg-black/5 dark:hover:bg-white/5 transition-all"
                >
                  Sign In to Safety Portal
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="relative z-10 max-w-6xl mx-auto px-6 sm:px-8 py-12 border-t border-black/[0.06] dark:border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 gap-6">
          <div className="flex items-center gap-3">
            <OrbitusLogo className="h-6 w-6 rounded-full shadow-sm" />
            <div className="flex items-center gap-2">
              <span className="font-semibold text-zinc-900 dark:text-white">Orbitus</span>
              <span>• Modern School Platform</span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/" className="hover:text-zinc-900 dark:hover:text-white transition-colors">Home</Link>
            <Link href="/portals" className="hover:text-zinc-900 dark:hover:text-white transition-colors">Portals</Link>
            <Link href="/safety" className="hover:text-zinc-900 dark:hover:text-white transition-colors text-zinc-900 dark:text-white font-semibold">Safety</Link>
            <Link href="/apps" className="hover:text-zinc-900 dark:hover:text-white transition-colors">Apps</Link>
            <Link href="/auth/login" className="hover:text-zinc-900 dark:hover:text-white transition-colors">Sign In</Link>
          </div>
        </footer>

      </main>
    </SmoothScroll>
  );
}

function Copy({ className }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}
