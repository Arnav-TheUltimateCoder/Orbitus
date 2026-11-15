"use client";

import { useCampusStore } from "@/context/CampusContext";
import { 
  BookOpen, CheckCircle2, Clock, PlayCircle, ChevronRight, 
  Sparkles, PenTool, Flame, ArrowUpRight, CheckSquare, BrainCircuit
} from "lucide-react";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";

function PremiumCard({ children, className = "", noPadding = false, delay = 0 }: { children: React.ReactNode, className?: string, noPadding?: boolean, delay?: number }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: delay, ease: [0.21, 0.47, 0.32, 0.98] }}
      className={`group relative rounded-[2.5rem] border border-white/[0.08] bg-white/[0.02] p-2 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.6)] ${className}`}
    >
      <div className={`relative h-full w-full overflow-hidden rounded-[calc(2.5rem-0.5rem)] border border-white/[0.06] bg-[#0A0A0E] shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)] ${noPadding ? "" : "p-6 sm:p-8"}`}>
        <div className="pointer-events-none absolute -top-24 -right-24 h-48 w-48 rounded-full bg-orbitus-gold/5 blur-[80px] transition-opacity duration-500 group-hover:opacity-100 opacity-0" />
        {children}
      </div>
    </motion.div>
  );
}

function KanbanColumn({ title, icon: Icon, count, children, delay = 0 }: { title: string, icon: any, count: number, children: React.ReactNode, delay?: number }) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, delay: delay, ease: "easeOut" }}
      className="flex flex-col gap-5"
    >
      <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
        <div className="flex items-center gap-2.5">
          <Icon strokeWidth={1.5} className="h-4 w-4 text-orbitus-gold" />
          <h3 className="text-xs font-bold uppercase tracking-widest text-white/90">{title}</h3>
        </div>
        <span className="flex h-5 w-5 items-center justify-center rounded-full border border-orbitus-gold/30 bg-orbitus-gold/10 text-[10px] font-bold text-orbitus-gold font-mono">
          {count}
        </span>
      </div>
      <div className="flex flex-col gap-3">
        {children}
      </div>
    </motion.div>
  );
}

function AssignmentCard({ title, subject, due, status = "todo" }: { title: string, subject: string, due: string, status?: "todo" | "doing" | "done" }) {
  const isDone = status === "done";
  const isDoing = status === "doing";

  return (
    <div className={`group cursor-pointer rounded-2xl border p-5 transition-all duration-300 ease-out hover:-translate-y-0.5 ${
      isDoing 
        ? "border-orbitus-gold/40 bg-orbitus-gold/[0.04] shadow-[0_0_20px_rgba(212,175,55,0.12)]" 
        : "border-white/[0.08] bg-[#0E0E14] hover:border-orbitus-gold/30 hover:bg-white/[0.04]"
    }`}>
      <div className="flex items-start justify-between mb-3">
        <span className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full border ${
          isDone 
            ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10" 
            : isDoing 
            ? "text-orbitus-gold border-orbitus-gold/40 bg-orbitus-gold/10" 
            : "text-zinc-400 border-white/10 bg-white/[0.03]"
        }`}>
          {subject}
        </span>
        {isDoing && <span className="h-2 w-2 rounded-full bg-orbitus-gold shadow-[0_0_8px_rgba(212,175,55,1)] animate-pulse" />}
      </div>
      <h4 className={`text-sm font-medium mb-3 leading-snug tracking-tight ${isDone ? "text-zinc-500 line-through decoration-zinc-600" : "text-white"}`}>
        {title}
      </h4>
      <div className={`flex items-center justify-between text-[11px] font-mono ${isDone ? "text-zinc-500" : isDoing ? "text-orbitus-gold" : "text-zinc-400"}`}>
        <div className="flex items-center gap-1.5">
          <Clock strokeWidth={1.5} className="h-3 w-3" />
          {due}
        </div>
        <ArrowUpRight strokeWidth={1.5} className="h-3.5 w-3.5 opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:text-orbitus-gold" />
      </div>
    </div>
  );
}

export default function StudyHubPage() {
  const { role } = useCampusStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-10 pb-24 pt-4 text-white">
      
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] }}
        className="flex flex-col sm:flex-row sm:items-end sm:justify-between border-b border-white/[0.08] pb-6 gap-4"
      >
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-orbitus-gold/30 bg-orbitus-gold/10 px-3.5 py-1 text-[11px] font-semibold tracking-widest uppercase text-orbitus-gold mb-3 shadow-[0_0_20px_rgba(212,175,55,0.15)]">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Academic Studio</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-medium tracking-tight text-white leading-[0.95]">
            Study <span className="italic font-serif font-light text-orbitus-gold">Studio</span>
          </h1>
          <p className="mt-3 text-sm text-zinc-400 max-w-xl leading-relaxed">
            Active curriculum modules, assignments, and adaptive AI question sets.
          </p>
        </div>

        <Link
          href="/ai"
          className="inline-flex items-center gap-2 rounded-full border border-orbitus-gold/40 bg-orbitus-gold px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-black shadow-[0_0_25px_rgba(212,175,55,0.25)] hover:scale-105 active:scale-95 transition-all"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Launch AI Study Tutor</span>
        </Link>
      </motion.div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Active Curriculum Video / Featured */}
        <PremiumCard className="lg:col-span-12" noPadding delay={0.1}>
          <div className="flex flex-col md:flex-row h-full w-full">
            <div className="flex-1 p-8 md:p-12 flex flex-col justify-center">
              <div className="flex items-center gap-3 mb-6">
                <span className="h-1.5 w-1.5 rounded-full bg-orbitus-gold"></span>
                <span className="text-[11px] font-bold uppercase tracking-widest text-orbitus-gold font-mono">Now In Progress</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-light text-white mb-6 leading-tight tracking-tight">
                Physics: Newton&apos;s Laws of Motion
              </h2>
              <div className="w-full h-1.5 bg-white/10 rounded-full mb-3 max-w-md overflow-hidden">
                 <motion.div 
                   initial={{ width: 0 }} 
                   animate={{ width: "64%" }} 
                   transition={{ duration: 1.5, delay: 0.5, ease: "easeOut" }} 
                   className="h-full bg-gradient-to-r from-amber-500 to-orbitus-gold" 
                 />
              </div>
              <p className="text-[11px] uppercase tracking-widest font-mono text-zinc-400 max-w-md mb-8">
                64% Complete • Evaluation Scheduled Friday
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link 
                  href="/ai"
                  className="group flex w-max items-center gap-2 rounded-full border border-orbitus-gold/40 bg-orbitus-gold px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-black transition-all hover:scale-105 active:scale-95 shadow-sm"
                >
                  <PlayCircle strokeWidth={1.5} className="h-4 w-4" /> 
                  <span>Practice with AI Tutor</span>
                </Link>
              </div>
            </div>
          </div>
        </PremiumCard>

        {/* Kanban Board for Assignments */}
        <PremiumCard className="lg:col-span-12" delay={0.2}>
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/[0.08]">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-white flex items-center gap-2.5">
              <PenTool strokeWidth={1.5} className="h-4 w-4 text-orbitus-gold" /> Assignment Board
            </h2>
            <span className="text-[10px] font-mono text-orbitus-gold uppercase tracking-wider font-bold">
              Term 2 Submissions
            </span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <KanbanColumn title="Pending Tasks" icon={CheckSquare} count={2} delay={0.3}>
              <AssignmentCard title="Calculus Limits Problem Set" subject="Mathematics" due="Tomorrow, 10 AM" status="todo" />
              <AssignmentCard title="Read Chapter 4: Industrial Era" subject="History" due="Wed, 11 PM" status="todo" />
            </KanbanColumn>
            <KanbanColumn title="In Progress" icon={Flame} count={1} delay={0.4}>
              <AssignmentCard title="Physics Laboratory Portfolio" subject="Science" due="Tonight, 11:59 PM" status="doing" />
            </KanbanColumn>
            <KanbanColumn title="Submitted & Verified" icon={CheckCircle2} count={3} delay={0.5}>
              <AssignmentCard title="Grammar & Essay Review" subject="English" due="Yesterday" status="done" />
              <AssignmentCard title="Topography Cartography Map" subject="Geography" due="Monday" status="done" />
              <AssignmentCard title="Quadratic Equations Diagnostic" subject="Math" due="Last Week" status="done" />
            </KanbanColumn>
          </div>
        </PremiumCard>
      </div>
    </div>
  );
}
