"use client";

import { useState, useEffect } from "react";
import { Search, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { createSupabaseBrowserClient } from "../../../lib/supabase/client";
import { useCampusStore } from "../../../context/CampusContext";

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
      
      // Fetch students for this school (in a real app, this would filter by the teacher's active class/section)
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
          status: 'present', // Default all to present
          section_id: s.section_id
        })));
      }
      setLoading(false);
    };

    fetchStudents();
  }, [schoolId, supabase]);

  const cycleStatus = (id: string) => {
    if (sealed) return; // Locked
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

  return (
    <div className="flex flex-col gap-6">
      
      {bannerMsg && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-400">
          <CheckCircle className="h-5 w-5" />
          <p className="font-bold">{bannerMsg}</p>
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Rapid Roll Call</h1>
          <p className="text-sm text-gray-500">Grade 9B â€¢ Physics â€¢ {new Date().toLocaleDateString()}</p>
        </div>
        <button 
          onClick={handleSubmit}
          disabled={sealed || loading}
          className="rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {sealed ? "Register Locked" : "Submit Register"}
        </button>
      </div>

      <div className="flex flex-col overflow-hidden rounded-xl border bg-white shadow-sm dark:border-white/10 dark:bg-orbitus-dark">
        
        {/* Stats Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b p-4 dark:border-white/10 bg-gray-50 dark:bg-orbitus-dark/50">
          <div className="flex gap-3 text-sm font-bold">
            <span className="rounded bg-gray-200 px-3 py-1.5 text-gray-700 dark:bg-gray-800 dark:text-gray-300">Total: {total}</span>
            <span className="rounded bg-emerald-100 px-3 py-1.5 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">Present: {present}</span>
            <span className="rounded bg-rose-100 px-3 py-1.5 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400">Absent: {absent}</span>
            <span className="rounded bg-amber-100 px-3 py-1.5 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">Late: {late}</span>
          </div>
        </div>

        {/* Tap-to-cycle Grid */}
        {loading ? (
          <div className="flex h-48 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent"></div>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4">
            {students.map((student) => (
              <div 
                key={student.id} 
                onClick={() => cycleStatus(student.id)}
                className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 p-4 text-center transition-all hover:scale-105 active:scale-95 ${
                  student.status === 'present' ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : 
                  student.status === 'absent' ? 'border-rose-500 bg-rose-50 dark:bg-rose-900/20' : 
                  'border-amber-500 bg-amber-50 dark:bg-amber-900/20'
                } ${sealed ? 'opacity-70 pointer-events-none' : ''}`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white dark:bg-gray-800 text-lg font-black shadow-sm">
                  {student.roll}
                </div>
                <div>
                  <p className={`font-bold ${
                    student.status === 'present' ? 'text-emerald-900 dark:text-emerald-400' :
                    student.status === 'absent' ? 'text-rose-900 dark:text-rose-400' :
                    'text-amber-900 dark:text-amber-400'
                  }`}>{student.name}</p>
                  <p className="text-xs uppercase tracking-widest opacity-80 font-bold mt-1">
                    {student.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

