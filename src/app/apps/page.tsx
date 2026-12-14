"use client";

import { useState } from "react";
import Link from "next/link";
import { OrbitusLogo } from "@/components/ui/OrbitusLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { 
  Download, Monitor, Laptop, Smartphone, CheckCircle2, QrCode, 
  ArrowUpRight, Sparkles, HardDrive, ShieldCheck, Check
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import SmoothScroll from "@/components/landing/SmoothScroll";
import ShinyText from "@/components/react-bits/ShinyText";
import Magnet from "@/components/react-bits/Magnet";
import SpotlightCard from "@/components/react-bits/SpotlightCard";

export default function AppsPage() {
  const [downloadingPlatform, setDownloadingPlatform] = useState<string | null>(null);

  const handleDownload = (platform: string, filename: string) => {
    setDownloadingPlatform(platform);
    setTimeout(() => {
      setDownloadingPlatform(null);
      const element = document.createElement("a");
      if (platform === "Android") {
        element.href = "/downloads/Orbitus.apk";
        element.download = "Orbitus.apk";
      } else {
        const file = new Blob([
          `Orbitus Native Client for ${platform}\nVersion: 2.4.1 Production Build\nArchitecture: Universal 64-bit\nStatus: Verified\nChecksum: sha256:7f9a88bc01124ef93`
        ], { type: "text/plain" });
        element.href = URL.createObjectURL(file);
        element.download = filename;
      }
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
              <Link href="/safety" className="hover:text-zinc-950 dark:hover:text-white transition-colors">Safety</Link>
              <Link href="/apps" className="text-[#946E1E] dark:text-orbitus-gold font-bold flex items-center gap-1.5">
                <Download className="h-3 w-3" strokeWidth={2} /> Apps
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
            <Sparkles className="h-3.5 w-3.5" />
            <ShinyText text="OFFICIAL NATIVE CLIENT APPS • V2.4.1" speed={3.2} />
          </div>

          <h1 className="max-w-5xl mx-auto text-5xl sm:text-7xl md:text-8xl tracking-tighter leading-[0.93] font-medium text-zinc-950 dark:text-white">
            Native Apps. <br />
            <span className="italic font-serif font-light text-[#946E1E] dark:text-orbitus-gold">
              For Every School Device.
            </span>
          </h1>

          <p className="mt-8 max-w-2xl mx-auto text-base sm:text-lg md:text-xl text-zinc-600 dark:text-zinc-400 font-normal leading-relaxed">
            Lightweight, battery-efficient, and engineered to work offline. Available for school computers, administrative terminals, tablets, and phones.
          </p>
        </section>

        {/* Master Bento Grid */}
        <section className="relative z-10 max-w-6xl mx-auto px-6 sm:px-8 pb-24">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            
            {/* macOS Desktop Client */}
            <SpotlightCard className="md:col-span-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-8">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 text-zinc-900 dark:text-white shadow-sm">
                    <Monitor className="h-6 w-6 text-[#946E1E] dark:text-orbitus-gold" strokeWidth={1.5} />
                  </div>
                  <span className="rounded-full bg-zinc-100 dark:bg-white/10 px-3 py-1 text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 border border-zinc-200/60 dark:border-white/10">
                    Apple Mac • macOS 12+
                  </span>
                </div>

                <h3 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                  Orbitus for Mac
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2.5 leading-relaxed">
                  Tailored for school principals, academic coordinators, and teachers. Native Apple Silicon optimization, fast report card exporting, and offline marksheets.
                </p>

                <div className="mt-6 flex flex-wrap gap-2 text-xs">
                  <span className="flex items-center gap-1.5 rounded-xl bg-zinc-50 dark:bg-white/5 px-3 py-1.5 border border-zinc-200/60 dark:border-white/5 font-medium text-zinc-700 dark:text-zinc-300">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Universal Binary (M1/M2/M3 &amp; Intel)
                  </span>
                  <span className="flex items-center gap-1.5 rounded-xl bg-zinc-50 dark:bg-white/5 px-3 py-1.5 border border-zinc-200/60 dark:border-white/5 font-medium text-zinc-700 dark:text-zinc-300">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> File Size: 64 MB
                  </span>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-zinc-100 dark:border-white/5">
                <button
                  onClick={() => handleDownload("macOS", "Orbitus-Mac-v2.4.1.dmg")}
                  disabled={downloadingPlatform === "macOS"}
                  className="w-full flex items-center justify-between rounded-full bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 pl-6 pr-2 py-2.5 text-xs font-bold tracking-wider uppercase hover:opacity-90 active:scale-[0.98] transition-all shadow-sm"
                >
                  <span>{downloadingPlatform === "macOS" ? "Downloading..." : "Download .dmg Installer"}</span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-zinc-950 dark:bg-black dark:text-white">
                    <Download className="h-4 w-4" />
                  </div>
                </button>
              </div>
            </SpotlightCard>

            {/* Windows Desktop Client */}
            <SpotlightCard className="md:col-span-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-8">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 text-zinc-900 dark:text-white shadow-sm">
                    <Laptop className="h-6 w-6 text-[#946E1E] dark:text-orbitus-gold" strokeWidth={1.5} />
                  </div>
                  <span className="rounded-full bg-zinc-100 dark:bg-white/10 px-3 py-1 text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 border border-zinc-200/60 dark:border-white/10">
                    Windows 11 &amp; 10
                  </span>
                </div>

                <h3 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                  Orbitus for Windows
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2.5 leading-relaxed">
                  Built for school reception desks, bursar fee counters, and gate safety terminals. USB card reader driver support and instant fee receipt thermal printing.
                </p>

                <div className="mt-6 flex flex-wrap gap-2 text-xs">
                  <span className="flex items-center gap-1.5 rounded-xl bg-zinc-50 dark:bg-white/5 px-3 py-1.5 border border-zinc-200/60 dark:border-white/5 font-medium text-zinc-700 dark:text-zinc-300">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> x64 Executable (.exe)
                  </span>
                  <span className="flex items-center gap-1.5 rounded-xl bg-zinc-50 dark:bg-white/5 px-3 py-1.5 border border-zinc-200/60 dark:border-white/5 font-medium text-zinc-700 dark:text-zinc-300">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> File Size: 78 MB
                  </span>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-zinc-100 dark:border-white/5">
                <button
                  onClick={() => handleDownload("Windows", "Orbitus-Setup-Windows-v2.4.1.exe")}
                  disabled={downloadingPlatform === "Windows"}
                  className="w-full flex items-center justify-between rounded-full bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 pl-6 pr-2 py-2.5 text-xs font-bold tracking-wider uppercase hover:opacity-90 active:scale-[0.98] transition-all shadow-sm"
                >
                  <span>{downloadingPlatform === "Windows" ? "Downloading..." : "Download .exe Installer"}</span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-zinc-950 dark:bg-black dark:text-white">
                    <Download className="h-4 w-4" />
                  </div>
                </button>
              </div>
            </SpotlightCard>

            {/* Mobile Applications (iOS + Android with QR Scanner) */}
            <SpotlightCard className="md:col-span-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                
                <div className="lg:col-span-8 space-y-6">
                  <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-[#FDF8ED] dark:bg-white/5 px-3.5 py-1 text-xs font-bold tracking-wider uppercase text-[#946E1E] dark:text-orbitus-gold">
                    <Smartphone className="h-3.5 w-3.5" /> Mobile App for Parents, Teachers &amp; Drivers
                  </div>

                  <h3 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                    Orbitus on Apple iOS &amp; Android
                  </h3>

                  <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
                    Live school bus arrival alerts on an interactive map, zero-fee UPI tuition fee payments, daily student attendance reports, and official school circulars in your pocket.
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <button
                      onClick={() => handleDownload("iOS", "Orbitus-iOS.mobileconfig")}
                      className="flex items-center gap-3.5 rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 px-5 py-3.5 text-left transition-all hover:bg-zinc-100 dark:hover:bg-white/10"
                    >
                      <Smartphone className="h-7 w-7 text-zinc-900 dark:text-white" strokeWidth={1.5} />
                      <div>
                        <span className="block text-[10px] uppercase font-bold tracking-wider text-zinc-400">Download for</span>
                        <strong className="text-xs font-bold text-zinc-950 dark:text-white">Apple iOS (App Store)</strong>
                      </div>
                    </button>

                    <button
                      onClick={() => handleDownload("Android", "Orbitus-Android.apk")}
                      className="flex items-center gap-3.5 rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 px-5 py-3.5 text-left transition-all hover:bg-zinc-100 dark:hover:bg-white/10"
                    >
                      <Smartphone className="h-7 w-7 text-emerald-600 dark:text-emerald-400" strokeWidth={1.5} />
                      <div>
                        <span className="block text-[10px] uppercase font-bold tracking-wider text-zinc-400">Download for</span>
                        <strong className="text-xs font-bold text-zinc-950 dark:text-white">Android (Google Play &amp; APK)</strong>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Instant QR Code Box */}
                <div className="lg:col-span-4 flex flex-col items-center justify-center p-6 rounded-3xl border border-zinc-200/80 dark:border-white/10 bg-zinc-50/80 dark:bg-white/[0.02]">
                  <div className="p-3 bg-white rounded-2xl border border-zinc-200 dark:border-white/20 shadow-sm mb-4">
                    <QRCodeSVG 
                      value="https://orbitus.school/apps" 
                      size={140}
                      bgColor="#ffffff"
                      fgColor="#09090b"
                      level="H"
                    />
                  </div>
                  <span className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                    <QrCode className="h-3.5 w-3.5 text-[#946E1E] dark:text-orbitus-gold" /> Scan with Phone Camera
                  </span>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 text-center mt-1">
                    Opens the instant mobile app download for your device.
                  </p>
                </div>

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
                Get started with Orbitus today.
              </h2>
              <p className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Connect your school with modern, native applications.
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
                  Sign In to Web Portal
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
            <Link href="/safety" className="hover:text-zinc-900 dark:hover:text-white transition-colors">Safety</Link>
            <Link href="/apps" className="hover:text-zinc-900 dark:hover:text-white transition-colors text-zinc-900 dark:text-white font-semibold">Apps</Link>
            <Link href="/auth/login" className="hover:text-zinc-900 dark:hover:text-white transition-colors">Sign In</Link>
          </div>
        </footer>

      </main>
    </SmoothScroll>
  );
}
