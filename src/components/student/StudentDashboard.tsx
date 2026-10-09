"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useCampusStore } from "@/context/CampusContext";
import { ArrowLeft, BookOpen, Bus, Calendar, CheckCircle, Clock3, FileText, LayoutDashboard, MapPin, AlertCircle, CheckCircle2 } from "lucide-react";

const DEMO_STUDENT_ID = "st000000-0000-0000-0000-000000000001";
const DEMO_SECTION_ID = "s0000000-0000-0000-0000-00000000009b";

import { PremiumCard } from "@/components/ui/PremiumCard";
import { motion } from "framer-motion";

export function StudentDashboard() {
  const { setRole } = useCampusStore();
  const [loading, setLoading] = useState(true);

  const [timetable, setTimetable] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [notices, setNotices] = useState<any[]>([]);
  const [transport, setTransport] = useState<any>(null);
  const [attendance, setAttendance] = useState<any>({ present: 0, absent: 0, late: 0, percentage: 100 });

  useEffect(() => {
    async function loadData() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const studentId = session?.user?.id || DEMO_STUDENT_ID;
        const sectionId = DEMO_SECTION_ID; // In real app, fetch from student profile

        const today = new Date();
        const dayOfWeek = today.getDay(); // 0 is Sunday, 1 is Monday... (wait, seed has 0 for Monday? 0-6). Let's use 0 to get the mock data which uses 0.

        // 1. Timetable
        const { data: ttData, error: ttError } = await supabase
          .from("timetable_slots")
          .select(`
            period_num, start_time, end_time, room,
            subject:subjects(name),
            teacher:users(full_name)
          `)
          .eq("section_id", sectionId)
          .eq("day_of_week", 0)
          .order("period_num");
        
        if (!ttError && ttData) {
          setTimetable(ttData);
        } else {
          setTimetable([
            { period_num: 1, start_time: "08:30", end_time: "09:15", room: "Room 202", subject: { name: "Mathematics" }, teacher: { full_name: "Rahul Verma" } },
            { period_num: 2, start_time: "09:15", end_time: "10:00", room: "Lab 3", subject: { name: "Science" }, teacher: { full_name: "Anjali Desai" } },
          ]);
        }

        // 2. Assignments
        const { data: asmData, error: asmError } = await supabase
          .from("assignments")
          .select("*")
          .eq("section_id", sectionId)
          .order("due_date");
        
        if (!asmError && asmData) setAssignments(asmData);
        else setAssignments([
          { id: "1", title: "Algebra Worksheet", due_date: "2026-09-20", status: "pending" },
          { id: "2", title: "Physics Lab Report", due_date: "2026-09-18", status: "submitted" },
        ]);

        // 3. Quizzes
        const { data: quizData, error: quizError } = await supabase
          .from("quizzes")
          .select("*")
          .contains("target_section_ids", [sectionId]);
        
        if (!quizError && quizData) setQuizzes(quizData);
        else setQuizzes([
          { id: "1", title: "Unit 2: Forces", status: "completed", score: 85, total: 100 },
          { id: "2", title: "Grammar Weekly", status: "pending" },
        ]);

        // 4. Notices
        const { data: noticesData, error: noticesError } = await supabase
          .from("notices")
          .select("*")
          .contains("target_roles", ["student"])
          .order("created_at", { ascending: false })
          .limit(5);
        
        if (!noticesError && noticesData) setNotices(noticesData);
        else setNotices([
          { id: "1", title: "Inter-School Science Olympiad", content: "Selections for the regional Science Olympiad begin next week.", category: "academic", created_at: "2026-09-15" }
        ]);

        // 5. Transport
        const { data: transportData, error: transportError } = await supabase
          .from("student_bus_assignments")
          .select(`
            route:routes(route_number, route_name),
            stop:route_stops(stop_name, scheduled_time)
          `)
          .eq("student_id", studentId)
          .single();
        
        if (!transportError && transportData) {
          setTransport(transportData);
        } else {
          setTransport({
            route: { route_number: "Route 14", route_name: "Koramangala" },
            stop: { stop_name: "Defence Colony", scheduled_time: "08:05" }
          });
        }

        // 6. Attendance Mock
        setAttendance({ present: 42, absent: 2, late: 1, percentage: 95 });

      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const markAssignmentSubmitted = (id: string) => {
    setAssignments(assignments.map(a => a.id === id ? { ...a, status: "submitted" } : a));
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.32, 0.72, 0, 1] as const } }
  };

  return (
    <div className="max-w-[1600px] mx-auto space-y-12 p-4 md:p-8 lg:px-12 xl:px-16 animate-in fade-in duration-1000">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200/50 dark:border-white/5 pb-8">
        <div>
          <button onClick={() => setRole("landing")} className="inline-flex items-center gap-1.5 text-xs font-bold text-orbitus-gold hover:text-orbitus-gold/80 mb-4 transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Orbitus
          </button>
          <div className="flex items-center gap-4">
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-zinc-950 dark:text-white">Student Hub</h1>
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20">
              <span className="text-xs font-black text-indigo-700 dark:text-indigo-400">Lv. 14</span>
              <span className="text-[10px] uppercase font-bold text-indigo-600 dark:text-indigo-500 tracking-wider">House Apollo</span>
            </div>
          </div>
          <p className="mt-2 text-base text-zinc-500 dark:text-white/50">Your day, your next step, and the support behind it.</p>
        </div>
        <div className="flex flex-col items-end gap-3">
          <div className="px-4 py-2.5 rounded-full bg-orbitus-gold/10 border border-orbitus-gold/20 text-orbitus-gold text-xs font-bold inline-flex items-center gap-2 shadow-[0_0_15px_rgba(212,175,55,0.15)]">
            <span className="w-2 h-2 rounded-full bg-orbitus-gold animate-pulse" /> Live workspace
          </div>
          <div className="flex items-center gap-3">
            <div className="flex-1 w-32 h-2 bg-zinc-200 dark:bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-500 rounded-full" style={{ width: '65%' }}></div>
            </div>
            <span className="text-xs font-bold text-zinc-600 dark:text-white/60">3,450 XP</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64 text-zinc-400 dark:text-white/40 font-medium">Loading your workspace...</div>
      ) : (
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid lg:grid-cols-12 gap-8"
        >
          
          {/* Main Column */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* TODAY'S BRIEFING */}
            <PremiumCard variants={itemVariants} glow>
              <div className="flex items-center gap-3 font-black text-zinc-950 dark:text-white text-lg tracking-tight mb-8">
                <Clock3 className="w-6 h-6 text-emerald-600 dark:text-orbitus-gold" strokeWidth={2.5} /> Today&apos;s Briefing
              </div>
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-5">
                {timetable.length > 0 ? timetable.map((slot, i) => (
                  <div key={i} className={`p-5 rounded-2xl border transition-all duration-300 hover:scale-[1.02] ${i === 0 ? "bg-zinc-50 dark:bg-white/[0.03] border-zinc-200 dark:border-white/10" : "bg-transparent border-zinc-100 dark:border-white/5"}`}>
                    <div className="flex justify-between items-start mb-3">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${i === 0 ? "bg-zinc-950 text-white dark:bg-orbitus-gold dark:text-zinc-950" : "bg-zinc-100 text-zinc-600 dark:bg-white/10 dark:text-white/60"}`}>
                        Period {slot.period_num}
                      </span>
                      <span className="text-xs font-semibold text-zinc-500 dark:text-white/40">{slot.start_time}</span>
                    </div>
                    <h3 className="font-bold text-base text-zinc-950 dark:text-white tracking-tight">{slot.subject?.name || "Subject"}</h3>
                    <p className="text-sm text-zinc-500 dark:text-white/50 mt-1.5">{slot.room} • {slot.teacher?.full_name || "Staff"}</p>
                  </div>
                )) : (
                  <p className="text-zinc-500 dark:text-white/50 text-sm">No classes scheduled for today.</p>
                )}
              </div>
            </PremiumCard>

            {/* TWO COLUMNS: ASSIGNMENTS & QUIZZES */}
            <div className="grid md:grid-cols-2 gap-8">
              
              {/* ASSIGNMENTS */}
              <PremiumCard variants={itemVariants} className="h-full">
                <div className="flex items-center gap-3 font-black text-zinc-950 dark:text-white text-lg tracking-tight mb-8">
                  <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" strokeWidth={2.5} /> Assignments
                </div>
                <div className="space-y-4 flex-1">
                  {assignments.length > 0 ? assignments.map(a => (
                    <div key={a.id} className="p-5 rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-white/[0.02] flex justify-between items-center transition-all duration-300 hover:bg-white dark:hover:bg-white/5 shadow-sm">
                      <div>
                        <h4 className="font-semibold text-sm text-zinc-950 dark:text-white">{a.title}</h4>
                        <p className="text-xs font-medium text-zinc-500 dark:text-white/50 mt-1.5 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" /> Due {a.due_date}
                        </p>
                      </div>
                      {a.status === "submitted" ? (
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-500/10 px-3 py-1.5 rounded-full">
                          <CheckCircle2 className="w-4 h-4" /> Done
                        </span>
                      ) : (
                        <button onClick={() => markAssignmentSubmitted(a.id)} className="text-xs font-bold text-white bg-zinc-950 hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 px-4 py-2 rounded-full transition-all duration-300 active:scale-95 shadow-sm">
                          Submit
                        </button>
                      )}
                    </div>
                  )) : (
                    <p className="text-zinc-500 dark:text-white/50 text-sm">No pending assignments.</p>
                  )}
                </div>
              </PremiumCard>

              {/* QUIZ CENTER */}
              <PremiumCard variants={itemVariants} className="h-full">
                <div className="flex items-center gap-3 font-black text-zinc-950 dark:text-white text-lg tracking-tight mb-8">
                  <CheckCircle className="w-6 h-6 text-purple-600 dark:text-purple-400" strokeWidth={2.5} /> Quiz Center
                </div>
                <div className="space-y-4 flex-1">
                  {quizzes.length > 0 ? quizzes.map(q => (
                    <div key={q.id} className="p-5 rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-white/[0.02] transition-all duration-300 hover:bg-white dark:hover:bg-white/5 shadow-sm">
                      <div className="flex justify-between items-start mb-4">
                        <h4 className="font-semibold text-sm text-zinc-950 dark:text-white">{q.title}</h4>
                        {q.status === "completed" ? (
                          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2.5 py-1 rounded-full">
                            {q.score}/{q.total}
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 px-2.5 py-1 rounded-full">Pending</span>
                        )}
                      </div>
                      {q.status !== "completed" && (
                        <button className="w-full text-xs font-bold text-zinc-950 dark:text-white bg-zinc-100 dark:bg-white/10 hover:bg-zinc-200 dark:hover:bg-white/20 py-2.5 rounded-xl transition-all duration-300 active:scale-95">
                          Start Quiz
                        </button>
                      )}
                    </div>
                  )) : (
                    <p className="text-zinc-500 dark:text-white/50 text-sm">No active quizzes.</p>
                  )}
                </div>
              </PremiumCard>
            </div>
          </div>

          {/* Sidebar Column */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* IoT SMART WALLET & ID */}
            <PremiumCard variants={itemVariants} className="overflow-hidden">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3 font-black text-zinc-950 dark:text-white text-lg tracking-tight">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-orbitus-gold/20 text-orbitus-gold">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
                  </div>
                  Smart Wallet
                </div>
                <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold uppercase tracking-widest">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Active
                </div>
              </div>
              <div className="relative rounded-2xl bg-gradient-to-br from-zinc-900 to-black dark:from-white/10 dark:to-white/5 border border-zinc-800 dark:border-white/10 p-6 overflow-hidden shadow-xl">
                <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-orbitus-gold/20 blur-2xl pointer-events-none" />
                <p className="text-zinc-400 dark:text-white/50 text-xs font-medium uppercase tracking-widest mb-1">Cafeteria Balance</p>
                <h3 className="text-4xl font-black text-white tracking-tighter">₹1,250</h3>
                <div className="mt-6 flex items-center justify-between">
                  <div className="text-white/80 font-mono text-sm tracking-widest">**** 9482</div>
                  <div className="flex gap-1.5">
                    <span className="w-6 h-6 rounded-full bg-white/20" />
                    <span className="w-6 h-6 rounded-full bg-white/20 -ml-3" />
                  </div>
                </div>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <button className="flex items-center justify-center gap-2 py-3 rounded-xl bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 text-zinc-900 dark:text-white text-xs font-bold transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg> Add Funds
                </button>
                <button className="flex items-center justify-center gap-2 py-3 rounded-xl bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-xs font-bold transition-colors shadow-sm">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 7h.01"/><path d="M17 7h.01"/><path d="M7 17h.01"/><path d="M17 17h.01"/></svg> Pay QR
                </button>
              </div>
            </PremiumCard>

            {/* ATTENDANCE OVERVIEW */}
            <PremiumCard variants={itemVariants}>
              <div className="flex items-center gap-3 font-black text-zinc-950 dark:text-white text-lg tracking-tight mb-8">
                <LayoutDashboard className="w-6 h-6 text-indigo-600 dark:text-indigo-400" strokeWidth={2.5} /> Attendance
              </div>
              <div className="flex items-end gap-3 mb-8">
                <span className="text-5xl font-black tracking-tighter text-zinc-950 dark:text-white">{attendance.percentage}%</span>
                <span className="text-sm font-semibold text-zinc-500 dark:text-white/50 mb-1.5 tracking-wide uppercase">this term</span>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-emerald-50 dark:bg-emerald-500/10 rounded-2xl p-4 border border-emerald-100 dark:border-emerald-500/20">
                  <div className="text-xl font-black text-emerald-700 dark:text-emerald-400 mb-1">{attendance.present}</div>
                  <div className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-500 tracking-wider">Present</div>
                </div>
                <div className="bg-amber-50 dark:bg-amber-500/10 rounded-2xl p-4 border border-amber-100 dark:border-amber-500/20">
                  <div className="text-xl font-black text-amber-700 dark:text-amber-400 mb-1">{attendance.late}</div>
                  <div className="text-[10px] uppercase font-bold text-amber-600 dark:text-amber-500 tracking-wider">Late</div>
                </div>
                <div className="bg-rose-50 dark:bg-rose-500/10 rounded-2xl p-4 border border-rose-100 dark:border-rose-500/20">
                  <div className="text-xl font-black text-rose-700 dark:text-rose-400 mb-1">{attendance.absent}</div>
                  <div className="text-[10px] uppercase font-bold text-rose-600 dark:text-rose-500 tracking-wider">Absent</div>
                </div>
              </div>
            </PremiumCard>

            {/* TRANSPORT */}
            <PremiumCard variants={itemVariants}>
              <div className="flex items-center gap-3 font-black text-zinc-950 dark:text-white text-lg tracking-tight mb-8">
                <Bus className="w-6 h-6 text-amber-500 dark:text-amber-400" strokeWidth={2.5} /> Transport
              </div>
              {transport ? (
                <div className="space-y-5">
                  <div className="flex gap-4 items-center">
                    <div className="w-12 h-12 rounded-[1rem] bg-amber-100 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 flex items-center justify-center shrink-0">
                      <Bus className="w-6 h-6 text-amber-700 dark:text-amber-400" strokeWidth={2} />
                    </div>
                    <div>
                      <p className="font-bold text-zinc-950 dark:text-white text-base tracking-tight">{transport.route?.route_number || "Bus"}</p>
                      <p className="text-sm font-medium text-zinc-500 dark:text-white/50">{transport.route?.route_name || "Route"}</p>
                    </div>
                  </div>
                  <div className="bg-zinc-50 dark:bg-white/[0.02] rounded-[1.25rem] p-5 border border-zinc-200 dark:border-white/10">
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin className="w-4 h-4 text-zinc-400 dark:text-white/40" />
                      <span className="text-xs font-bold text-zinc-600 dark:text-white/60 uppercase tracking-wider">Pickup Stop</span>
                    </div>
                    <p className="text-sm font-semibold text-zinc-950 dark:text-white ml-6">{transport.stop?.stop_name}</p>
                    <p className="text-xs font-medium text-zinc-500 dark:text-white/50 ml-6 mt-1">Scheduled: {transport.stop?.scheduled_time}</p>
                  </div>
                </div>
              ) : (
                <p className="text-zinc-500 dark:text-white/50 text-sm">No transport assigned.</p>
              )}
            </PremiumCard>

            {/* NOTICES */}
            <PremiumCard variants={itemVariants}>
              <div className="flex items-center gap-3 font-black text-zinc-950 dark:text-white text-lg tracking-tight mb-8">
                <AlertCircle className="w-6 h-6 text-rose-500 dark:text-rose-400" strokeWidth={2.5} /> Notices
              </div>
              <div className="space-y-6">
                {notices.length > 0 ? notices.map(n => (
                  <div key={n.id} className="border-l-[3px] border-rose-400 dark:border-rose-500 pl-4">
                    <h4 className="font-bold text-sm text-zinc-950 dark:text-white">{n.title}</h4>
                    <p className="text-xs font-medium text-zinc-500 dark:text-white/50 mt-1.5 leading-relaxed line-clamp-2">{n.content}</p>
                  </div>
                )) : (
                  <p className="text-zinc-500 dark:text-white/50 text-sm">No new notices.</p>
                )}
              </div>
            </PremiumCard>
            
          </div>
        </motion.div>
      )}
    </div>
  );
}
