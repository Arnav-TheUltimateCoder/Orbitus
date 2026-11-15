"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, UserCheck, Calendar, Clock, Sparkles, CheckCircle2, 
  AlertCircle, ChevronRight, Check, Send, ArrowUpRight, 
  BookOpen, Building2, Filter, Search, UserMinus
} from "lucide-react";

interface UncoveredPeriod {
  id: string;
  absentTeacher: string;
  subject: string;
  grade: string;
  periodNumber: number;
  timeSlot: string;
  room: string;
  lessonNotes: string;
  assignedSubstitute: string | null;
  suggestedMatches: {
    teacherName: string;
    department: string;
    freePeriodsToday: number;
    matchScore: number;
  }[];
}

const INITIAL_UNCOVERED: UncoveredPeriod[] = [
  {
    id: "cov-1",
    absentTeacher: "Mrs. Anjali Sen",
    subject: "English Literature",
    grade: "Class 10-A",
    periodNumber: 2,
    timeSlot: "09:15 AM – 10:00 AM",
    room: "Room 204",
    lessonNotes: "Supervise reading of Julius Caesar Act 3 Scene 1. Students to write character sketches.",
    assignedSubstitute: null,
    suggestedMatches: [
      { teacherName: "Mr. Vikram Mehta", department: "English", freePeriodsToday: 4, matchScore: 98 },
      { teacherName: "Ms. Neha Kapoor", department: "Social Science", freePeriodsToday: 3, matchScore: 84 },
    ],
  },
  {
    id: "cov-2",
    absentTeacher: "Mrs. Anjali Sen",
    subject: "English Core",
    grade: "Class 9-B",
    periodNumber: 4,
    timeSlot: "11:00 AM – 11:45 AM",
    room: "Room 108",
    lessonNotes: "Formal Letter Writing worksheet distribution from the green file on teacher desk.",
    assignedSubstitute: null,
    suggestedMatches: [
      { teacherName: "Ms. Radhika Nair", department: "English", freePeriodsToday: 5, matchScore: 96 },
      { teacherName: "Mr. Amitabh Roy", department: "Languages", freePeriodsToday: 4, matchScore: 88 },
    ],
  },
  {
    id: "cov-3",
    absentTeacher: "Mr. Suresh Kulkarni",
    subject: "Mathematics",
    grade: "Class 11-A",
    periodNumber: 3,
    timeSlot: "10:00 AM – 10:45 AM",
    room: "Math Lab 1",
    lessonNotes: "Trigonometric identities practice exercise 3.3. Doubt solving in pairs.",
    assignedSubstitute: "Mr. David Prakash",
    suggestedMatches: [
      { teacherName: "Mr. David Prakash", department: "Mathematics", freePeriodsToday: 3, matchScore: 99 },
    ],
  },
  {
    id: "cov-4",
    absentTeacher: "Mr. Suresh Kulkarni",
    subject: "Mathematics",
    grade: "Class 8-C",
    periodNumber: 6,
    timeSlot: "01:30 PM – 02:15 PM",
    room: "Room 302",
    lessonNotes: "Linear equations test paper review and error correction notebooks.",
    assignedSubstitute: null,
    suggestedMatches: [
      { teacherName: "Mrs. Sunita Rao", department: "Mathematics", freePeriodsToday: 4, matchScore: 95 },
      { teacherName: "Mr. David Prakash", department: "Mathematics", freePeriodsToday: 2, matchScore: 82 },
    ],
  },
];

export default function SubstitutesPage() {
  const [periods, setPeriods] = useState<UncoveredPeriod[]>(INITIAL_UNCOVERED);
  const [activeFilter, setActiveFilter] = useState<"All" | "Unassigned" | "Covered">("All");
  const [notificationSent, setNotificationSent] = useState<string | null>(null);

  const handleAssign = (periodId: string, substituteName: string) => {
    setPeriods((prev) =>
      prev.map((p) =>
        p.id === periodId ? { ...p, assignedSubstitute: substituteName } : p
      )
    );
    setNotificationSent(`Cover confirmed. ${substituteName} notified via Orbitus.`);
    setTimeout(() => setNotificationSent(null), 3500);
  };

  const filteredPeriods = periods.filter((p) => {
    if (activeFilter === "Unassigned") return p.assignedSubstitute === null;
    if (activeFilter === "Covered") return p.assignedSubstitute !== null;
    return true;
  });

  const unassignedCount = periods.filter((p) => !p.assignedSubstitute).length;
  const coveredCount = periods.filter((p) => p.assignedSubstitute).length;

  return (
    <div className="mx-auto max-w-7xl space-y-8 pb-32 text-white">
      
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
              School Leadership &amp; Timetable
            </span>
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl font-light tracking-tight text-white">
            Instant Substitute <span className="font-serif italic font-light text-orbitus-gold">Teacher Matcher</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400 font-light">
            Morning cover allocation without timetable clashes. Matches free teachers by subject and workload.
          </p>
        </div>

        {/* Coverage Stat Pills */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            <span className="text-zinc-400">Needs Cover:</span>
            <strong className="text-white font-mono">{unassignedCount} Periods</strong>
          </div>
          <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-xs">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span className="text-zinc-300">Covered:</span>
            <strong className="text-emerald-400 font-mono">{coveredCount} Periods</strong>
          </div>
        </div>
      </motion.div>

      {/* Toast Notification Alert */}
      <AnimatePresence>
        {notificationSent && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-3 text-xs text-emerald-300 flex items-center justify-between shadow-lg"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>{notificationSent}</span>
            </div>
            <span className="text-[10px] font-mono text-emerald-500">Push notification delivered</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Container */}
      <div className="rounded-3xl border border-white/[0.08] bg-[#0A0A0E] p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.5)] space-y-6">
        
        {/* Filter Bar */}
        <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
          <div className="flex items-center gap-2">
            {(["All", "Unassigned", "Covered"] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  activeFilter === filter
                    ? "bg-orbitus-gold text-black font-bold shadow-sm"
                    : "bg-white/[0.04] text-zinc-400 border border-white/10 hover:text-white"
                }`}
              >
                {filter} {filter === "Unassigned" ? `(${unassignedCount})` : filter === "Covered" ? `(${coveredCount})` : `(${periods.length})`}
              </button>
            ))}
          </div>

          <div className="text-xs text-zinc-500 font-mono hidden sm:block">
            Timetable Engine Active • Term 2 Schedule
          </div>
        </div>

        {/* Periods Roster */}
        <div className="space-y-5">
          {filteredPeriods.map((period) => (
            <div
              key={period.id}
              className={`rounded-2xl border p-5 sm:p-6 transition-all ${
                period.assignedSubstitute
                  ? "border-emerald-500/20 bg-emerald-500/[0.02]"
                  : "border-white/[0.08] bg-white/[0.02] hover:border-orbitus-gold/30"
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                
                {/* Period Badge & Class Details */}
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-white/[0.04] border border-white/10 flex flex-col items-center justify-center shrink-0">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Period</span>
                    <span className="text-lg font-bold font-mono text-white leading-none">{period.periodNumber}</span>
                  </div>

                  <div>
                    <div className="flex items-center gap-2.5">
                      <h3 className="text-base font-semibold text-white">{period.subject}</h3>
                      <span className="text-xs font-bold font-mono text-orbitus-gold px-2 py-0.5 rounded-full bg-orbitus-gold/10 border border-orbitus-gold/20">
                        {period.grade}
                      </span>
                      <span className="text-xs text-zinc-400">• {period.room}</span>
                    </div>

                    <div className="mt-1 flex items-center gap-3 text-xs text-zinc-400 font-mono">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3 text-zinc-500" /> {period.timeSlot}
                      </span>
                      <span>•</span>
                      <span className="text-rose-400 flex items-center gap-1">
                        <UserMinus className="h-3 w-3" /> Absent: {period.absentTeacher}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Cover Status / Assigned Indicator */}
                {period.assignedSubstitute ? (
                  <div className="flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/25 px-4 py-2 rounded-2xl">
                    <div className="text-left md:text-right">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 block">Cover Assigned</span>
                      <strong className="text-xs text-white">{period.assignedSubstitute}</strong>
                    </div>
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-full">
                      Needs Substitute
                    </span>
                  </div>
                )}
              </div>

              {/* Lesson Brief from Absent Teacher */}
              <div className="mt-4 p-3 rounded-xl bg-white/[0.03] border border-white/5 text-xs text-zinc-300">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block mb-0.5">
                  Lesson Plan Left by {period.absentTeacher}:
                </span>
                <p className="leading-relaxed font-sans">{period.lessonNotes}</p>
              </div>

              {/* Suggested Substitutes (When Unassigned) */}
              {!period.assignedSubstitute && (
                <div className="mt-4 pt-4 border-t border-white/5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-orbitus-gold flex items-center gap-1.5 mb-3">
                    <Sparkles className="h-3.5 w-3.5" />
                    Recommended Free Teachers for Period {period.periodNumber}
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {period.suggestedMatches.map((match, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-3 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.04] transition-all"
                      >
                        <div>
                          <div className="text-xs font-bold text-white flex items-center gap-1.5">
                            <span>{match.teacherName}</span>
                            <span className="text-[10px] font-mono text-emerald-400 font-normal">
                              ({match.matchScore}% Match)
                            </span>
                          </div>
                          <span className="text-[10px] text-zinc-400">
                            Dept: {match.department} • {match.freePeriodsToday} free periods today
                          </span>
                        </div>

                        <button
                          onClick={() => handleAssign(period.id, match.teacherName)}
                          className="flex items-center gap-1 rounded-xl bg-orbitus-gold text-black px-3 py-1.5 text-xs font-bold uppercase tracking-wider hover:opacity-90 active:scale-95 shadow-sm"
                        >
                          <Send className="h-3 w-3" />
                          <span>Assign</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          ))}
        </div>

      </div>

    </div>
  );
}
