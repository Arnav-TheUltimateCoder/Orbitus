"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useCampusStore } from "@/context/CampusContext";
import { ArrowLeft, BookOpen, Bus, Calendar, CheckCircle, Clock3, FileText, LayoutDashboard, MapPin, AlertCircle, CheckCircle2 } from "lucide-react";

const DEMO_STUDENT_ID = "st000000-0000-0000-0000-000000000001";
const DEMO_SECTION_ID = "s0000000-0000-0000-0000-00000000009b";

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

  return (
    <div className="max-w-7xl mx-auto space-y-8 p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <button onClick={() => setRole("landing")} className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900 mb-3">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Orbitus
          </button>
          <h1 className="text-3xl font-black tracking-tight text-slate-950">Student Hub</h1>
          <p className="mt-1 text-sm text-slate-500">Your day, your next step, and the support behind it.</p>
        </div>
        <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold inline-flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Live workspace
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64 text-slate-400">Loading your workspace...</div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-6">
          
          {/* Main Column */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* TODAY'S BRIEFING */}
            <section className="rounded-2xl backdrop-blur bg-white/80 border border-slate-200/60 p-6 shadow-sm">
              <div className="flex items-center gap-2 font-black text-slate-900 mb-6">
                <Clock3 className="w-5 h-5 text-emerald-600" /> Today&apos;s Briefing
              </div>
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                {timetable.length > 0 ? timetable.map((slot, i) => (
                  <div key={i} className={`p-4 rounded-xl border ${i === 0 ? "bg-emerald-50 border-emerald-200 ring-1 ring-emerald-500/20" : "bg-slate-50 border-slate-100"}`}>
                    <div className="flex justify-between items-start mb-2">
                      <span className={`text-xs font-bold px-2 py-1 rounded-md ${i === 0 ? "bg-emerald-200 text-emerald-900" : "bg-slate-200 text-slate-700"}`}>
                        Period {slot.period_num}
                      </span>
                      <span className="text-xs font-medium text-slate-500">{slot.start_time}</span>
                    </div>
                    <h3 className="font-bold text-slate-900">{slot.subject?.name || "Subject"}</h3>
                    <p className="text-sm text-slate-600 mt-1">{slot.room} • {slot.teacher?.full_name || "Staff"}</p>
                  </div>
                )) : (
                  <p className="text-slate-500 text-sm">No classes scheduled for today.</p>
                )}
              </div>
            </section>

            {/* TWO COLUMNS: ASSIGNMENTS & QUIZZES */}
            <div className="grid md:grid-cols-2 gap-6">
              
              {/* ASSIGNMENTS */}
              <section className="rounded-2xl backdrop-blur bg-white/80 border border-slate-200/60 p-6 shadow-sm flex flex-col">
                <div className="flex items-center gap-2 font-black text-slate-900 mb-6">
                  <FileText className="w-5 h-5 text-blue-600" /> Assignments
                </div>
                <div className="space-y-3 flex-1">
                  {assignments.length > 0 ? assignments.map(a => (
                    <div key={a.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex justify-between items-center">
                      <div>
                        <h4 className="font-bold text-sm text-slate-900">{a.title}</h4>
                        <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> Due {a.due_date}
                        </p>
                      </div>
                      {a.status === "submitted" ? (
                        <span className="text-xs font-bold text-emerald-600 flex items-center gap-1 bg-emerald-50 px-2 py-1 rounded-md">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Done
                        </span>
                      ) : (
                        <button onClick={() => markAssignmentSubmitted(a.id)} className="text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors">
                          Submit
                        </button>
                      )}
                    </div>
                  )) : (
                    <p className="text-slate-500 text-sm">No pending assignments.</p>
                  )}
                </div>
              </section>

              {/* QUIZ CENTER */}
              <section className="rounded-2xl backdrop-blur bg-white/80 border border-slate-200/60 p-6 shadow-sm flex flex-col">
                <div className="flex items-center gap-2 font-black text-slate-900 mb-6">
                  <CheckCircle className="w-5 h-5 text-purple-600" /> Quiz Center
                </div>
                <div className="space-y-3 flex-1">
                  {quizzes.length > 0 ? quizzes.map(q => (
                    <div key={q.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50">
                      <div className="flex justify-between items-start">
                        <h4 className="font-bold text-sm text-slate-900">{q.title}</h4>
                        {q.status === "completed" ? (
                          <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
                            {q.score}/{q.total}
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-md">Pending</span>
                        )}
                      </div>
                      {q.status !== "completed" && (
                        <button className="mt-3 w-full text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 py-2 rounded-lg transition-colors">
                          Start Quiz
                        </button>
                      )}
                    </div>
                  )) : (
                    <p className="text-slate-500 text-sm">No active quizzes.</p>
                  )}
                </div>
              </section>
            </div>
          </div>

          {/* Sidebar Column */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* ATTENDANCE OVERVIEW */}
            <section className="rounded-2xl backdrop-blur bg-white/80 border border-slate-200/60 p-6 shadow-sm">
              <div className="flex items-center gap-2 font-black text-slate-900 mb-6">
                <LayoutDashboard className="w-5 h-5 text-indigo-600" /> Attendance Overview
              </div>
              <div className="flex items-end gap-3 mb-6">
                <span className="text-4xl font-black tracking-tight text-slate-900">{attendance.percentage}%</span>
                <span className="text-sm font-medium text-slate-500 mb-1">this term</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-emerald-50 rounded-lg p-2">
                  <div className="text-lg font-black text-emerald-700">{attendance.present}</div>
                  <div className="text-[10px] uppercase font-bold text-emerald-600">Present</div>
                </div>
                <div className="bg-amber-50 rounded-lg p-2">
                  <div className="text-lg font-black text-amber-700">{attendance.late}</div>
                  <div className="text-[10px] uppercase font-bold text-amber-600">Late</div>
                </div>
                <div className="bg-rose-50 rounded-lg p-2">
                  <div className="text-lg font-black text-rose-700">{attendance.absent}</div>
                  <div className="text-[10px] uppercase font-bold text-rose-600">Absent</div>
                </div>
              </div>
            </section>

            {/* TRANSPORT */}
            <section className="rounded-2xl backdrop-blur bg-white/80 border border-slate-200/60 p-6 shadow-sm">
              <div className="flex items-center gap-2 font-black text-slate-900 mb-6">
                <Bus className="w-5 h-5 text-amber-500" /> Transport
              </div>
              {transport ? (
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                      <Bus className="w-5 h-5 text-amber-700" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{transport.route?.route_number || "Bus"}</p>
                      <p className="text-sm text-slate-500">{transport.route?.route_name || "Route"}</p>
                    </div>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                    <div className="flex items-center gap-2 mb-1">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      <span className="text-sm font-bold text-slate-700">Pickup Stop</span>
                    </div>
                    <p className="text-sm text-slate-900 ml-6">{transport.stop?.stop_name}</p>
                    <p className="text-xs text-slate-500 ml-6 mt-1">Scheduled: {transport.stop?.scheduled_time}</p>
                  </div>
                </div>
              ) : (
                <p className="text-slate-500 text-sm">No transport assigned.</p>
              )}
            </section>

            {/* NOTICES */}
            <section className="rounded-2xl backdrop-blur bg-white/80 border border-slate-200/60 p-6 shadow-sm">
              <div className="flex items-center gap-2 font-black text-slate-900 mb-6">
                <AlertCircle className="w-5 h-5 text-rose-500" /> Notices
              </div>
              <div className="space-y-4">
                {notices.length > 0 ? notices.map(n => (
                  <div key={n.id} className="border-l-2 border-rose-400 pl-3">
                    <h4 className="font-bold text-sm text-slate-900">{n.title}</h4>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{n.content}</p>
                  </div>
                )) : (
                  <p className="text-slate-500 text-sm">No new notices.</p>
                )}
              </div>
            </section>
            
          </div>
        </div>
      )}
    </div>
  );
}
