"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, BookOpen, Users, GraduationCap, Bus, CheckCircle2, ArrowUpRight, Zap, Bell, Clock } from "lucide-react";
import Link from "next/link";
import Magnet from "@/components/react-bits/Magnet";

const ROLES_DATA = [
  {
    id: "admin",
    title: "School Leadership & Admins",
    badge: "Principal & Office",
    icon: Shield,
    tagline: "Total peace of mind with complete school oversight.",
    bullets: [
      "Real-time student attendance and staff check-in counts",
      "Direct UPI tuition settlement with zero gateway deductions",
      "One-click school circular dispatch via SMS, app, and web",
      "Tamper-proof student record archive with offline backup"
    ],
    metric: { value: "100%", label: "Direct Fee Settlement" },
    cta: "Explore Admin Portal"
  },
  {
    id: "teacher",
    title: "Teachers & Academic Staff",
    badge: "Classroom First",
    icon: BookOpen,
    tagline: "Save 8+ hours every week on routine administrative tasks.",
    bullets: [
      "1-tap student attendance marking directly from phone or tablet",
      "Generate quizzes, question papers, and homework in seconds",
      "Instant grade calculations aligned with CBSE & ICSE boards",
      "Direct group announcements to parents without sharing personal phone numbers"
    ],
    metric: { value: "8 hrs", label: "Saved Weekly per Teacher" },
    cta: "Explore Teacher Tools"
  },
  {
    id: "parent",
    title: "Parents & Guardians",
    badge: "Family Peace of Mind",
    icon: Users,
    tagline: "Know your child is safe, every step of the school day.",
    bullets: [
      "Live school bus GPS map with real-time arrival notifications",
      "Pay school fees in seconds via UPI with instant receipt downloads",
      "Secure gate exit passcode ensures only authorized guardians pick up students",
      "Instant push alerts for emergency notices and school circulars"
    ],
    metric: { value: "Live", label: "Real-time Bus Tracking" },
    cta: "Explore Parent App"
  },
  {
    id: "student",
    title: "Students & Learners",
    badge: "Student Success",
    icon: GraduationCap,
    tagline: "Never miss a deadline, test, or school event.",
    bullets: [
      "Daily class timetable and period schedule synced automatically",
      "Homework and study bundles accessible even when offline",
      "Verified digital student ID card stored securely on phone",
      "Official report cards and certificates ready for instant download"
    ],
    metric: { value: "Offline", label: "Document Vault Access" },
    cta: "Explore Student Hub"
  }
];

export default function RoleShowcaseSection() {
  const [activeRole, setActiveRole] = useState("admin");
  const currentRole = ROLES_DATA.find(r => r.id === activeRole) || ROLES_DATA[0];
  const Icon = currentRole.icon;

  return (
    <section className="relative z-10 max-w-6xl mx-auto px-6 sm:px-8 py-28 md:py-36 border-t border-black/[0.06] dark:border-white/10">
      
      {/* Header */}
      <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-600/20 bg-[#FDF8ED] dark:bg-orbitus-gold/10 px-4 py-1.5 text-[11px] font-semibold tracking-widest uppercase text-[#946E1E] dark:text-orbitus-gold mb-6 shadow-sm">
          <span>Tailored for Everyone</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-medium tracking-tight text-zinc-950 dark:text-white leading-[1.05]">
          A Unified Experience. <br />
          <span className="italic font-serif font-light text-[#946E1E] dark:text-orbitus-gold">
            For Every Role in Your School.
          </span>
        </h2>
        <p className="mt-4 text-base text-zinc-600 dark:text-zinc-400 max-w-xl leading-relaxed">
          Switch roles below to see how Orbitus simplifies daily life for your entire school community.
        </p>
      </div>

      {/* Role Selector Tabs (Island Pills) */}
      <div className="flex justify-center mb-12 overflow-x-auto hide-scrollbar pb-2">
        <div className="flex items-center gap-2 p-1.5 rounded-full border border-black/[0.06] dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] backdrop-blur-xl">
          {ROLES_DATA.map((role) => {
            const isSelected = activeRole === role.id;
            const RoleIcon = role.icon;
            return (
              <button
                key={role.id}
                onClick={() => setActiveRole(role.id)}
                className={`relative flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                  isSelected
                    ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-sm"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                }`}
              >
                <RoleIcon className="h-3.5 w-3.5" strokeWidth={isSelected ? 2 : 1.5} />
                <span>{role.badge}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Role Feature Doppelrand Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentRole.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.4, ease: [0.32, 0.72, 0, 1] }}
          className="rounded-[2.5rem] border border-black/[0.06] dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] p-2 backdrop-blur-3xl shadow-sm"
        >
          {/* Inner Core Slab */}
          <div className="rounded-[calc(2.5rem-0.5rem)] border border-black/[0.04] dark:border-white/5 bg-white dark:bg-[#080808] p-8 sm:p-12 lg:p-16 shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              
              {/* Left Column: Role Overview & Bullet Points */}
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2.5 rounded-full bg-[#FDF8ED] dark:bg-orbitus-gold/10 border border-amber-600/20 px-3.5 py-1 text-xs font-bold text-[#946E1E] dark:text-orbitus-gold">
                  <Icon className="h-4 w-4" />
                  <span>{currentRole.badge}</span>
                </div>

                <h3 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                  {currentRole.title}
                </h3>

                <p className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed font-normal">
                  {currentRole.tagline}
                </p>

                <div className="space-y-3.5 pt-2">
                  {currentRole.bullets.map((bullet, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      </div>
                      <span className="text-sm text-zinc-700 dark:text-zinc-300 font-medium leading-snug">
                        {bullet}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-6 flex flex-wrap items-center gap-3">
                  <Magnet magnetStrength={0.25}>
                    <Link
                      href="/portals"
                      className="group inline-flex items-center gap-4 rounded-full bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 pl-7 pr-2 py-2 text-xs font-bold tracking-widest uppercase hover:opacity-90 active:scale-95 transition-all shadow-md"
                    >
                      <span>{currentRole.cta}</span>
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-zinc-950 dark:bg-black dark:text-white transition-transform duration-500 group-hover:rotate-45">
                        <ArrowUpRight className="h-4 w-4" />
                      </div>
                    </Link>
                  </Magnet>

                  <Link
                    href="/portals"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors"
                  >
                    <span>Dedicated Portals Page</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>

              {/* Right Column: Visual Metric Hardware Widget */}
              <div className="lg:col-span-5 flex flex-col justify-center">
                <div className="rounded-[2rem] border border-black/[0.06] dark:border-white/10 bg-zinc-50 dark:bg-[#0c0c0e] p-8 sm:p-10 text-center relative overflow-hidden shadow-inner">
                  <div className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-amber-500/10 dark:bg-orbitus-gold/15 blur-[60px]" />
                  
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/10 dark:bg-orbitus-gold/10 border border-amber-500/20 text-[#946E1E] dark:text-orbitus-gold mb-6 shadow-sm">
                      <Icon className="h-8 w-8" strokeWidth={1.5} />
                    </div>

                    <div className="text-5xl sm:text-6xl font-medium tracking-tight text-zinc-950 dark:text-white font-mono">
                      {currentRole.metric.value}
                    </div>

                    <div className="text-xs font-bold tracking-widest uppercase text-zinc-500 dark:text-zinc-400 mt-2">
                      {currentRole.metric.label}
                    </div>

                    <div className="mt-8 pt-6 border-t border-zinc-200/80 dark:border-white/10 w-full flex items-center justify-around text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" /> Fast Response
                      </span>
                      <span>•</span>
                      <span>Zero Friction</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </motion.div>
      </AnimatePresence>

    </section>
  );
}
