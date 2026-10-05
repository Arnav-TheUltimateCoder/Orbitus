"use client";

import { motion } from "framer-motion";
import { FlaskConical, AlertTriangle, Zap, Sun, ArrowUpRight } from "lucide-react";
import Link from "next/link";

export default function BetaLabsPage() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-12 pb-24 pt-4">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] }}
        className="flex flex-col gap-4"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-3 w-3 rounded-full bg-red-500 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.8)]"></span>
          <span className="text-[11px] font-bold uppercase tracking-widest text-red-500">Restricted Area</span>
        </div>
        <h1 className="text-4xl font-normal tracking-tighter text-gray-900 md:text-5xl lg:text-6xl dark:text-white flex items-center gap-4">
          Orbitus <span className="text-orbitus-gold italic font-light">Labs</span>
          <FlaskConical className="h-10 w-10 text-orbitus-gold" strokeWidth={1} />
        </h1>
        <p className="max-w-xl text-lg text-gray-500 dark:text-white/60 font-light mt-4">
          Experimental feature playground. These implementations are hidden from production users until fully stabilized.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Light Mode Luxury Blueprint Card */}
        <Link href="/beta/light-mode">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="group relative flex flex-col justify-between overflow-hidden rounded-[2rem] border border-amber-500/30 bg-gradient-to-br from-amber-500/[0.04] to-transparent p-8 transition-all hover:-translate-y-1 hover:border-amber-500/50 shadow-[0_0_50px_-15px_rgba(212,175,55,0.15)]"
          >
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-amber-500/15 blur-[40px] pointer-events-none group-hover:scale-125 transition-transform duration-700" />
            <div className="flex items-center justify-between mb-8">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-[1rem] border border-amber-500/30 bg-amber-500/10 text-orbitus-gold">
                <Sun strokeWidth={1.5} className="h-6 w-6" />
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 border border-white/10 text-white/60 group-hover:text-white group-hover:rotate-45 transition-all">
                <ArrowUpRight className="h-4 w-4" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-xl font-medium text-white group-hover:text-orbitus-gold transition-colors">
                  Light Mode Blueprint
                </h3>
                <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300 border border-amber-500/30">
                  New
                </span>
              </div>
              <p className="text-xs text-white/50 leading-relaxed mt-1">
                Awwwards-tier daylight architecture: machined double-bezel cards, porcelain alabaster ground, and burnished gold alchemy.
              </p>
            </div>
          </motion.div>
        </Link>

        {/* Existing Slot */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="group relative flex flex-col justify-between overflow-hidden rounded-[2rem] border border-orbitus-gold/20 bg-orbitus-gold/[0.02] p-8 transition-transform hover:-translate-y-1"
        >
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-orbitus-gold/10 blur-[40px] pointer-events-none" />
          <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-[1rem] border border-orbitus-gold/30 bg-transparent">
            <Zap strokeWidth={1} className="h-6 w-6 text-orbitus-gold" />
          </div>
          <div>
            <h3 className="text-xl font-light text-white mb-2">New Feature Slot</h3>
            <p className="text-xs uppercase tracking-widest text-white/40 font-bold">Awaiting deployment...</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
