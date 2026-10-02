"use client";

import { useCampusStore } from "@/context/CampusContext";
import { BookOpen, CheckCircle2, Clock, PlayCircle, BarChart3, ChevronRight, Sparkles, PenTool, Flame, ArrowUpRight, GraduationCap, FileText, Send, Calendar, CheckSquare } from "lucide-react";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

function PremiumCard({ children, className = "", noPadding = false, delay = 0 }: { children: React.ReactNode, className?: string, noPadding?: boolean, delay?: number }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: delay, ease: [0.21, 0.47, 0.32, 0.98] }}
      className={`group relative rounded-[2rem] border border-gray-200 dark:border-white/5 bg-white/50 dark:bg-[#0a0a0a]/50 transition-transform duration-700 ease-out hover:dark:border-white/10 backdrop-blur-3xl ${className}`}
    >
      <div className={`relative h-full w-full overflow-hidden rounded-[2rem] shadow-sm dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.02)] ${noPadding ? "" : "p-6 sm:p-8"}`}>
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
      className="flex flex-col gap-6"
    >
      <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-white/10">
        <div className="flex items-center gap-3">
          <Icon strokeWidth={1.5} className="h-4 w-4 text-orbitus-gold" />
          <h3 className="text-xs font-bold uppercase tracking-widest text-gray-900 dark:text-white/80">{title}</h3>
        </div>
        <span className="flex h-6 w-6 items-center justify-center rounded-full border border-gray-200 dark:border-white/20 bg-transparent text-[11px] font-bold text-gray-900 dark:text-orbitus-gold">{count}</span>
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
    <div className={`group cursor-pointer rounded-[1.5rem] border p-5 transition-all duration-500 ease-out hover:-translate-y-1 ${
      isDoing 
        ? "border-gray-300 dark:border-orbitus-gold/30 bg-gray-50 dark:bg-orbitus-gold/[0.03] shadow-[0_0_20px_-5px_rgba(212,175,55,0.15)]" 
        : "border-gray-200 dark:border-white/10 bg-white dark:bg-[#050505] hover:bg-gray-50/50 hover:dark:bg-white/[0.04]"
    }`}>
      <div className="flex items-start justify-between mb-4">
        <span className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border ${
          isDone ? "text-white/50 border-white/20" : isDoing ? "text-orbitus-gold border-orbitus-gold/40" : "text-gray-600 dark:text-white/60 border-gray-300 dark:border-white/20"
        }`}>
          {subject}
        </span>
        {isDoing && <span className="h-2 w-2 rounded-full bg-orbitus-gold shadow-[0_0_8px_rgba(212,175,55,1)]" />}
      </div>
      <h4 className={`text-sm font-semibold mb-4 leading-tight tracking-tight ${isDone ? "text-gray-400 dark:text-white/40 line-through decoration-white/20" : "text-gray-900 dark:text-white/90"}`}>
        {title}
      </h4>
      <div className={`flex items-center justify-between text-[11px] uppercase tracking-wider font-bold ${isDone ? "text-gray-400 dark:text-white/40" : isDoing ? "text-gray-600 dark:text-orbitus-gold/80" : "text-gray-500 dark:text-white/60"}`}>
        <div className="flex items-center gap-1.5">
          <Clock strokeWidth={1.5} className="h-3 w-3" />
          {due}
        </div>
        <ArrowUpRight strokeWidth={1.5} className="h-4 w-4 opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-orbitus-gold" />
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
    <div className="mx-auto w-full max-w-7xl space-y-12 pb-24 pt-4">
      
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] }}
        className="flex flex-col gap-4"
      >
        <h1 className="text-4xl font-normal tracking-tighter text-gray-900 md:text-5xl lg:text-6xl dark:text-white">
          Study <span className="text-orbitus-gold italic pr-4 font-light">Studio</span>
        </h1>
        <p className="max-w-xl text-lg text-gray-500 dark:text-white/60 font-light mt-4">
          {role === 'teacher' ? 'Broadcast assignments and track syllabus progress.' : role === 'parent' ? 'Track your ward’s academic progress.' : 'Your active assignments, curriculum, and telemetry.'}
        </p>
      </motion.div>

      {role === 'student' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Active Curriculum Video / Featured */}
          <PremiumCard className="lg:col-span-12 border-gray-300 dark:border-orbitus-gold/30 dark:shadow-[0_0_30px_-5px_rgba(212,175,55,0.1)]" noPadding delay={0.1}>
            <div className="flex flex-col md:flex-row h-full w-full">
              <div className="flex-1 p-8 md:p-12 flex flex-col justify-center">
                <div className="flex items-center gap-3 mb-8">
                  <span className="flex h-2 w-2 rounded-full bg-orbitus-gold shadow-[0_0_8px_rgba(212,175,55,1)]"></span>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-orbitus-gold">Now Learning</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-light text-gray-900 dark:text-white mb-6 leading-tight tracking-tight">
                  Physics: Newton's Laws of Motion
                </h2>
                <div className="w-full h-1 bg-gray-200 dark:bg-white/20 rounded-full mb-4 max-w-md overflow-hidden">
                   <motion.div 
                     initial={{ width: 0 }} 
                     animate={{ width: "64%" }} 
                     transition={{ duration: 1.5, delay: 0.5, ease: "easeOut" }} 
                     className="h-full bg-orbitus-gold" 
                   />
                </div>
                <p className="text-[11px] uppercase tracking-widest font-bold text-gray-600 dark:text-white/60 max-w-md mb-10">
                  64% Complete &bull; Due Tomorrow
                </p>
                <button className="group flex w-max items-center gap-3 rounded-[1.25rem] border border-gray-300 dark:border-white/20 bg-white dark:bg-[#050505] px-6 py-3 text-xs font-bold uppercase tracking-widest text-gray-900 dark:text-white transition-all hover:border-orbitus-gold/50 hover:text-orbitus-gold">
                  <PlayCircle strokeWidth={1.5} className="h-4 w-4 transition-transform group-hover:scale-110" /> Resume Module
                </button>
              </div>
              <div className="hidden md:block w-1/3 border-l border-gray-200 dark:border-white/10 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1635070041078-e363dbe005cb?q=80&w=800&auto=format&fit=crop')] bg-cover bg-center opacity-20 dark:opacity-10 mix-blend-luminosity grayscale"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-gray-50 dark:from-[#0a0a0a] to-transparent"></div>
              </div>
            </div>
          </PremiumCard>

          {/* Kanban Board for Assignments */}
          <PremiumCard className="lg:col-span-12" delay={0.2}>
            <div className="flex items-center justify-between mb-10 pb-6 border-b border-gray-200 dark:border-white/10">
              <h2 className="text-sm font-semibold uppercase tracking-widest text-gray-900 dark:text-white/80 flex items-center gap-3">
                <PenTool strokeWidth={1.5} className="h-4 w-4 text-orbitus-gold" /> Assignment Board
              </h2>
              <button className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-gray-600 hover:text-orbitus-gold dark:text-white/60 transition-colors">
                <Sparkles className="h-3 w-3" /> AI Study Plan
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <KanbanColumn title="To Do" icon={CheckSquare} count={2} delay={0.3}>
                <AssignmentCard title="Calculus Limits Worksheet" subject="Math" due="Tomorrow, 10 AM" status="todo" />
                <AssignmentCard title="Read Chapter 4: Cold War" subject="History" due="Wed, 11 PM" status="todo" />
              </KanbanColumn>
              <KanbanColumn title="In Progress" icon={Flame} count={1} delay={0.4}>
                <AssignmentCard title="Physics Lab Report" subject="Science" due="Tonight, 11:59 PM" status="doing" />
              </KanbanColumn>
              <KanbanColumn title="Completed" icon={CheckCircle2} count={3} delay={0.5}>
                <AssignmentCard title="Grammar Exercise 4A" subject="English" due="Yesterday" status="done" />
                <AssignmentCard title="Geography Map Work" subject="Social" due="Monday" status="done" />
                <AssignmentCard title="Algebra Quiz" subject="Math" due="Last Week" status="done" />
              </KanbanColumn>
            </div>
          </PremiumCard>
        </div>
      )}
    </div>
  );
}
