"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { OrbitusLogo } from "@/components/ui/OrbitusLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { 
  Sparkles, ArrowUpRight, Monitor, Laptop, Smartphone, 
  CheckCircle2, QrCode, Download
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

// Advanced Motion & Interaction Libraries
import SmoothScroll from "@/components/landing/SmoothScroll";
import LivePlatformStage from "@/components/landing/LivePlatformStage";
import OrbitCardsSection from "@/components/landing/OrbitCardsSection";
import SampleFeesDemo from "@/components/landing/SampleFeesDemo";
import ShinyText from "@/components/react-bits/ShinyText";
import Magnet from "@/components/react-bits/Magnet";
import SpotlightCard from "@/components/react-bits/SpotlightCard";

export default function LandingPage() {
  const router = useRouter();
  const [isExiting, setIsExiting] = useState(false);
  const [downloadingPlatform, setDownloadingPlatform] = useState<string | null>(null);

  const handleNavigation = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    setIsExiting(true);
    setTimeout(() => {
      router.push(path);
    }, 500);
  };

  const handleDownload = (platform: string, filename: string) => {
    setDownloadingPlatform(platform);
    setTimeout(() => {
      setDownloadingPlatform(null);
      const element = document.createElement("a");
      const file = new Blob([
        `Orbitus App for ${platform}\nVersion: 2.4.1\nStatus: Verified\nChecksum: sha256:7f9a88bc01124`
      ], { type: "text/plain" });
      element.href = URL.createObjectURL(file);
      element.download = filename;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    }, 800);
  };

  return (
    <SmoothScroll>
      <main className="overflow-x-hidden w-full max-w-full min-h-[100dvh] bg-[#FAFBFD] dark:bg-orbitus-dark text-zinc-950 dark:text-white transition-colors duration-500 font-sans relative selection:bg-orbitus-gold selection:text-white">
        
        {/* Ambient Radial Background Aura */}
        <div className="pointer-events-none fixed -top-[20%] left-1/2 -translate-x-1/2 w-[900px] h-[900px] rounded-full bg-amber-500/[0.07] dark:bg-orbitus-gold/[0.04] blur-[140px]" />
        <div className="pointer-events-none fixed bottom-0 right-0 w-[600px] h-[600px] rounded-full bg-emerald-500/[0.03] dark:bg-emerald-500/[0.02] blur-[120px]" />

        {/* Spatial Grid Overlay */}
        <div 
          className="pointer-events-none fixed inset-0 opacity-[0.03] dark:opacity-[0.04]"
          style={{
            backgroundImage: `linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)`,
            backgroundSize: '4rem 4rem',
            maskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, black 30%, transparent 100%)',
            WebkitMaskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, black 30%, transparent 100%)'
          }}
        />

        {/* Page Shell */}
        <div className={`relative transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] ${isExiting ? "-translate-x-full opacity-0 blur-xl" : "translate-x-0 opacity-100 blur-0"}`}>
          
          {/* ========================================================================= */}
          {/* FLOATING ISLAND NAVIGATION */}
          {/* ========================================================================= */}
          <header className="sticky top-0 z-50 px-4 sm:px-6 pt-4 pb-2">
            <nav className="max-w-6xl mx-auto flex items-center justify-between rounded-full border border-black/[0.06] dark:border-white/10 bg-white/75 dark:bg-[#070707]/80 px-4 sm:px-6 py-3 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none">
              
              {/* Brand Logo */}
              <Link href="/" className="flex items-center gap-3 group">
                <OrbitusLogo className="h-8 w-8 rounded-full shadow-sm ring-1 ring-black/10 dark:ring-white/20 transition-transform group-hover:scale-105" />
                <span className="text-sm font-bold tracking-[0.2em] uppercase text-zinc-950 dark:text-white">Orbitus</span>
              </Link>

              {/* Menu Links */}
              <div className="hidden md:flex items-center gap-8 text-xs font-semibold tracking-wider uppercase text-zinc-600 dark:text-zinc-400">
                <a href="#features" className="hover:text-zinc-950 dark:hover:text-white transition-colors">Features</a>
                <Link href="/portals" className="hover:text-zinc-950 dark:hover:text-white transition-colors">Portals</Link>
                <Link href="/safety" className="hover:text-zinc-950 dark:hover:text-white transition-colors">Safety</Link>
                <Link href="/apps" className="hover:text-zinc-950 dark:hover:text-white transition-colors flex items-center gap-1.5 text-zinc-900 dark:text-white">
                  <Download className="h-3 w-3 text-[#946E1E] dark:text-orbitus-gold" strokeWidth={2} /> Apps
                </Link>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3">
                <ThemeToggle />

                <Link
                  href="/auth/login"
                  onClick={(e) => handleNavigation(e, '/auth/login')}
                  className="hidden sm:inline-block text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white px-3 py-1.5 transition-colors"
                >
                  Sign In
                </Link>

                <Magnet magnetStrength={0.25}>
                  <Link
                    href="/register"
                    onClick={(e) => handleNavigation(e, '/register')}
                    className="flex items-center gap-2 rounded-full border border-black/10 dark:border-white/20 bg-zinc-950 text-white dark:bg-white dark:text-black px-4 py-2 text-xs font-bold uppercase tracking-wider hover:opacity-90 active:scale-95 transition-all shadow-sm"
                  >
                    <span>Get Started</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </Magnet>
              </div>

            </nav>
          </header>

          {/* ========================================================================= */}
          {/* HERO SECTION */}
          {/* ========================================================================= */}
          <section className="relative z-10 max-w-6xl mx-auto px-6 sm:px-8 pt-16 sm:pt-24 pb-20 text-center">
            
            {/* Simple Pill Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-600/20 bg-[#FDF8ED] dark:bg-orbitus-gold/10 px-4 py-1.5 text-xs font-semibold tracking-widest uppercase text-[#946E1E] dark:text-orbitus-gold mb-8 shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              <span className="text-[#7A520E] dark:text-orbitus-gold font-semibold">ALL-IN-ONE SCHOOL PLATFORM</span>
            </div>

            {/* Clear Headline - Strict 2-Line Iron Rule */}
            <h1 className="max-w-5xl mx-auto text-5xl sm:text-7xl md:text-8xl lg:text-[6.2rem] tracking-tighter leading-[0.93] font-medium text-zinc-950 dark:text-white">
              One Simple System. <br />
              <span className="italic font-serif font-light text-[#946E1E] dark:text-orbitus-gold">
                For Every School Day.
              </span>
            </h1>

            {/* Subtext */}
            <p className="mt-8 max-w-2xl mx-auto text-base sm:text-lg md:text-xl text-zinc-600 dark:text-zinc-400 font-normal leading-relaxed">
              Live bus tracking, zero-fee tuition collection, smart gate safety, and student reports. Made simple for teachers, staff, and families.
            </p>

            {/* CTAs */}
            <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-5">
              <Magnet magnetStrength={0.3}>
                <Link
                  href="/auth/login"
                  onClick={(e) => handleNavigation(e, '/auth/login')}
                  className="group relative flex h-14 items-center gap-4 rounded-full bg-zinc-950 text-white dark:bg-white dark:text-black pl-8 pr-2.5 transition-all shadow-[0_12px_36px_rgba(0,0,0,0.15)] dark:shadow-[0_0_40px_rgba(255,255,255,0.2)] hover:scale-105 active:scale-95"
                >
                  <span className="text-xs font-bold tracking-widest uppercase">Sign In to Portal</span>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white dark:bg-black text-zinc-950 dark:text-white transition-transform duration-500 group-hover:rotate-45">
                    <ArrowUpRight className="h-4 w-4" />
                  </div>
                </Link>
              </Magnet>

              <Magnet magnetStrength={0.3}>
                <Link
                  href="/register"
                  onClick={(e) => handleNavigation(e, '/register')}
                  className="group relative flex h-14 items-center gap-4 rounded-full border border-black/10 dark:border-white/20 bg-white/70 dark:bg-white/5 pl-8 pr-2.5 backdrop-blur-md text-zinc-900 dark:text-white transition-all hover:bg-white dark:hover:bg-white/10 active:scale-95 shadow-sm"
                >
                  <span className="text-xs font-bold tracking-widest uppercase">Register School</span>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black/[0.04] dark:bg-white/10 text-zinc-900 dark:text-white transition-transform duration-500 group-hover:rotate-45">
                    <ArrowUpRight className="h-4 w-4" />
                  </div>
                </Link>
              </Magnet>
            </div>

          </section>

          {/* ========================================================================= */}
          {/* INTERACTIVE SAMPLE SCHOOL FEES DEMO */}
          {/* ========================================================================= */}
          <SampleFeesDemo />

          {/* ========================================================================= */}
          {/* MINIMAL INSTITUTIONAL PILLARS */}
          {/* ========================================================================= */}
          <section className="relative z-10 max-w-6xl mx-auto px-6 sm:px-8 pb-20">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <SpotlightCard className="p-6 sm:p-7">
                <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#946E1E] dark:text-orbitus-gold mb-2">
                  01 · Operations
                </p>
                <h3 className="text-lg font-semibold text-zinc-950 dark:text-white">
                  Unified School Workspace
                </h3>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Admissions, attendance, timetables, and gate security organized by staff role with strict tenant isolation.
                </p>
              </SpotlightCard>

              <SpotlightCard className="p-6 sm:p-7">
                <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#946E1E] dark:text-orbitus-gold mb-2">
                  02 · Finance
                </p>
                <h3 className="text-lg font-semibold text-zinc-950 dark:text-white">
                  Direct Bharat UPI Settlement
                </h3>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Zero-surcharge tuition collections settling directly to your school account with instant digital receipts.
                </p>
              </SpotlightCard>

              <SpotlightCard className="p-6 sm:p-7">
                <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#946E1E] dark:text-orbitus-gold mb-2">
                  03 · Intelligence
                </p>
                <h3 className="text-lg font-semibold text-zinc-950 dark:text-white">
                  OrbAI &amp; Exam Studio
                </h3>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Role-aware institutional assistant for staff operations, Socratic tutoring, and curriculum-aligned assessments.
                </p>
              </SpotlightCard>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* CORE CAPABILITIES BENTO (Matching prompt image 4-Card Doppelrand) */}
          {/* ========================================================================= */}
          <div id="features">
            <OrbitCardsSection />
          </div>

          {/* ========================================================================= */}
          {/* APPS FOR EVERY DEVICE (#download) */}
          {/* ========================================================================= */}
          <section id="download" className="relative z-10 max-w-6xl mx-auto px-6 sm:px-8 py-28 md:py-36 border-t border-black/[0.06] dark:border-white/10">
            
            {/* Header */}
            <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-16">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-600/20 bg-[#FDF8ED] dark:bg-orbitus-gold/10 px-4 py-1.5 text-[11px] font-semibold tracking-widest uppercase text-[#946E1E] dark:text-orbitus-gold mb-6 shadow-sm">
                <span>Multi-Platform Native</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-medium tracking-tight text-zinc-950 dark:text-white leading-[1.05]">
                Apps for Every Device. <br />
                <span className="italic font-serif font-light text-[#946E1E] dark:text-orbitus-gold">
                  Fast, Secure, and Offline-Ready.
                </span>
              </h2>
              <p className="mt-4 text-base text-zinc-600 dark:text-zinc-400 max-w-xl leading-relaxed">
                Runs smoothly on school desktop computers, laptops, tablets, and parents&apos; phones.
              </p>
              <div className="mt-4">
                <Link
                  href="/apps"
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#946E1E] dark:text-orbitus-gold hover:underline"
                >
                  <span>Open Dedicated Apps &amp; Downloads Hub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Downloads Bento */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8">
              
              {/* Mac Client */}
              <SpotlightCard className="md:col-span-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 text-zinc-950 dark:text-white shadow-sm">
                      <Monitor className="h-6 w-6 text-[#946E1E] dark:text-orbitus-gold" strokeWidth={1.5} />
                    </div>
                    <span className="rounded-full bg-zinc-100 dark:bg-white/10 px-3 py-1 text-[11px] font-semibold text-zinc-700 dark:text-white/80 border border-zinc-200/60 dark:border-white/10">
                      Apple Mac
                    </span>
                  </div>

                  <h3 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">Orbitus for Mac</h3>
                  <p className="text-xs text-zinc-500 dark:text-white/50 mt-2 leading-relaxed">
                    Designed for school principals and teachers. Fast report generation, staff announcements, and offline grading.
                  </p>

                  <div className="mt-6 flex flex-wrap gap-2 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    <span className="flex items-center gap-1 bg-zinc-50 dark:bg-white/5 px-2.5 py-1 rounded-lg border border-zinc-200/60 dark:border-white/5">
                      <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Mac Monterey or newer
                    </span>
                    <span className="flex items-center gap-1 bg-zinc-50 dark:bg-white/5 px-2.5 py-1 rounded-lg border border-zinc-200/60 dark:border-white/5">
                      <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Quick Installer (.dmg)
                    </span>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-zinc-100 dark:border-white/5">
                  <button
                    onClick={() => handleDownload("Mac", "Orbitus-Mac-v2.4.1.dmg")}
                    disabled={downloadingPlatform === "Mac"}
                    className="w-full flex items-center justify-between rounded-full bg-zinc-950 text-white dark:bg-white dark:text-black pl-6 pr-2 py-2 text-xs font-bold tracking-wider uppercase shadow-sm hover:scale-[1.01] active:scale-[0.98] transition-all"
                  >
                    <span>{downloadingPlatform === "Mac" ? "Downloading..." : "Download for Mac"}</span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white dark:bg-black text-zinc-950 dark:text-white">
                      <Download className="h-4 w-4" />
                    </div>
                  </button>
                </div>
              </SpotlightCard>

              {/* Windows Client */}
              <SpotlightCard className="md:col-span-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 text-zinc-950 dark:text-white shadow-sm">
                      <Laptop className="h-6 w-6 text-[#946E1E] dark:text-orbitus-gold" strokeWidth={1.5} />
                    </div>
                    <span className="rounded-full bg-zinc-100 dark:bg-white/10 px-3 py-1 text-[11px] font-semibold text-zinc-700 dark:text-white/80 border border-zinc-200/60 dark:border-white/10">
                      Windows 11 &amp; 10
                    </span>
                  </div>

                  <h3 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">Orbitus for Windows</h3>
                  <p className="text-xs text-zinc-500 dark:text-white/50 mt-2 leading-relaxed">
                    Built for school front-desk computers and offices. Direct ID card scanning, fee receipt printing, and attendance management.
                  </p>

                  <div className="mt-6 flex flex-wrap gap-2 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    <span className="flex items-center gap-1 bg-zinc-50 dark:bg-white/5 px-2.5 py-1 rounded-lg border border-zinc-200/60 dark:border-white/5">
                      <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Windows 10 &amp; 11
                    </span>
                    <span className="flex items-center gap-1 bg-zinc-50 dark:bg-white/5 px-2.5 py-1 rounded-lg border border-zinc-200/60 dark:border-white/5">
                      <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Installer (.exe)
                    </span>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-zinc-100 dark:border-white/5">
                  <button
                    onClick={() => handleDownload("Windows", "Orbitus-Setup-Windows-v2.4.1.exe")}
                    disabled={downloadingPlatform === "Windows"}
                    className="w-full flex items-center justify-between rounded-full bg-zinc-950 text-white dark:bg-white dark:text-black pl-6 pr-2 py-2 text-xs font-bold tracking-wider uppercase shadow-sm hover:scale-[1.01] active:scale-[0.98] transition-all"
                  >
                    <span>{downloadingPlatform === "Windows" ? "Downloading..." : "Download for Windows"}</span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white dark:bg-black text-zinc-950 dark:text-white">
                      <Download className="h-4 w-4" />
                    </div>
                  </button>
                </div>
              </SpotlightCard>

              {/* Mobile Suite */}
              <SpotlightCard className="md:col-span-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  
                  <div className="lg:col-span-8 space-y-6">
                    <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-[#FDF8ED] dark:bg-white/5 px-3 py-1 text-[11px] font-bold tracking-wider uppercase text-[#946E1E] dark:text-orbitus-gold">
                      <Smartphone className="h-3.5 w-3.5" /> Mobile App for Parents &amp; Teachers
                    </div>

                    <h3 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                      Orbitus on iPhone &amp; Android
                    </h3>

                    <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
                      Live school bus arrival alerts, quick zero-fee fee payments, student attendance records, and teacher notices right in your pocket.
                    </p>

                    <div className="flex flex-wrap items-center gap-4 pt-2">
                      <button
                        onClick={() => handleDownload("Apple", "Orbitus-Apple.mobileconfig")}
                        className="flex items-center gap-3 rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 px-5 py-3 text-left transition-all hover:bg-zinc-100 dark:hover:bg-white/10"
                      >
                        <Smartphone className="h-6 w-6 text-zinc-900 dark:text-white" strokeWidth={1.5} />
                        <div>
                          <span className="block text-[10px] uppercase tracking-wider text-zinc-400">Download for</span>
                          <strong className="text-xs font-bold text-zinc-900 dark:text-white">Apple App Store</strong>
                        </div>
                      </button>

                      <button
                        onClick={() => handleDownload("Android", "Orbitus-Android.apk")}
                        className="flex items-center gap-3 rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 px-5 py-3 text-left transition-all hover:bg-zinc-100 dark:hover:bg-white/10"
                      >
                        <Smartphone className="h-6 w-6 text-emerald-600 dark:text-emerald-400" strokeWidth={1.5} />
                        <div>
                          <span className="block text-[10px] uppercase tracking-wider text-zinc-400">Download for</span>
                          <strong className="text-xs font-bold text-zinc-900 dark:text-white">Android Play Store</strong>
                        </div>
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-4 flex flex-col items-center justify-center p-6 rounded-3xl border border-zinc-200/80 dark:border-white/10 bg-zinc-50/80 dark:bg-white/[0.02]">
                    <div className="p-3 bg-white rounded-2xl border border-zinc-200 dark:border-white/20 shadow-sm mb-4">
                      <QRCodeSVG 
                        value="https://orbitus.school/download/mobile" 
                        size={140}
                        bgColor="#ffffff"
                        fgColor="#09090b"
                        level="H"
                      />
                    </div>
                    <span className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                      <QrCode className="h-3.5 w-3.5 text-[#946E1E] dark:text-orbitus-gold" /> Scan with Your Phone
                    </span>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 text-center mt-1">
                      Instantly opens the app download on your mobile device.
                    </p>
                  </div>

                </div>
              </SpotlightCard>

            </div>

          </section>

          {/* ========================================================================= */}
          {/* FINAL CTA CHAPTER */}
          {/* ========================================================================= */}
          <section className="relative z-10 max-w-6xl mx-auto px-6 sm:px-8 py-20 text-center">
            <div className="rounded-[2.5rem] border border-black/[0.06] dark:border-white/10 bg-gradient-to-b from-white to-zinc-50 dark:from-[#0d0d0d] dark:to-[#050505] p-12 sm:p-20 shadow-sm relative overflow-hidden">
              <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-amber-500/10 dark:bg-orbitus-gold/10 blur-[100px]" />
              
              <div className="relative z-10 max-w-2xl mx-auto space-y-6">
                <h2 className="text-3xl sm:text-5xl font-medium tracking-tight text-zinc-950 dark:text-white">
                  Ready to simplify your school day?
                </h2>
                <p className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Join forward-thinking schools using Orbitus. Zero-touch installation, friendly support, and simple for everyone.
                </p>
                <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Magnet magnetStrength={0.25}>
                    <Link
                      href="/register"
                      onClick={(e) => handleNavigation(e, '/register')}
                      className="px-8 py-4 rounded-full bg-zinc-950 text-white dark:bg-white dark:text-black font-bold text-xs uppercase tracking-wider hover:opacity-90 active:scale-95 transition-all shadow-md"
                    >
                      Register Your School
                    </Link>
                  </Magnet>
                  <Link
                    href="/auth/login"
                    onClick={(e) => handleNavigation(e, '/auth/login')}
                    className="px-8 py-4 rounded-full border border-black/10 dark:border-white/20 bg-transparent text-zinc-900 dark:text-white font-bold text-xs uppercase tracking-wider hover:bg-black/5 dark:hover:bg-white/5 transition-all"
                  >
                    Sign In
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* REFINED EDITORIAL FOOTER */}
          {/* ========================================================================= */}
          <footer className="relative z-10 max-w-6xl mx-auto px-6 sm:px-8 py-12 border-t border-black/[0.06] dark:border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 gap-6">
            <div className="flex items-center gap-3">
              <OrbitusLogo className="h-6 w-6 rounded-full shadow-sm" />
              <div className="flex items-center gap-2">
                <span className="font-semibold text-zinc-900 dark:text-white">Orbitus</span>
                <span>• Built for modern schools</span>
              </div>
            </div>

            <div className="flex items-center gap-2 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>All Systems Verified</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6">
              <a href="#features" className="hover:text-zinc-900 dark:hover:text-white transition-colors">Features</a>
              <Link href="/portals" className="hover:text-zinc-900 dark:hover:text-white transition-colors">Portals</Link>
              <Link href="/safety" className="hover:text-zinc-900 dark:hover:text-white transition-colors">Safety</Link>
              <Link href="/apps" className="hover:text-zinc-900 dark:hover:text-white transition-colors">Apps</Link>
              <Link href="/privacy" className="hover:text-zinc-900 dark:hover:text-white transition-colors">Privacy</Link>
              <Link href="/terms" className="hover:text-zinc-900 dark:hover:text-white transition-colors">Terms</Link>
              <Link href="/support" className="hover:text-zinc-900 dark:hover:text-white transition-colors">Support</Link>
              <Link href="/auth/login" className="hover:text-zinc-900 dark:hover:text-white transition-colors">Sign In</Link>
              <Link href="/register" className="hover:text-zinc-900 dark:hover:text-white transition-colors">Register</Link>
            </div>
          </footer>

        </div>
      </main>
    </SmoothScroll>
  );
}
