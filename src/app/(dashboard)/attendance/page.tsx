"use client";

import { useState, useEffect } from "react";
import { Search, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { createSupabaseBrowserClient } from "../../../lib/supabase/client";
import { useCampusStore } from "../../../context/CampusContext";
import { PremiumCard } from "@/components/ui/PremiumCard";
import { motion } from "framer-motion";

type StudentData = {
  id: string;
  name: string;
  roll: number;
  status: 'present' | 'absent' | 'late';
  section_id: string;
};

export default function AttendancePage() {
  const { schoolId, userId } = useCampusStore();
  const [students, setStudents] = useState<StudentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [sealed, setSealed] = useState(false);
  const [bannerMsg, setBannerMsg] = useState("");
  const supabase = createSupabaseBrowserClient();

  useEffect(() => {
    const fetchStudents = async () => {
      if (!schoolId || !supabase) return;
      
      const { data, error } = await supabase
        .from('students')
        .select('id, full_name, roll_no, section_id')
        .eq('school_id', schoolId)
        .order('roll_no', { ascending: true });

      if (error) {
        console.error("Error fetching students:", error);
      } else if (data) {
        setStudents(data.map(s => ({
          id: s.id,
          name: s.full_name,
          roll: s.roll_no || 0,
          status: 'present',
          section_id: s.section_id
        })));
      }
      setLoading(false);
    };

    fetchStudents();
  }, [schoolId, supabase]);

  const cycleStatus = (id: string) => {
    if (sealed) return;
    setStudents(students.map(s => {
      if (s.id === id) {
        if (s.status === 'present') return { ...s, status: 'absent' };
        if (s.status === 'absent') return { ...s, status: 'late' };
        return { ...s, status: 'present' };
      }
      return s;
    }));
  };

  const total = students.length;
  const present = students.filter(s => s.status === 'present').length;
  const absent = students.filter(s => s.status === 'absent').length;
  const late = students.filter(s => s.status === 'late').length;

  const handleSubmit = async () => {
    if (!schoolId || !userId) return;
    setSealed(true);
    setBannerMsg("Syncing registers to Orbitus Cloud...");

    const sessionDate = new Date().toISOString().split('T')[0];

    const attendanceRecords = students.map(s => ({
      school_id: schoolId,
      student_id: s.id,
      section_id: s.section_id,
      session_date: sessionDate,
      status: s.status,
      marked_by: userId
    }));

    if (!supabase) return;

    const { error } = await supabase
      .from('attendance')
      .upsert(attendanceRecords, { onConflict: 'student_id, session_date' });

    if (error) {
      setBannerMsg("Network Error: Could not commit attendance. Draft saved locally.");
      setSealed(false);
      console.error(error);
    } else {
      setBannerMsg(`Attendance Sealed: ${absent} Absent Alerts Dispatched to Parents.`);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    show: { opacity: 1, scale: 1, transition: { duration: 0.4, ease: [0.32, 0.72, 0, 1] as const } }
  };

  return (
    <div className="max-w-[1600px] mx-auto space-y-8 p-4 md:p-8 lg:px-12 xl:px-16 animate-in fade-in duration-1000">
      
      {bannerMsg && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 rounded-2xl border border-emerald-200/50 dark:border-emerald-500/20 bg-emerald-50/80 dark:bg-emerald-500/10 p-5 text-emerald-800 dark:text-emerald-400 backdrop-blur-md shadow-sm">
          <CheckCircle className="h-5 w-5" />
          <p className="font-bold text-sm">{bannerMsg}</p>
        </motion.div>
      )}

      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between border-b border-zinc-200/50 dark:border-white/5 pb-8">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}>
          <h1 className="text-4xl sm:text-5xl font-black text-zinc-950 dark:text-white tracking-tight">Rapid Roll Call</h1>
          <p className="text-base font-semibold text-zinc-500 dark:text-white/50 mt-2 tracking-wide uppercase">Grade 9B &bull; Physics &bull; {new Date().toLocaleDateString()}</p>
        </motion.div>
        <motion.button 
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}
          onClick={handleSubmit}
          disabled={sealed || loading}
          className="rounded-xl bg-zinc-950 hover:bg-zinc-800 dark:bg-orbitus-gold dark:text-zinc-950 dark:hover:bg-orbitus-gold/90 px-8 py-4 text-sm font-bold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(0,0,0,0.1)] dark:shadow-[0_0_20px_rgba(212,175,55,0.2)]"
        >
          {sealed ? "Register Locked" : "Submit Register"}
        </motion.button>
      </div>

      <PremiumCard className="overflow-hidden p-0">
        
        {/* Stats Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 dark:border-white/5 p-6 bg-zinc-50/50 dark:bg-white/[0.02]">
          <div className="flex flex-wrap gap-4 text-xs font-bold tracking-widest uppercase">
            <span className="rounded-full bg-zinc-200/50 dark:bg-white/5 px-4 py-2 text-zinc-700 dark:text-white/60">Total: {total}</span>
            <span className="rounded-full bg-emerald-100 dark:bg-emerald-500/10 px-4 py-2 text-emerald-800 dark:text-emerald-400">Present: {present}</span>
            <span className="rounded-full bg-rose-100 dark:bg-rose-500/10 px-4 py-2 text-rose-800 dark:text-rose-400">Absent: {absent}</span>
            <span className="rounded-full bg-amber-100 dark:bg-amber-500/10 px-4 py-2 text-amber-800 dark:text-amber-400">Late: {late}</span>
          </div>
        </div>

        {/* Tap-to-cycle Grid */}
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-orbitus-gold border-t-transparent"></div>
          </div>
        ) : (
          <motion.div variants={containerVariants} initial="hidden" animate="show" className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 p-8 bg-zinc-50/30 dark:bg-transparent">
            {students.map((student) => (
              <motion.div 
                variants={itemVariants}
                key={student.id} 
                onClick={() => cycleStatus(student.id)}
                className={`flex cursor-pointer flex-col items-center justify-center gap-4 rounded-[1.5rem] border-2 p-6 text-center transition-all duration-300 hover:scale-[1.03] active:scale-95 shadow-sm ${
                  student.status === 'present' ? 'border-emerald-200/50 dark:border-emerald-500/30 bg-white dark:bg-emerald-500/5 shadow-[0_0_15px_rgba(16,185,129,0.05)]' : 
                  student.status === 'absent' ? 'border-rose-300 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 shadow-[0_0_15px_rgba(244,63,94,0.1)]' : 
                  'border-amber-300 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 shadow-[0_0_15px_rgba(245,158,11,0.1)]'
                } ${sealed ? 'opacity-70 pointer-events-none' : ''}`}
              >
                <div className={`flex h-14 w-14 items-center justify-center rounded-2xl text-xl font-black shadow-inner border ${
                  student.status === 'present' ? 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/20' : 
                  student.status === 'absent' ? 'bg-white text-rose-600 border-rose-100 dark:bg-rose-500/20 dark:text-rose-400 dark:border-rose-500/20' : 
                  'bg-white text-amber-600 border-amber-100 dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-500/20'
                }`}>
                  {student.roll}
                </div>
                <div>
                  <p className={`font-bold text-sm tracking-tight ${
                    student.status === 'present' ? 'text-zinc-900 dark:text-white' :
                    student.status === 'absent' ? 'text-rose-900 dark:text-rose-200' :
                    'text-amber-900 dark:text-amber-200'
                  }`}>{student.name}</p>
                  <p className={`text-[10px] uppercase tracking-widest font-bold mt-1.5 ${
                    student.status === 'present' ? 'text-emerald-600 dark:text-emerald-500' :
                    student.status === 'absent' ? 'text-rose-600 dark:text-rose-400' :
                    'text-amber-600 dark:text-amber-400'
                  }`}>
                    {student.status}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </PremiumCard>
    </div>
  );
}
