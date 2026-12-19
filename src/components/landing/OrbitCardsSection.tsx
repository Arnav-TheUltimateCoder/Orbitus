"use client";

import React from "react";
import { ShieldCheck, Zap, BookOpen, Building2 } from "lucide-react";

const CAPABILITIES = [
  {
    icon: Building2,
    title: "Institutional Workspace",
    description:
      "Role-based portals for Principals, Teachers, Accountants, and Receptionists—all unified under one school tenant.",
    footerLeft: "Multi-Tenant RLS",
    footerRight: "Role-Scoped",
  },
  {
    icon: Zap,
    title: "Direct UPI & Tuition Settlements",
    description:
      "Zero gateway commission on tuition payments. Payments settle directly to the school's account with automated reconciliation.",
    footerLeft: "Verified Receipts",
    footerRight: "Instant PDF",
  },
  {
    icon: ShieldCheck,
    title: "Gate Security & Offline Sync",
    description:
      "Digital visitor passes, parent exit verification, and offline-resilient attendance that syncs automatically.",
    footerLeft: "Zero Data Exfiltration",
    footerRight: "Encrypted",
  },
  {
    icon: BookOpen,
    title: "Interactive Academic Studio",
    description:
      "Teachers generate custom quiz sets, lesson rubrics, and diagnostic gradebooks in seconds with curriculum alignment.",
    footerLeft: "Curriculum Alignment",
    footerRight: "CBSE / ICSE / IB",
  },
];

export default function OrbitCardsSection() {
  return (
    <section className="relative z-10 max-w-6xl mx-auto px-6 sm:px-8 py-20 border-t border-black/[0.06] dark:border-white/10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
        {CAPABILITIES.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-3xl border border-black/[0.06] dark:border-white/[0.08] bg-white/80 dark:bg-[#0A0A0E] p-7 sm:p-8 flex flex-col justify-between transition-colors hover:border-amber-600/30 dark:hover:border-orbitus-gold/30"
            >
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-black/[0.06] dark:border-white/10 bg-zinc-50 dark:bg-[#111116] text-[#946E1E] dark:text-orbitus-gold mb-6">
                  <Icon className="h-5 w-5" strokeWidth={1.6} />
                </div>
                <h3 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="mt-8 pt-4 border-t border-black/[0.06] dark:border-white/[0.06] flex items-center justify-between text-xs font-mono text-zinc-500 dark:text-zinc-400">
                <span>{item.footerLeft}</span>
                <span className="text-zinc-700 dark:text-zinc-300">{item.footerRight}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
