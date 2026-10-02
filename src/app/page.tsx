"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { OrbitusLogo } from "@/components/ui/OrbitusLogo";
import { OrbitusAnimatedLogo } from "@/components/ui/OrbitusAnimatedLogo";
import { Sparkles, ArrowUpRight, Zap, Shield, Fingerprint, BookOpen, Users } from "lucide-react";
import Link from "next/link";

export default function LandingPage() {
  const router = useRouter();
  const [isExiting, setIsExiting] = useState(false);

  const handleNavigation = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    setIsExiting(true);
    setTimeout(() => {
      router.push(path);
    }, 600);
  };

  return (
    <div className="min-h-[100dvh] w-full bg-orbitus-dark text-white selection:bg-white selection:text-black overflow-hidden relative font-sans">
      
      {/* Background Ambient Glows */}
      <div className="pointer-events-none absolute -top-[20%] left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full bg-white/[0.03] blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-orbitus-lightBlue/[0.05] blur-[100px]" />

      {/* Grid Pattern Overlay */}
      <div 
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage: `linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)`,
          backgroundSize: '4rem 4rem',
          maskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, black 20%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, black 20%, transparent 100%)'
        }}
      />

      {/* Wrapping content for exit animation */}
      <div className={`relative transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] ${isExiting ? "-translate-x-full opacity-0 blur-xl" : "translate-x-0 opacity-100 blur-0"}`}>
        
        <nav className="relative z-50 flex items-center justify-between px-8 py-6 w-full max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <OrbitusLogo className="h-8 w-8 rounded-full" />
            <span className="text-sm font-bold tracking-[0.2em] uppercase">Orbitus</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-xs font-semibold tracking-widest uppercase text-white/50">
            <a href="#platform" className="hover:text-white transition-colors">Platform</a>
            <a href="/auth/login" onClick={(e) => handleNavigation(e, '/auth/login')} className="hover:text-white transition-colors">Sign In</a>
            <a href="/register" onClick={(e) => handleNavigation(e, '/register')} className="rounded-full border border-white/20 px-4 py-2 text-white hover:bg-white/10 transition-colors">
              Onboard School <ArrowUpRight className="inline h-3 w-3 ml-1" />
            </a>
          </div>
        </nav>

        <main className="relative z-10 mx-auto max-w-7xl px-8 pt-32 pb-40">
          
          {/* Hero Section */}
          <div className="flex flex-col items-center text-center animate-in fade-in slide-in-from-bottom-12 duration-1000 ease-[cubic-bezier(0.32,0.72,0,1)]">
            <h1 className="max-w-4xl text-6xl font-medium tracking-tighter sm:text-7xl md:text-8xl lg:text-[7rem] leading-[0.9]">
              Digital Campus <br />
              <span className="bg-gradient-to-b from-white to-white/30 bg-clip-text text-transparent italic pr-4">
                Perfected.
              </span>
            </h1>

            <p className="mt-10 max-w-2xl text-lg font-medium leading-relaxed text-white/50 md:text-xl">
              Orbitus brings all your school operations into one simple, fast, and connected digital platform. Built for modern education.
            </p>

            <div className="mt-14 flex flex-col sm:flex-row items-center gap-6">
              <a href="/auth/login" onClick={(e) => handleNavigation(e, '/auth/login')} className="group relative flex h-14 items-center gap-4 rounded-full bg-white pl-8 pr-2 transition-all hover:scale-105 active:scale-95 shadow-[0_0_40px_rgba(255,255,255,0.2)]">
                <span className="text-sm font-bold tracking-widest text-black uppercase">Log In</span>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black text-white transition-transform duration-500 group-hover:rotate-45">
                  <ArrowUpRight className="h-4 w-4" />
                </div>
              </a>
              <a href="/register" onClick={(e) => handleNavigation(e, '/register')} className="group relative flex h-14 items-center gap-4 rounded-full border border-white/20 bg-white/5 pl-8 pr-2 backdrop-blur-md transition-all hover:bg-white/10 active:scale-95">
                <span className="text-sm font-bold tracking-widest text-white uppercase">Register School</span>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-transform duration-500 group-hover:rotate-45">
                  <ArrowUpRight className="h-4 w-4" />
                </div>
              </a>
            </div>
          </div>

          {/* Floating Orbital UI Presentation / Features */}
          <div id="platform" className="mt-40 relative flex justify-center animate-in fade-in slide-in-from-bottom-24 duration-1000 delay-300 ease-[cubic-bezier(0.32,0.72,0,1)] fill-mode-both">
            
            {/* Huge decorative central logo */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10">
              <OrbitusAnimatedLogo className="h-[600px] w-[600px] text-white" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10 w-full max-w-6xl">
              
              <div className="flex flex-col gap-6 pt-12">
                <div className="rounded-[2.5rem] border border-white/10 bg-white/[0.02] p-2 backdrop-blur-3xl transition-transform hover:scale-[1.02] duration-500 hover:bg-white/[0.04]">
                  <div className="flex h-full flex-col justify-between rounded-[calc(2.5rem-0.5rem)] bg-white/5 p-8 border border-white/5">
                    <div className="rounded-2xl bg-white/10 p-4 w-max mb-12 shadow-[0_0_30px_rgba(255,255,255,0.05)] border border-white/10">
                      <BookOpen className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-medium tracking-tight mb-2 text-white">For Students & Teachers</h3>
                      <p className="text-sm text-white/50 leading-relaxed">Academic tracking, daily assignments, study materials, and high-speed classroom operations.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-6">
                <div className="rounded-[2.5rem] border border-orbitus-gold/20 bg-orbitus-lightBlue/20 p-2 backdrop-blur-3xl shadow-[0_0_100px_-20px_rgba(197,168,128,0.15)] transition-transform hover:scale-[1.02] duration-500">
                  <div className="flex h-full flex-col justify-between rounded-[calc(2.5rem-0.5rem)] bg-orbitus-blue/50 p-8 border border-orbitus-gold/20">
                    <div className="flex items-center justify-between mb-12">
                      <div className="rounded-2xl bg-orbitus-gold/20 p-4 w-max shadow-[0_0_30px_rgba(197,168,128,0.1)] border border-orbitus-gold/20">
                        <Users className="h-6 w-6 text-orbitus-gold" />
                      </div>
                      <span className="flex h-2 w-2 rounded-full bg-orbitus-gold animate-ping"></span>
                    </div>
                    <div>
                      <h3 className="text-xl font-medium tracking-tight mb-2 text-white">For Parents</h3>
                      <p className="text-sm text-white/60 leading-relaxed">Complete academic updates, live bus tracking, fast fee payments, and direct communication.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-6 pt-24">
                <div className="rounded-[2.5rem] border border-white/10 bg-white/[0.02] p-2 backdrop-blur-3xl transition-transform hover:scale-[1.02] duration-500 hover:bg-white/[0.04]">
                  <div className="flex h-full flex-col justify-between rounded-[calc(2.5rem-0.5rem)] bg-white/5 p-8 border border-white/5">
                    <div className="rounded-2xl bg-white/10 p-4 w-max mb-12 shadow-[0_0_30px_rgba(255,255,255,0.05)] border border-white/10">
                      <Shield className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-medium tracking-tight mb-2 text-white">Top Security</h3>
                      <p className="text-sm text-white/50 leading-relaxed">Strict double-check gate exits for young students, parent OTPs, and fast Tap-and-Go ID cards.</p>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </main>
      </div>
    </div>
  );
}
