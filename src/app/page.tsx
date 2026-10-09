"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { OrbitusLogo } from "@/components/ui/OrbitusLogo";
import { OrbitusAnimatedLogo } from "@/components/ui/OrbitusAnimatedLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { 
  Sparkles, ArrowUpRight, Zap, Shield, Fingerprint, BookOpen, Users, 
  Download, Monitor, Laptop, Smartphone, CheckCircle2, QrCode, 
  Layers, HardDrive, Terminal, Check, ChevronRight
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import Link from "next/link";

export default function LandingPage() {
  const router = useRouter();
  const [isExiting, setIsExiting] = useState(false);
  const [downloadingPlatform, setDownloadingPlatform] = useState<string | null>(null);

  const handleNavigation = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    setIsExiting(true);
    setTimeout(() => {
      router.push(path);
    }, 600);
  };

  const handleDownload = (platform: string, filename: string) => {
    setDownloadingPlatform(platform);
    setTimeout(() => {
      setDownloadingPlatform(null);
      const element = document.createElement("a");
      const file = new Blob([`Orbitus Client Installer for ${platform}\nVersion: 2.4.1 Stable\nArchitecture: Universal\nChecksum: sha256:7f9a88bc01124`], { type: "text/plain" });
      element.href = URL.createObjectURL(file);
      element.download = filename;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    }, 800);
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#FAFBFD] dark:bg-orbitus-dark text-zinc-950 dark:text-white selection:bg-amber-100 selection:text-amber-900 dark:selection:bg-white dark:selection:text-black overflow-hidden relative font-sans transition-colors duration-500">
      
      {/* Background Ambient Glows */}
      <div className="pointer-events-none absolute -top-[20%] left-1/2 -translate-x-1/2 w-[850px] h-[850px] rounded-full bg-amber-100/35 dark:bg-white/[0.03] blur-[130px] transition-all" />
      <div className="pointer-events-none absolute bottom-0 right-0 w-[550px] h-[550px] rounded-full bg-orange-50/40 dark:bg-orbitus-lightBlue/[0.05] blur-[110px] transition-all" />

      {/* Grid Pattern Overlay */}
      <div 
        className="pointer-events-none absolute inset-0 opacity-[0.035] dark:opacity-[0.05]"
        style={{
          backgroundImage: `linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)`,
          backgroundSize: '4rem 4rem',
          maskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, black 20%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, black 20%, transparent 100%)'
        }}
      />

      {/* Wrapping content for exit animation */}
      <div className={`relative transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] ${isExiting ? "-translate-x-full opacity-0 blur-xl" : "translate-x-0 opacity-100 blur-0"}`}>
        
        {/* Navigation Bar */}
        <nav className="relative z-50 flex items-center justify-between px-6 sm:px-8 py-6 w-full max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <OrbitusLogo className="h-8 w-8 rounded-full shadow-sm" />
            <span className="text-sm font-bold tracking-[0.2em] uppercase text-zinc-950 dark:text-white">Orbitus</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8 text-xs font-semibold tracking-widest uppercase text-zinc-500 dark:text-white/50">
            <a href="#platform" className="hover:text-zinc-950 dark:hover:text-white transition-colors">Platform</a>
            <a href="#download" className="hover:text-zinc-950 dark:hover:text-white transition-colors flex items-center gap-1.5 text-zinc-800 dark:text-white font-bold">
              <Download className="h-3 w-3 text-[#946E1E] dark:text-orbitus-gold" /> Downloads
            </a>
            <a href="/auth/login" onClick={(e) => handleNavigation(e, '/auth/login')} className="hover:text-zinc-950 dark:hover:text-white transition-colors">Sign In</a>
            <a href="/register" onClick={(e) => handleNavigation(e, '/register')} className="rounded-full border border-zinc-200 dark:border-white/20 px-4 py-2 text-zinc-900 dark:text-white hover:bg-zinc-100 dark:hover:bg-white/10 transition-colors">
              Onboard School <ArrowUpRight className="inline h-3 w-3 ml-1" />
            </a>
          </div>

          <div className="flex items-center gap-3">
            {/* Theme Switcher Toggle */}
            <ThemeToggle />

            <a 
              href="/auth/login" 
              onClick={(e) => handleNavigation(e, '/auth/login')} 
              className="md:hidden text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white"
            >
              Sign In
            </a>
          </div>
        </nav>

        {/* HERO SECTION */}
        <main className="relative z-10 mx-auto max-w-7xl px-6 sm:px-8 pt-24 sm:pt-32 pb-32">
          
          <div className="flex flex-col items-center text-center animate-in fade-in slide-in-from-bottom-12 duration-1000 ease-[cubic-bezier(0.32,0.72,0,1)]">
            
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-600/20 bg-[#FDF8ED] dark:bg-orbitus-gold/10 px-4 py-1.5 text-xs font-semibold tracking-widest uppercase text-[#946E1E] dark:text-orbitus-gold mb-8 shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#946E1E] dark:text-orbitus-gold" />
              <span>Digital Campus OS • Version 2.4</span>
            </div>

            <h1 className="max-w-4xl text-6xl font-medium tracking-tighter sm:text-7xl md:text-8xl lg:text-[7rem] leading-[0.92] text-zinc-950 dark:text-white">
              Digital Campus <br />
              <span className="bg-gradient-to-b from-zinc-950 via-zinc-800 to-zinc-400 dark:from-white dark:to-white/30 bg-clip-text text-transparent italic pr-4">
                Perfected.
              </span>
            </h1>

            <p className="mt-10 max-w-2xl text-lg font-normal leading-relaxed text-zinc-500 dark:text-white/50 md:text-xl">
              Orbitus brings all your school operations into one simple, fast, and connected digital platform. Built for modern education with zero-fee UPI and live bus telemetry.
            </p>

            {/* Nested Island Buttons with Rotating Arrow Disk */}
            <div className="mt-14 flex flex-col sm:flex-row items-center gap-5">
              <a 
                href="/auth/login" 
                onClick={(e) => handleNavigation(e, '/auth/login')} 
                className="group relative flex h-14 items-center gap-4 rounded-full bg-zinc-950 dark:bg-white pl-8 pr-2 transition-all hover:scale-105 active:scale-95 shadow-[0_12px_36px_rgba(0,0,0,0.15)] dark:shadow-[0_0_40px_rgba(255,255,255,0.2)] text-white dark:text-black"
              >
                <span className="text-sm font-bold tracking-widest uppercase">Log In</span>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white dark:bg-black text-zinc-950 dark:text-white transition-transform duration-500 group-hover:rotate-45">
                  <ArrowUpRight className="h-4 w-4" />
                </div>
              </a>
              
              <a 
                href="/register" 
                onClick={(e) => handleNavigation(e, '/register')} 
                className="group relative flex h-14 items-center gap-4 rounded-full border border-black/[0.08] dark:border-white/20 bg-white/70 dark:bg-white/5 pl-8 pr-2 backdrop-blur-md transition-all hover:bg-white dark:hover:bg-white/10 active:scale-95 text-zinc-900 dark:text-white shadow-sm"
              >
                <span className="text-sm font-bold tracking-widest uppercase">Register School</span>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black/[0.04] dark:bg-white/10 text-zinc-900 dark:text-white transition-transform duration-500 group-hover:rotate-45">
                  <ArrowUpRight className="h-4 w-4" />
                </div>
              </a>
            </div>
          </div>

          {/* Floating Orbital UI Presentation / Features */}
          <div id="platform" className="mt-36 sm:mt-44 relative flex justify-center animate-in fade-in slide-in-from-bottom-24 duration-1000 delay-300 ease-[cubic-bezier(0.32,0.72,0,1)] fill-mode-both">
            
            {/* Huge decorative central logo */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.04] dark:opacity-10 pointer-events-none">
              <OrbitusAnimatedLogo className="h-[600px] w-[600px] text-zinc-950 dark:text-white" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10 w-full max-w-6xl">
              
              {/* Card 1: Students & Teachers */}
              <div className="flex flex-col gap-6 pt-0 md:pt-12">
                <div className="rounded-[2.5rem] border border-black/[0.04] dark:border-white/10 bg-black/[0.015] dark:bg-white/[0.02] p-2 backdrop-blur-3xl transition-transform hover:scale-[1.02] duration-500 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.04)] dark:shadow-none hover:bg-black/[0.03] dark:hover:bg-white/[0.04]">
                  <div className="flex h-full flex-col justify-between rounded-[calc(2.5rem-0.5rem)] bg-white/90 dark:bg-white/5 p-8 border border-black/[0.03] dark:border-white/5 shadow-[inset_0_1px_0_rgba(255,255,255,1)] dark:shadow-none">
                    <div className="rounded-2xl border border-black/[0.06] dark:border-white/10 bg-zinc-50 dark:bg-white/10 p-4 w-max mb-12 shadow-sm text-zinc-900 dark:text-white">
                      <BookOpen className="h-6 w-6" strokeWidth={1.5} />
                    </div>
                    <div>
                      <h3 className="text-xl font-medium tracking-tight mb-2 text-zinc-900 dark:text-white">For Students & Teachers</h3>
                      <p className="text-sm text-zinc-500 dark:text-white/50 leading-relaxed">Academic tracking, daily assignments, study materials, and high-speed classroom operations.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 2: Parents (Highlight Luxury Card) */}
              <div className="flex flex-col gap-6">
                <div className="rounded-[2.5rem] border border-amber-600/25 dark:border-orbitus-gold/20 bg-[#FDF8ED]/40 dark:bg-orbitus-lightBlue/20 p-2 backdrop-blur-3xl shadow-[0_20px_50px_-15px_rgba(212,175,55,0.12)] dark:shadow-[0_0_100px_-20px_rgba(197,168,128,0.15)] transition-transform hover:scale-[1.02] duration-500">
                  <div className="flex h-full flex-col justify-between rounded-[calc(2.5rem-0.5rem)] bg-white/95 dark:bg-orbitus-blue/50 p-8 border border-amber-600/20 dark:border-orbitus-gold/20 shadow-[inset_0_1px_0_rgba(255,255,255,1)] dark:shadow-none">
                    <div className="flex items-center justify-between mb-12">
                      <div className="rounded-2xl border border-amber-500/25 dark:border-orbitus-gold/20 bg-[#FDF8ED] dark:bg-orbitus-gold/20 p-4 w-max shadow-[0_4px_16px_rgba(212,175,55,0.12)] dark:shadow-[0_0_30px_rgba(197,168,128,0.1)] text-[#946E1E] dark:text-orbitus-gold">
                        <Users className="h-6 w-6" strokeWidth={1.5} />
                      </div>
                      <span className="flex h-2.5 w-2.5 rounded-full bg-[#946E1E] dark:bg-orbitus-gold ring-4 ring-amber-100 dark:ring-transparent animate-ping" />
                    </div>
                    <div>
                      <h3 className="text-xl font-medium tracking-tight mb-2 text-zinc-900 dark:text-white">For Parents</h3>
                      <p className="text-sm text-zinc-600 dark:text-white/60 leading-relaxed">Complete academic updates, live bus tracking, fast fee payments, and direct communication.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 3: Top Security */}
              <div className="flex flex-col gap-6 pt-0 md:pt-24">
                <div className="rounded-[2.5rem] border border-black/[0.04] dark:border-white/10 bg-black/[0.015] dark:bg-white/[0.02] p-2 backdrop-blur-3xl transition-transform hover:scale-[1.02] duration-500 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.04)] dark:shadow-none hover:bg-black/[0.03] dark:hover:bg-white/[0.04]">
                  <div className="flex h-full flex-col justify-between rounded-[calc(2.5rem-0.5rem)] bg-white/90 dark:bg-white/5 p-8 border border-black/[0.03] dark:border-white/5 shadow-[inset_0_1px_0_rgba(255,255,255,1)] dark:shadow-none">
                    <div className="rounded-2xl border border-black/[0.06] dark:border-white/10 bg-zinc-50 dark:bg-white/10 p-4 w-max mb-12 shadow-sm text-zinc-900 dark:text-white">
                      <Shield className="h-6 w-6" strokeWidth={1.5} />
                    </div>
                    <div>
                      <h3 className="text-xl font-medium tracking-tight mb-2 text-zinc-900 dark:text-white">Top Security</h3>
                      <p className="text-sm text-zinc-500 dark:text-white/50 leading-relaxed">Strict double-check gate exits for young students, parent OTPs, and fast Tap-and-Go ID cards.</p>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* ========================================================================= */}
          {/* THE NEW REDESIGNED DOWNLOADS SECTION (#download) */}
          {/* ========================================================================= */}
          <section id="download" className="mt-48 pt-12 border-t border-zinc-200/60 dark:border-white/10">
            
            {/* Section Header */}
            <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-16">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-600/20 bg-[#FDF8ED] dark:bg-orbitus-gold/10 px-4 py-1.5 text-xs font-semibold tracking-widest uppercase text-[#946E1E] dark:text-orbitus-gold mb-4 shadow-sm">
                <Download className="h-3.5 w-3.5" />
                <span>Orbitus Everywhere • Native App Suite</span>
              </div>
              
              <h2 className="text-4xl sm:text-5xl md:text-6xl font-medium tracking-tight text-zinc-950 dark:text-white leading-tight">
                High-Performance Clients. <br />
                <span className="italic font-serif font-light text-[#946E1E] dark:text-orbitus-gold">
                  For Every Ecosystem.
                </span>
              </h2>

              <p className="mt-4 text-base text-zinc-500 dark:text-white/50 max-w-xl leading-relaxed">
                Hardware-accelerated native clients for administrators, teachers, parents, and students. Offline timetable cache, sub-second RFID tap listeners, and live bus GPS widgets.
              </p>
            </div>

            {/* Master Downloads Bento Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 max-w-6xl mx-auto">
              
              {/* PLATFORM 1: macOS Client */}
              <div className="md:col-span-6 rounded-[2.5rem] border border-black/[0.04] dark:border-white/10 bg-black/[0.015] dark:bg-white/[0.02] p-2 backdrop-blur-3xl shadow-[0_16px_40px_-12px_rgba(0,0,0,0.04)] dark:shadow-none hover:shadow-lg transition-all duration-500">
                <div className="h-full rounded-[calc(2.5rem-0.5rem)] bg-white/90 dark:bg-[#0a0a0a] p-8 border border-black/[0.03] dark:border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,1)] dark:shadow-none flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-8">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 text-zinc-900 dark:text-white shadow-sm">
                        <Monitor className="h-6 w-6" strokeWidth={1.5} />
                      </div>
                      <span className="rounded-full bg-zinc-100 dark:bg-white/10 px-3 py-1 text-[11px] font-semibold text-zinc-700 dark:text-white/80 border border-zinc-200/60 dark:border-white/10">
                        Apple Silicon & Intel
                      </span>
                    </div>

                    <h3 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">Orbitus for Mac</h3>
                    <p className="text-xs text-zinc-500 dark:text-white/50 mt-2 leading-relaxed">
                      Metal GPU acceleration, native menu-bar bus telemetry ticker, Touch ID document vault unlock, and offline grading studio.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                      <span className="flex items-center gap-1 bg-zinc-50 dark:bg-white/5 px-2.5 py-1 rounded-lg border border-zinc-200/60 dark:border-white/5">
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" /> macOS 12.0+
                      </span>
                      <span className="flex items-center gap-1 bg-zinc-50 dark:bg-white/5 px-2.5 py-1 rounded-lg border border-zinc-200/60 dark:border-white/5">
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Universal (.dmg)
                      </span>
                      <span className="flex items-center gap-1 bg-zinc-50 dark:bg-white/5 px-2.5 py-1 rounded-lg border border-zinc-200/60 dark:border-white/5">
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" /> v2.4.1 (64 MB)
                      </span>
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-zinc-100 dark:border-white/5">
                    <button
                      onClick={() => handleDownload("macOS", "Orbitus-v2.4.1-Universal.dmg")}
                      disabled={downloadingPlatform === "macOS"}
                      className="w-full flex items-center justify-between rounded-full bg-zinc-950 dark:bg-white pl-6 pr-2 py-2 text-xs font-bold tracking-wider uppercase text-white dark:text-black shadow-sm hover:scale-[1.01] active:scale-[0.98] transition-all"
                    >
                      <span>{downloadingPlatform === "macOS" ? "Starting Download..." : "Download for macOS"}</span>
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white dark:bg-black text-zinc-950 dark:text-white">
                        <Download className="h-4 w-4" />
                      </div>
                    </button>
                  </div>
                </div>
              </div>

              {/* PLATFORM 2: Windows Client */}
              <div className="md:col-span-6 rounded-[2.5rem] border border-black/[0.04] dark:border-white/10 bg-black/[0.015] dark:bg-white/[0.02] p-2 backdrop-blur-3xl shadow-[0_16px_40px_-12px_rgba(0,0,0,0.04)] dark:shadow-none hover:shadow-lg transition-all duration-500">
                <div className="h-full rounded-[calc(2.5rem-0.5rem)] bg-white/90 dark:bg-[#0a0a0a] p-8 border border-black/[0.03] dark:border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,1)] dark:shadow-none flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-8">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 text-zinc-900 dark:text-white shadow-sm">
                        <Laptop className="h-6 w-6" strokeWidth={1.5} />
                      </div>
                      <span className="rounded-full bg-zinc-100 dark:bg-white/10 px-3 py-1 text-[11px] font-semibold text-zinc-700 dark:text-white/80 border border-zinc-200/60 dark:border-white/10">
                        Windows 11 & 10
                      </span>
                    </div>

                    <h3 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">Orbitus for Windows</h3>
                    <p className="text-xs text-zinc-500 dark:text-white/50 mt-2 leading-relaxed">
                      Optimized for administrative workstations. Direct hardware RFID turnstile listeners, batch marksheets processing, and background telemetry daemons.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                      <span className="flex items-center gap-1 bg-zinc-50 dark:bg-white/5 px-2.5 py-1 rounded-lg border border-zinc-200/60 dark:border-white/5">
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" /> x64 & ARM64
                      </span>
                      <span className="flex items-center gap-1 bg-zinc-50 dark:bg-white/5 px-2.5 py-1 rounded-lg border border-zinc-200/60 dark:border-white/5">
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" /> MSIX & Standalone EXE
                      </span>
                      <span className="flex items-center gap-1 bg-zinc-50 dark:bg-white/5 px-2.5 py-1 rounded-lg border border-zinc-200/60 dark:border-white/5">
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" /> v2.4.1 (72 MB)
                      </span>
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-zinc-100 dark:border-white/5">
                    <button
                      onClick={() => handleDownload("Windows", "Orbitus-Setup-x64-v2.4.1.exe")}
                      disabled={downloadingPlatform === "Windows"}
                      className="w-full flex items-center justify-between rounded-full bg-zinc-950 dark:bg-white pl-6 pr-2 py-2 text-xs font-bold tracking-wider uppercase text-white dark:text-black shadow-sm hover:scale-[1.01] active:scale-[0.98] transition-all"
                    >
                      <span>{downloadingPlatform === "Windows" ? "Starting Download..." : "Download for Windows (.exe)"}</span>
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white dark:bg-black text-zinc-950 dark:text-white">
                        <Download className="h-4 w-4" />
                      </div>
                    </button>
                  </div>
                </div>
              </div>

              {/* PLATFORM 3: Mobile Apps & Instant QR Scanner */}
              <div className="md:col-span-12 rounded-[2.5rem] border border-amber-600/20 dark:border-orbitus-gold/20 bg-[#FDF8ED]/40 dark:bg-orbitus-lightBlue/20 p-2 backdrop-blur-3xl shadow-[0_20px_50px_-15px_rgba(212,175,55,0.1)]">
                <div className="h-full rounded-[calc(2.5rem-0.5rem)] bg-white/95 dark:bg-[#0a0a0a] p-8 sm:p-10 border border-amber-600/15 dark:border-orbitus-gold/20 shadow-[inset_0_1px_0_rgba(255,255,255,1)] dark:shadow-none">
                  
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    
                    {/* Left: Mobile App Features */}
                    <div className="lg:col-span-8 space-y-6">
                      <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-[#FDF8ED] dark:bg-white/5 px-3 py-1 text-[11px] font-bold tracking-wider uppercase text-[#946E1E] dark:text-orbitus-gold">
                        <Smartphone className="h-3.5 w-3.5" /> Mobile Companion Suite
                      </div>

                      <h3 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                        Orbitus Mobile for iOS & Android
                      </h3>

                      <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
                        Real-time parent bus notifications with Apple Dynamic Island and Android Live Notifications. Instant zero-fee UPI fee clearances, offline class timetable cache, and digital RFID student identity cards.
                      </p>

                      <div className="flex flex-wrap items-center gap-4 pt-2">
                        <button
                          onClick={() => handleDownload("iOS", "Orbitus-iOS-TestFlight.mobileconfig")}
                          className="flex items-center gap-3 rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 px-5 py-3 text-left transition-all hover:bg-zinc-100 dark:hover:bg-white/10"
                        >
                          <Smartphone className="h-6 w-6 text-zinc-900 dark:text-white" />
                          <div>
                            <span className="block text-[10px] uppercase tracking-wider text-zinc-400">Download for</span>
                            <strong className="text-xs font-bold text-zinc-900 dark:text-white">Apple iOS (App Store)</strong>
                          </div>
                        </button>

                        <button
                          onClick={() => handleDownload("Android", "Orbitus-Release-v2.4.1.apk")}
                          className="flex items-center gap-3 rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 px-5 py-3 text-left transition-all hover:bg-zinc-100 dark:hover:bg-white/10"
                        >
                          <Smartphone className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                          <div>
                            <span className="block text-[10px] uppercase tracking-wider text-zinc-400">Download for</span>
                            <strong className="text-xs font-bold text-zinc-900 dark:text-white">Android (Google Play / APK)</strong>
                          </div>
                        </button>
                      </div>
                    </div>

                    {/* Right: Instant QR Code Pairer */}
                    <div className="lg:col-span-4 flex flex-col items-center justify-center p-6 rounded-3xl border border-zinc-200/80 dark:border-white/10 bg-zinc-50/80 dark:bg-white/[0.02]">
                      <div className="p-3 bg-white rounded-2xl border border-zinc-200 dark:border-white/20 shadow-sm mb-4">
                        <QRCodeSVG 
                          value="https://orbitus.campus/download/mobile" 
                          size={140}
                          bgColor="#ffffff"
                          fgColor="#09090b"
                          level="H"
                        />
                      </div>
                      <span className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                        <QrCode className="h-3.5 w-3.5 text-[#946E1E] dark:text-orbitus-gold" /> Scan with Camera
                      </span>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 text-center mt-1">
                        Instantly opens App Store or direct APK installer on your phone.
                      </p>
                    </div>

                  </div>

                </div>
              </div>

            </div>

          </section>

          {/* Footer Branding */}
          <footer className="mt-32 pt-8 border-t border-zinc-200/60 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-400 gap-4">
            <div className="flex items-center gap-2">
              <OrbitusLogo className="h-5 w-5 rounded-full" />
              <span>Orbitus Digital Campus OS • Crafted with precision</span>
            </div>
            <div className="flex items-center gap-6">
              <Link href="/vault" className="hover:text-zinc-900 dark:hover:text-white transition-colors">Campus Vault</Link>
              <Link href="/download" className="hover:text-zinc-900 dark:hover:text-white transition-colors">All Downloads</Link>
              <a href="#platform" className="hover:text-zinc-900 dark:hover:text-white transition-colors">Platform</a>
              <Link href="/auth/login" className="hover:text-zinc-900 dark:hover:text-white transition-colors">Sign In</Link>
            </div>
          </footer>

        </main>
      </div>
    </div>
  );
}
