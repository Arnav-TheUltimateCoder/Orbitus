"use client";

import { Users, BookOpen, Clock, Calendar, ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

export default function ClassesPage() {
  const classes = [
    { grade: "9-B", subject: "Theoretical Physics", students: 34, time: "09:00 AM - 09:45 AM", room: "Science Lab 2", completion: 68 },
    { grade: "10-A", subject: "Quantum Mechanics & Motion", students: 35, time: "11:15 AM - 12:00 PM", room: "Lecture Hall A", completion: 82 },
    { grade: "11-C", subject: "Advanced Mathematics", students: 28, time: "02:00 PM - 02:45 PM", room: "Room 304", completion: 55 },
    { grade: "8-A", subject: "Introductory Science", students: 32, time: "03:00 PM - 03:45 PM", room: "Lab 1", completion: 90 },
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
              Master Schedule
            </span>
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl font-light tracking-tight text-white">
            Assigned <span className="font-serif italic font-light text-orbitus-gold">Classes &amp; Sections</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400 font-light">
            Manage your daily course load, syllabus timelines, and section rosters.
          </p>
        </div>

        <Link
          href="/attendance"
          className="inline-flex items-center gap-2 rounded-full border border-orbitus-gold/40 bg-orbitus-gold px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-black shadow-[0_0_20px_rgba(212,175,55,0.25)] hover:scale-105 active:scale-95 transition-all"
        >
          <span>Mark Roll Call</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </motion.div>

      {/* Class Cards Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {classes.map((cls, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.5 }}
            key={i} 
            className="rounded-[2.5rem] border border-white/[0.08] bg-white/[0.02] p-2 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.6)]"
          >
            <div className="h-full rounded-[calc(2.5rem-0.5rem)] border border-white/[0.06] bg-[#0A0A0E] p-8 flex flex-col justify-between shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)] hover:border-orbitus-gold/40 transition-all">
              
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orbitus-gold/10 text-orbitus-gold border border-orbitus-gold/25 shadow-[0_0_20px_rgba(212,175,55,0.15)]">
                    <BookOpen className="h-6 w-6" strokeWidth={1.5} />
                  </div>
                  <span className="rounded-full border border-orbitus-gold/30 bg-orbitus-gold/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-orbitus-gold">
                    Grade {cls.grade}
                  </span>
                </div>

                <h3 className="mt-5 text-2xl font-medium tracking-tight text-white">{cls.subject}</h3>
                <p className="text-xs text-zinc-400 mt-1">{cls.room}</p>

                {/* Syllabus Progress */}
                <div className="mt-6">
                  <div className="flex justify-between text-xs text-zinc-400 mb-2 font-mono">
                    <span>Syllabus Covered</span>
                    <span className="text-white font-bold">{cls.completion}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-amber-500 to-orbitus-gold rounded-full" 
                      style={{ width: `${cls.completion}%` }}
                    />
                  </div>
                </div>
              </div>
              
              <div className="mt-8 pt-6 border-t border-white/[0.06] flex items-center justify-between text-xs text-zinc-400">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-orbitus-gold" />
                  <span>{cls.students} Students</span>
                </div>
                <div className="flex items-center gap-2 font-mono">
                  <Clock className="h-4 w-4 text-emerald-400" />
                  <span>{cls.time}</span>
                </div>
              </div>

            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
