"use client";

import React, { useState, useEffect, useMemo } from "react";
import { CheckCircle, Users, Filter } from "lucide-react";
import { useCampusStore } from "@/context/CampusContext";
import { isDevMode } from "@/lib/auth";
import { motion } from "framer-motion";
import Link from "next/link";
import { queueMutation } from "@/lib/syncOutbox";

type StudentData = {
  id: string;
  name: string;
  roll: number;
  status: 'present' | 'absent' | 'late';
  section_id: string | null;
  section_label: string;
};

export default function AttendancePage() {
  const { schoolId, students: contextStudents, saveAttendanceRecord, currentSchool } = useCampusStore();
  const [students, setStudents] = useState<StudentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [sealed, setSealed] = useState(false);
  const [bannerMsg, setBannerMsg] = useState("");
  const [selectedClass, setSelectedClass] = useState("all");
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);

  useEffect(() => {
    let active = true;
    const fetchStudents = async () => {
      setLoading(true);
      let loaded: StudentData[] = [];

      try {
        const [stuRes, attRes] = await Promise.all([
          fetch("/api/students"),
          fetch(`/api/attendance?date=${encodeURIComponent(selectedDate)}`),
        ]);

        const statusByStudent = new Map<string, 'present' | 'absent' | 'late'>();
        if (attRes.ok) {
          const attJson = await attRes.json();
          for (const rec of attJson.records || []) {
            if (rec.student_id && (rec.status === 'present' || rec.status === 'absent' || rec.status === 'late')) {
              statusByStudent.set(rec.student_id, rec.status);
            }
          }
        }

        if (stuRes.ok) {
          const stuJson = await stuRes.json();
          const apiStudents = stuJson.students || [];
          loaded = apiStudents.map((s: any, idx: number) => ({
            id: s.id,
            name: s.full_name || "Student",
            roll: s.roll_no || idx + 1,
            status: statusByStudent.get(s.id) || 'present',
            section_id: s.section_id || null,
            section_label: s.grade || s.section || 'Unassigned',
          }));
          if (statusByStudent.size > 0 && active) {
            setSealed(true);
          }
        }
      } catch (err) {
        console.warn("Attendance API load error:", err);
      }

      // Only fall back to local mock context in explicit dev mode
      if (loaded.length === 0 && isDevMode() && contextStudents.length > 0) {
        loaded = contextStudents.map((s, idx) => ({
          id: s.id,
          name: s.name,
          roll: idx + 1,
          status: 'present',
          section_id: null,
          section_label: s.grade || 'Unassigned',
        }));
      }

      if (active) {
        setStudents(loaded);
        setLoading(false);
      }
    };

    fetchStudents();
    return () => { active = false; };
  }, [schoolId, contextStudents, selectedDate]);

  const classOptions = useMemo(() => {
    const labels = Array.from(new Set(students.map((s) => s.section_label).filter(Boolean)));
    return ["all", ...labels];
  }, [students]);

  const filteredStudents = useMemo(() => {
    if (selectedClass === "all") return students;
    return students.filter(s => s.section_label === selectedClass);
  }, [students, selectedClass]);

  const cycleStatus = (id: string) => {
    if (sealed) return;
    setStudents(prev => prev.map(s => {
      if (s.id === id) {
        if (s.status === 'present') return { ...s, status: 'absent' };
        if (s.status === 'absent') return { ...s, status: 'late' };
        return { ...s, status: 'present' };
      }
      return s;
    }));
  };

  const markAll = (newStatus: 'present' | 'absent' | 'late') => {
    if (sealed) return;
    setStudents(prev => prev.map(s => ({ ...s, status: newStatus })));
  };

  const total = filteredStudents.length;
  const present = filteredStudents.filter(s => s.status === 'present').length;
  const absent = filteredStudents.filter(s => s.status === 'absent').length;
  const late = filteredStudents.filter(s => s.status === 'late').length;
  const attendanceRate = total > 0 ? Math.round((present / total) * 100) : 100;

  const handleSubmit = async () => {
    setSealed(true);
    setBannerMsg("Saving the attendance register...");

    // 1. Save locally to persistent context
    const recordMap: Record<string, 'present' | 'absent' | 'late'> = {};
    students.forEach(s => {
      recordMap[s.id] = s.status;
    });
    saveAttendanceRecord(selectedDate, recordMap);

    // 2. Sync batch attendance via API route (with offline outbox fallback)
    let databaseSaved = false;
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      students.forEach((student) => {
        queueMutation("attendance", {
          student_id: student.id,
          section_id: student.section_id,
          session_date: selectedDate,
          status: student.status,
        });
      });
    } else {
      try {
        const res = await fetch("/api/attendance", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            records: students.map((s) => ({
              student_id: s.id,
              section_id: s.section_id,
              session_date: selectedDate,
              status: s.status,
            })),
          }),
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        databaseSaved = true;
      } catch (err) {
        console.warn("Attendance API sync error:", err);
        students.forEach((student) => {
          queueMutation("attendance", {
            student_id: student.id,
            section_id: student.section_id,
            session_date: selectedDate,
            status: student.status,
          });
        });
      }
    }

    setBannerMsg(
      databaseSaved
        ? `Attendance sealed for ${selectedDate}: ${present} present, ${absent} absent, ${late} late.`
        : `Attendance sealed locally for ${selectedDate}: ${present} present, ${absent} absent, ${late} late. Database sync is pending.`
    );
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.04 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    show: { opacity: 1, scale: 1, transition: { duration: 0.3 } }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 p-4 md:p-8 pb-24 text-white">
      
      {bannerMsg && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-emerald-400 backdrop-blur-md shadow-[0_0_25px_rgba(16,185,129,0.15)]">
          <CheckCircle className="h-5 w-5 shrink-0 text-emerald-400" />
          <p className="font-bold text-sm">{bannerMsg}</p>
        </motion.div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between border-b border-white/[0.08] pb-8">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-orbitus-gold/30 bg-orbitus-gold/10 px-3.5 py-1 text-[11px] font-semibold tracking-widest uppercase text-orbitus-gold mb-3 shadow-[0_0_20px_rgba(212,175,55,0.15)]">
            <span>DAILY ROLL CALL • {currentSchool.name}</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-medium tracking-tight text-white leading-[0.95]">
            Daily <span className="italic font-serif font-light text-orbitus-gold">Roll Call</span>
          </h1>
          <p className="text-sm text-zinc-400 mt-2">
            1-tap student check-in. Tap any student card to cycle status: Present → Absent → Late.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/students"
            className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-zinc-300 hover:text-white hover:bg-white/10 hover:border-orbitus-gold/40 transition-all shadow-sm"
          >
            <Users className="h-4 w-4" />
            <span>Directory</span>
          </Link>

          <button 
            onClick={handleSubmit}
            disabled={sealed || loading}
            className="rounded-full border border-orbitus-gold/40 bg-orbitus-gold text-black hover:scale-105 active:scale-95 px-7 py-2.5 text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_25px_rgba(212,175,55,0.25)]"
          >
            {sealed ? "Register Sealed ✓" : "Seal Register"}
          </button>
        </div>
      </div>

      {/* Controls & Date Dock */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#0A0A0E] p-4 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
        
        {/* Class Filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mr-2 flex items-center gap-1">
            <Filter className="h-3 w-3" /> Class:
          </span>
          {classOptions.map((cls) => (
            <button
              key={cls}
              onClick={() => setSelectedClass(cls)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                selectedClass === cls
                  ? "border border-orbitus-gold/40 bg-orbitus-gold/15 text-orbitus-gold shadow-[0_0_15px_rgba(212,175,55,0.15)]"
                  : "border border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white hover:bg-white/[0.06]"
              }`}
            >
              {cls === "all" ? "All Classes" : cls}
            </button>
          ))}
        </div>

        {/* Date Picker & Quick Actions */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setSealed(false);
            }}
            className="px-3 py-1.5 rounded-xl border border-white/10 bg-white/[0.03] text-xs text-white font-mono focus:border-orbitus-gold/50 focus:outline-none"
          />

          {!sealed && (
            <button
              onClick={() => markAll('present')}
              className="px-3.5 py-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-xs font-bold uppercase tracking-wider hover:bg-emerald-500/20 transition-colors shadow-sm"
            >
              Mark All Present
            </button>
          )}
        </div>
      </div>

      {/* Main Doppelrand Roster Card */}
      <div className="rounded-[2.5rem] border border-white/[0.08] bg-white/[0.02] p-2 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
        <div className="rounded-[calc(2.5rem-0.5rem)] border border-white/[0.06] bg-[#0A0A0E] overflow-hidden shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
          
          {/* Stats Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] p-6 bg-white/[0.01]">
            <div className="flex flex-wrap gap-3 text-xs font-bold tracking-widest uppercase">
              <span className="rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-zinc-300">Total: {total}</span>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-emerald-400">Present: {present}</span>
              <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-4 py-1.5 text-rose-400">Absent: {absent}</span>
              <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-amber-400">Late: {late}</span>
            </div>

            <div className="text-xs font-bold text-zinc-400 font-mono">
              Rate: <span className="text-emerald-400 text-sm font-semibold">{attendanceRate}%</span>
            </div>
          </div>

          {/* Tap-to-cycle Grid */}
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-orbitus-gold border-t-transparent"></div>
            </div>
          ) : (
            <motion.div variants={containerVariants} initial="hidden" animate="show" className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 p-6 sm:p-8">
              {filteredStudents.map((student) => (
                <motion.div 
                  variants={itemVariants}
                  key={student.id} 
                  onClick={() => cycleStatus(student.id)}
                  className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border p-5 text-center transition-all duration-300 hover:scale-[1.03] active:scale-95 shadow-sm ${
                    student.status === 'present' ? 'border-emerald-500/30 bg-emerald-500/[0.04] hover:border-emerald-500/50' : 
                    student.status === 'absent' ? 'border-rose-500/30 bg-rose-500/[0.08] hover:border-rose-500/50' : 
                    'border-amber-500/30 bg-amber-500/[0.08] hover:border-amber-500/50'
                  } ${sealed ? 'opacity-75 pointer-events-none' : ''}`}
                >
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl text-lg font-bold font-mono border ${
                    student.status === 'present' ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.2)]' : 
                    student.status === 'absent' ? 'bg-rose-500/15 text-rose-400 border-rose-500/30 shadow-[0_0_15px_rgba(244,63,94,0.2)]' : 
                    'bg-amber-500/15 text-amber-400 border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
                  }`}>
                    {student.roll}
                  </div>
                  <div>
                    <p className="font-semibold text-xs tracking-tight text-white truncate max-w-[120px]">{student.name}</p>
                    <p className={`text-[10px] uppercase tracking-wider font-bold mt-1 ${
                      student.status === 'present' ? 'text-emerald-400' :
                      student.status === 'absent' ? 'text-rose-400' :
                      'text-amber-400'
                    }`}>
                      {student.status}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
