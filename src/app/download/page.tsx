"use client";

import { useState } from "react";
import Link from "next/link";
import { OrbitusLogo } from "@/components/ui/OrbitusLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { 
  Download, Monitor, Laptop, Smartphone, CheckCircle2, QrCode, 
  ArrowLeft, ArrowUpRight, Shield, Sparkles, Terminal, Check
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

export default function DownloadPortalPage() {
  const [downloadingPlatform, setDownloadingPlatform] = useState<string | null>(null);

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
    <div className="min-h-screen w-full bg-[#FAFBFD] dark:bg-orbitus-dark text-zinc-950 dark:text-white relative font-sans transition-colors duration-500 overflow-hidden">
      
      {/* Background Ambient Glows */}
      <div className="pointer-events-none absolute -top-[15%] left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full bg-amber-100/35 dark:bg-white/[0.03] blur-[130px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 w-[550px] h-[550px] rounded-full bg-orange-50/40 dark:bg-orbitus-lightBlue/[0.05] blur-[110px]" />

      {/* Grid Pattern */}
      <div 
        className="pointer-events-none absolute inset-0 opacity-[0.035] dark:opacity-[0.05]"
        style={{
          backgroundImage: `linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)`,
          backgroundSize: '4rem 4rem',
        }}
      />

      {/* Navbar */}
      <header className="relative z-20 flex items-center justify-between px-6 sm:px-8 py-6 max-w-7xl mx-auto">
        <Link href="/" className="flex items-center gap-2.5 text-xs font-semibold text-zinc-600 dark:text-white/60 hover:text-zinc-950 dark:hover:text-white transition-colors">
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Orbitus</span>
        </Link>

        <div className="flex items-center gap-3">
          <OrbitusLogo className="h-7 w-7 rounded-full shadow-sm" />
          <span className="text-xs font-bold tracking-[0.2em] uppercase text-zinc-900 dark:text-white">Downloads</span>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link href="/auth/login" className="rounded-full bg-zinc-950 dark:bg-white px-4 py-2 text-xs font-bold text-white dark:text-zinc-950 shadow-sm hover:opacity-90 transition-opacity">
            Sign In
          </Link>
        </div>
      </header>

      {/* Content Container */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 pt-12 pb-32">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-600/20 bg-[#FDF8ED] dark:bg-orbitus-gold/10 px-4 py-1.5 text-xs font-semibold tracking-widest uppercase text-[#946E1E] dark:text-orbitus-gold mb-6 shadow-sm">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Version 2.4.1 Production Build</span>
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl font-medium tracking-tight text-zinc-950 dark:text-white leading-[0.95]">
            Download Orbitus <br />
            <span className="italic font-serif font-light text-[#946E1E] dark:text-orbitus-gold">
              For Every Platform.
            </span>
          </h1>

          <p className="mt-6 text-base text-zinc-500 dark:text-white/50 max-w-xl mx-auto leading-relaxed">
            Engineered with hardware-accelerated offline data storage, sub-second RFID tap events, and live bus telemetry.
          </p>
        </div>

        {/* Master Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 max-w-6xl mx-auto">
          
          {/* macOS Client */}
          <div className="md:col-span-6 rounded-[2.5rem] border border-black/[0.04] dark:border-white/10 bg-black/[0.015] dark:bg-white/[0.02] p-2 backdrop-blur-3xl shadow-[0_16px_40px_-12px_rgba(0,0,0,0.04)] dark:shadow-none">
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

                <h3 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">macOS Universal</h3>
                <p className="text-xs text-zinc-500 dark:text-white/50 mt-2 leading-relaxed">
                  Native Apple Metal pipeline, menu bar telemetry widget, Touch ID cryptographic vault access, and offline grading studio.
                </p>

                <div className="mt-6 space-y-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Compatible with macOS Monterey 12.0 or later
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Universal Binary (M1/M2/M3/M4 & Intel x86_64)
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> SHA-256 Checksum: <code className="font-mono text-[10px]">7f9a88...c112</code>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-zinc-100 dark:border-white/5">
                <button
                  onClick={() => handleDownload("macOS", "Orbitus-v2.4.1-Universal.dmg")}
                  disabled={downloadingPlatform === "macOS"}
                  className="w-full flex items-center justify-between rounded-full bg-zinc-950 dark:bg-white pl-6 pr-2 py-2 text-xs font-bold tracking-wider uppercase text-white dark:text-black shadow-sm hover:scale-[1.01] active:scale-[0.98] transition-all"
                >
                  <span>{downloadingPlatform === "macOS" ? "Downloading..." : "Download .DMG (64 MB)"}</span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white dark:bg-black text-zinc-950 dark:text-white">
                    <Download className="h-4 w-4" />
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Windows Client */}
          <div className="md:col-span-6 rounded-[2.5rem] border border-black/[0.04] dark:border-white/10 bg-black/[0.015] dark:bg-white/[0.02] p-2 backdrop-blur-3xl shadow-[0_16px_40px_-12px_rgba(0,0,0,0.04)] dark:shadow-none">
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

                <h3 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">Windows Client</h3>
                <p className="text-xs text-zinc-500 dark:text-white/50 mt-2 leading-relaxed">
                  Optimized for administrative workstations. Direct hardware RFID turnstile listeners, batch marksheets processing, and background telemetry daemons.
                </p>

                <div className="mt-6 space-y-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Compatible with Windows 10 (21H2+) and Windows 11
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Architecture: x64 & ARM64 Native
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> SHA-256 Checksum: <code className="font-mono text-[10px]">d488ab...e910</code>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-zinc-100 dark:border-white/5">
                <button
                  onClick={() => handleDownload("Windows", "Orbitus-Setup-x64-v2.4.1.exe")}
                  disabled={downloadingPlatform === "Windows"}
                  className="w-full flex items-center justify-between rounded-full bg-zinc-950 dark:bg-white pl-6 pr-2 py-2 text-xs font-bold tracking-wider uppercase text-white dark:text-black shadow-sm hover:scale-[1.01] active:scale-[0.98] transition-all"
                >
                  <span>{downloadingPlatform === "Windows" ? "Downloading..." : "Download .EXE (72 MB)"}</span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white dark:bg-black text-zinc-950 dark:text-white">
                    <Download className="h-4 w-4" />
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Suite & QR */}
          <div className="md:col-span-12 rounded-[2.5rem] border border-amber-600/20 dark:border-orbitus-gold/20 bg-[#FDF8ED]/40 dark:bg-orbitus-lightBlue/20 p-2 backdrop-blur-3xl shadow-[0_20px_50px_-15px_rgba(212,175,55,0.1)]">
            <div className="h-full rounded-[calc(2.5rem-0.5rem)] bg-white/95 dark:bg-[#0a0a0a] p-8 sm:p-10 border border-amber-600/15 dark:border-orbitus-gold/20 shadow-[inset_0_1px_0_rgba(255,255,255,1)] dark:shadow-none">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                
                <div className="lg:col-span-8 space-y-6">
                  <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-[#FDF8ED] dark:bg-white/5 px-3 py-1 text-[11px] font-bold tracking-wider uppercase text-[#946E1E] dark:text-orbitus-gold">
                    <Smartphone className="h-3.5 w-3.5" /> Mobile Companion Suite
                  </div>

                  <h3 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                    iOS & Android Companion Apps
                  </h3>

                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
                    Live parent bus arrival notifications with Dynamic Island support, zero-fee instant UPI fees settlements, and offline timetable caching.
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
                    <QrCode className="h-3.5 w-3.5 text-[#946E1E] dark:text-orbitus-gold" /> Scan with Phone
                  </span>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 text-center mt-1">
                    Direct installer link for your mobile device.
                  </p>
                </div>

              </div>
            </div>
          </div>

        </div>

      </main>
    </div>
  );
}
