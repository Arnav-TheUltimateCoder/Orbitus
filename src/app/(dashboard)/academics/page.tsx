"use client";

import { BookOpen, TrendingUp, Award, Clock, FileCheck2, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

export default function AcademicsPage() {
  const grades = [
    { subject: "Advanced Mathematics", task: "Term 1 Comprehensive Exam", grade: "A+", score: "96/100", date: "Oct 12, 2026" },
    { subject: "Theoretical Physics", task: "Mechanics Laboratory Portfolio", grade: "A", score: "92/100", date: "Oct 10, 2026" },
    { subject: "English Literature", task: "Critical Analysis Paper", grade: "A-", score: "88/100", date: "Oct 08, 2026" },
    { subject: "Chemistry & Kinetics", task: "Organic Reactions Test", grade: "A", score: "94/100", date: "Sep 28, 2026" },
  ];

  const assignments = [
    { subject: "World History", task: "Industrial Revolution Research Brief", due: "Tomorrow, 05:00 PM", status: "Urgent" },
    { subject: "Chemistry", task: "Chemical Kinetics Problem Set", due: "In 3 Days", status: "Normal" },
    { subject: "Computer Science", task: "Python Algorithms & Data Structures", due: "Next Monday", status: "Normal" },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-32 pt-2 text-white">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.6 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-6"
      >
        <div>
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-orbitus-gold" />
            <span className="text-[11px] font-bold tracking-[0.25em] uppercase text-orbitus-gold">
              Curriculum &amp; Marks
            </span>
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl font-light tracking-tight text-white">
            Academic <span className="font-serif italic font-light text-orbitus-gold">Performance</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400 font-light">
            Cumulative evaluation records, examination grades, and coursework submissions.
          </p>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-white/[0.08] bg-[#0A0A0E] p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-zinc-400">
            <span>Overall GPA</span>
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-1">
            <span className="text-3xl font-mono font-bold text-white">3.92</span>
            <span className="text-xs text-zinc-500 font-mono">/ 4.0</span>
          </div>
          <p className="mt-1 text-[11px] text-emerald-400 font-medium">Top 5% in Cohort</p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#0A0A0E] p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-zinc-400">
            <span>Class Rank</span>
            <Award className="h-4 w-4 text-orbitus-gold" />
          </div>
          <div className="mt-3 flex items-baseline gap-1">
            <span className="text-3xl font-mono font-bold text-orbitus-gold">#3</span>
            <span className="text-xs text-zinc-500 font-mono">/ 142</span>
          </div>
          <p className="mt-1 text-[11px] text-zinc-400">Grade 10 Section A</p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#0A0A0E] p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-zinc-400">
            <span>Course Credits</span>
            <BookOpen className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-1">
            <span className="text-3xl font-mono font-bold text-white">28</span>
            <span className="text-xs text-zinc-500 font-mono">/ 32</span>
          </div>
          <p className="mt-1 text-[11px] text-emerald-400 font-medium">On track for honors</p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#0A0A0E] p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-zinc-400">
            <span>Term Attendance</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-1">
            <span className="text-3xl font-mono font-bold text-white">96.4</span>
            <span className="text-xs text-orbitus-gold font-mono">%</span>
          </div>
          <p className="mt-1 text-[11px] text-emerald-400 font-medium">Above minimum threshold</p>
        </div>
      </div>

      {/* Main Dual Grid: Recent Grades + Upcoming Work */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Recent Grades (7 Columns) */}
        <div className="lg:col-span-7 rounded-[2.5rem] border border-white/[0.08] bg-white/[0.02] p-2 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
          <div className="h-full rounded-[calc(2.5rem-0.5rem)] border border-white/[0.06] bg-[#0A0A0E] p-8 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-4 mb-6">
              <h3 className="text-base font-semibold text-white">Recent Evaluated Grades</h3>
              <span className="text-[10px] uppercase font-bold tracking-widest text-orbitus-gold font-mono">
                CBSE Standard
              </span>
            </div>

            <div className="space-y-4">
              {grades.map((item, i) => (
                <div key={i} className="flex items-center justify-between rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4.5 hover:border-orbitus-gold/30 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orbitus-gold/10 text-orbitus-gold border border-orbitus-gold/25 font-bold shadow-sm">
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-white">{item.task}</h4>
                      <p className="text-xs text-zinc-400 mt-0.5">{item.subject} • {item.date}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xl font-bold font-mono text-emerald-400">{item.grade}</span>
                    <span className="text-[10px] text-zinc-500 font-mono block">{item.score}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Upcoming Deadlines (5 Columns) */}
        <div className="lg:col-span-5 rounded-[2.5rem] border border-white/[0.08] bg-white/[0.02] p-2 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
          <div className="h-full rounded-[calc(2.5rem-0.5rem)] border border-white/[0.06] bg-[#0A0A0E] p-8 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-4 mb-6">
              <h3 className="text-base font-semibold text-white">Upcoming Submissions</h3>
              <span className="text-[10px] uppercase font-bold tracking-widest text-amber-400 font-mono">
                Due Dates
              </span>
            </div>

            <div className="space-y-4">
              {assignments.map((item, i) => (
                <div key={i} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4.5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-medium text-xs text-white leading-snug">{item.task}</h4>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                      item.status === "Urgent" 
                        ? "border-red-500/30 bg-red-500/10 text-red-400" 
                        : "border-white/10 bg-white/[0.05] text-zinc-400"
                    }`}>
                      {item.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-zinc-400 border-t border-white/[0.04] pt-2">
                    <span>{item.subject}</span>
                    <span className="flex items-center gap-1 font-mono text-orbitus-gold">
                      <Clock className="h-3 w-3" /> {item.due}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
