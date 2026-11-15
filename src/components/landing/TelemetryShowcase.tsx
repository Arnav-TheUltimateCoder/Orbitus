"use client";

import React, { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Shield, Radio, Cpu, CheckCircle2, ArrowUpRight } from "lucide-react";
import ShinyText from "@/components/react-bits/ShinyText";

export function TelemetryShowcase() {
  const containerRef = useRef<HTMLDivElement>(null);
  const leftPinRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger);

      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        ScrollTrigger.create({
          trigger: containerRef.current,
          start: "top 120px",
          end: "bottom bottom",
          pin: leftPinRef.current,
          pinSpacing: false,
        });

        const cards = gsap.utils.toArray<HTMLElement>(".feature-detail-card");
        cards.forEach((card) => {
          gsap.fromTo(
            card,
            { opacity: 0.35, y: 30, scale: 0.96 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.6,
              ease: "power2.out",
              scrollTrigger: {
                trigger: card,
                start: "top 75%",
                end: "top 40%",
                scrub: 0.5,
              },
            }
          );
        });
      });

      return () => mm.revert();
    },
    { scope: containerRef }
  );

  return (
    <section
      id="reliability"
      ref={containerRef}
      className="relative max-w-6xl mx-auto px-6 sm:px-8 py-28 md:py-36 border-t border-black/[0.06] dark:border-white/10"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-start relative">
        {/* Left Column: Pinned Narrative */}
        <div ref={leftPinRef} className="md:col-span-5 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-600/20 bg-[#FDF8ED] dark:bg-orbitus-gold/10 px-3.5 py-1 text-xs font-semibold tracking-widest uppercase text-[#946E1E] dark:text-orbitus-gold shadow-sm">
            <ShinyText text="SAFETY & RELIABILITY" speed={3.5} />
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-zinc-950 dark:text-white leading-[1.05]">
            Built to Work. <br />
            <span className="italic font-serif font-light text-[#946E1E] dark:text-orbitus-gold">
              Every Single Day.
            </span>
          </h2>

          <p className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-md">
            Orbitus connects gate safety, bus tracking, and school fees in one place. Everything works smoothly so teachers, staff, and parents stay informed in real time.
          </p>

          <div className="pt-2 flex flex-col gap-3">
            <div className="flex items-center gap-3 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Works Offline: Gates work even without internet</span>
            </div>
            <div className="flex items-center gap-3 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Fast Gate Entry: Simple tap for every student</span>
            </div>
            <div className="flex items-center gap-3 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Direct Fees: 100% of tuition to your school account</span>
            </div>
          </div>

          <div className="pt-4">
            <Link
              href="/safety"
              className="inline-flex items-center gap-2.5 rounded-full bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 px-6 py-2.5 text-xs font-bold uppercase tracking-wider hover:opacity-90 active:scale-95 transition-all shadow-sm group"
            >
              <span>Explore Safety Deep-Dive</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-45" />
            </Link>
          </div>
        </div>

        {/* Right Column: Scrolling Cards */}
        <div ref={cardsRef} className="md:col-span-7 space-y-6">
          {/* Card 1 */}
          <div className="feature-detail-card rounded-[2rem] border border-black/[0.06] dark:border-white/10 bg-white/70 dark:bg-[#070707] p-1.5 shadow-sm transition-all">
            <div className="rounded-[calc(2rem-0.375rem)] bg-white/95 dark:bg-[#0c0c0c] p-6 sm:p-8 border border-black/[0.04] dark:border-white/5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 text-zinc-950 dark:text-white">
                  <Cpu className="h-5 w-5" strokeWidth={1.5} />
                </div>
                <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  GATE SECURITY
                </span>
              </div>
              <h3 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                Smart Gate & Student ID Cards
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Connects directly to your school turnstiles and gates. Student ID cards scan quickly even if the school internet goes down, keeping the morning rush smooth.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <span className="rounded-lg bg-zinc-100 dark:bg-white/5 px-2.5 py-1 text-[11px] font-medium text-zinc-600 dark:text-zinc-300 border border-zinc-200/60 dark:border-white/5">
                  ID Card Tap
                </span>
                <span className="rounded-lg bg-zinc-100 dark:bg-white/5 px-2.5 py-1 text-[11px] font-medium text-zinc-600 dark:text-zinc-300 border border-zinc-200/60 dark:border-white/5">
                  Parent Passcode Check
                </span>
                <span className="rounded-lg bg-zinc-100 dark:bg-white/5 px-2.5 py-1 text-[11px] font-medium text-zinc-600 dark:text-zinc-300 border border-zinc-200/60 dark:border-white/5">
                  Safe Pick-Up Approval
                </span>
              </div>
            </div>
          </div>

          {/* Card 2 */}
          <div className="feature-detail-card rounded-[2rem] border border-black/[0.06] dark:border-white/10 bg-white/70 dark:bg-[#070707] p-1.5 shadow-sm transition-all">
            <div className="rounded-[calc(2rem-0.375rem)] bg-white/95 dark:bg-[#0c0c0c] p-6 sm:p-8 border border-black/[0.04] dark:border-white/5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 text-zinc-950 dark:text-white">
                  <Radio className="h-5 w-5 text-[#946E1E] dark:text-orbitus-gold" strokeWidth={1.5} />
                </div>
                <span className="rounded-full bg-amber-500/10 border border-amber-500/20 px-3 py-1 text-[11px] font-semibold text-[#946E1E] dark:text-orbitus-gold">
                  LIVE BUS LOCATION
                </span>
              </div>
              <h3 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                Live Bus Tracking for Parents
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Parents see live bus locations and arrival times right on their phones. They receive clear alerts when the bus is approaching their stop, so kids never wait outside in the rain or heat.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <span className="rounded-lg bg-zinc-100 dark:bg-white/5 px-2.5 py-1 text-[11px] font-medium text-zinc-600 dark:text-zinc-300 border border-zinc-200/60 dark:border-white/5">
                  Live Map View
                </span>
                <span className="rounded-lg bg-zinc-100 dark:bg-white/5 px-2.5 py-1 text-[11px] font-medium text-zinc-600 dark:text-zinc-300 border border-zinc-200/60 dark:border-white/5">
                  Phone Lock Screen Alerts
                </span>
                <span className="rounded-lg bg-zinc-100 dark:bg-white/5 px-2.5 py-1 text-[11px] font-medium text-zinc-600 dark:text-zinc-300 border border-zinc-200/60 dark:border-white/5">
                  Arrival Notifications
                </span>
              </div>
            </div>
          </div>

          {/* Card 3 */}
          <div className="feature-detail-card rounded-[2rem] border border-black/[0.06] dark:border-white/10 bg-white/70 dark:bg-[#070707] p-1.5 shadow-sm transition-all">
            <div className="rounded-[calc(2rem-0.375rem)] bg-white/95 dark:bg-[#0c0c0c] p-6 sm:p-8 border border-black/[0.04] dark:border-white/5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 text-zinc-950 dark:text-white">
                  <Shield className="h-5 w-5" strokeWidth={1.5} />
                </div>
                <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  PRIVATE & SECURE
                </span>
              </div>
              <h3 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                Safe & Private School Data
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Your school records, marks, and student profiles belong entirely to you. Your data is stored safely with daily backups and strict privacy protections.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <span className="rounded-lg bg-zinc-100 dark:bg-white/5 px-2.5 py-1 text-[11px] font-medium text-zinc-600 dark:text-zinc-300 border border-zinc-200/60 dark:border-white/5">
                  Private Student Files
                </span>
                <span className="rounded-lg bg-zinc-100 dark:bg-white/5 px-2.5 py-1 text-[11px] font-medium text-zinc-600 dark:text-zinc-300 border border-zinc-200/60 dark:border-white/5">
                  Daily Automatic Backups
                </span>
                <span className="rounded-lg bg-zinc-100 dark:bg-white/5 px-2.5 py-1 text-[11px] font-medium text-zinc-600 dark:text-zinc-300 border border-zinc-200/60 dark:border-white/5">
                  Staff Role Permissions
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default TelemetryShowcase;
