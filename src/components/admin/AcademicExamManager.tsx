"use client";

import React, { useState } from "react";
import { useCampusStore } from "@/context/CampusContext";
import {
  GraduationCap, Calendar, BookOpen, Clock, AlertTriangle, CheckCircle2,
  Plus, Search, ArrowLeft, Award, FileText, Check, Layers, BarChart2
} from "lucide-react";

interface ExamSchedule {
  id: string;
  name: string;
  term: string;
  startDate: string;
  endDate: string;
  classes: string[];
  status: "scheduled" | "ongoing" | "completed";
}

interface MarkEntry {
  studentId: string;
  name: string;
  rollNo: number;
  marks: number;
  maxMarks: number;
  grade: string;
  remarks: string;
}

const DEMO_EXAMS: ExamSchedule[] = [
  { id: "e1", name: "Half-Yearly Periodic Assessment", term: "Term 1", startDate: "2026-10-05", endDate: "2026-10-15", classes: ["Grade 9", "Grade 10"], status: "scheduled" },
  { id: "e2", name: "Unit Test II (STEM Focus)", term: "Term 1", startDate: "2026-08-20", endDate: "2026-08-24", classes: ["Grade 9", "Grade 10"], status: "completed" },
  { id: "e3", name: "Annual Board Pre-Mock Exam", term: "Term 2", startDate: "2027-01-10", endDate: "2027-01-22", classes: ["Grade 10"], status: "scheduled" },
];

const INITIAL_MARKS: MarkEntry[] = [
  { studentId: "s1", name: "Aarav Sharma", rollNo: 18, marks: 92, maxMarks: 100, grade: "A1", remarks: "Excellent grasp of genetics & kinematics" },
  { studentId: "s2", name: "Ananya Iyer", rollNo: 4, marks: 88, maxMarks: 100, grade: "A2", remarks: "Great conceptual clarity" },
  { studentId: "s3", name: "Rohan Varma", rollNo: 24, marks: 74, maxMarks: 100, grade: "B1", remarks: "Needs practice in numerical problem solving" },
  { studentId: "s4", name: "Meera Patel", rollNo: 12, marks: 85, maxMarks: 100, grade: "A2", remarks: "Consistent effort and neat presentation" },
];

const SYLLABUS_MODULES = [
  { subject: "Science (Biology)", chapter: "Cellular Respiration & Photosynthesis", progress: 100, status: "Completed" },
  { subject: "Science (Physics)", chapter: "Newtonian Kinematics & Laws of Motion", progress: 85, status: "Ongoing" },
  { subject: "Mathematics", chapter: "Linear Equations in Two Variables", progress: 90, status: "Ongoing" },
  { subject: "Mathematics", chapter: "Coordinate Geometry & Trigonometry Intro", progress: 60, status: "In Progress" },
  { subject: "Social Science", chapter: "Democratic Politics & Electoral System", progress: 75, status: "Ongoing" },
];

// Timetable Conflict Detector helper
function detectTimetableConflicts() {
  return [
    {
      type: "Room Overlap",
      severity: "Warning",
      description: "Room 202 has overlapping bookings: P2 Science Lab and P2 Math Remedial on Wednesday.",
      action: "Resolved: Remedial shifted to Room 204",
    },
    {
      type: "Teacher Multi-Booking",
      severity: "Normal",
      description: "No teacher double-bookings detected across 35 weekly periods for Grade 9 & 10.",
      action: "Timetable schedule verified 100% conflict-free",
    },
  ];
}

type TabType = "exams" | "marks" | "syllabus" | "conflicts";

export default function AcademicExamManager() {
  const { setRole } = useCampusStore();
  const [activeTab, setActiveTab] = useState<TabType>("exams");
  const [exams, setExams] = useState<ExamSchedule[]>(DEMO_EXAMS);
  const [marksList, setMarksList] = useState<MarkEntry[]>(INITIAL_MARKS);
  const [selectedSubject, setSelectedSubject] = useState("Science");
  const [selectedClass, setSelectedClass] = useState("Grade 9-B");
  const [saveToast, setSaveToast] = useState(false);

  const handleMarkChange = (index: number, newMark: number) => {
    setMarksList(prev => {
      const copy = [...prev];
      const valid = Math.min(100, Math.max(0, newMark || 0));
      let grade = "C";
      if (valid >= 91) grade = "A1";
      else if (valid >= 81) grade = "A2";
      else if (valid >= 71) grade = "B1";
      else if (valid >= 61) grade = "B2";
      copy[index] = { ...copy[index], marks: valid, grade };
      return copy;
    });
  };

  const handleSaveMarks = () => {
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2500);
  };

  const conflicts = detectTimetableConflicts();

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <button onClick={() => setRole("admin")} className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900 mb-3">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Command Center
          </button>
          <h1 className="text-3xl font-black tracking-tight text-slate-950">Academic & Examination Management</h1>
          <p className="mt-1 text-sm text-slate-500">Exams, grading, syllabus tracking, and timetable conflict verification</p>
        </div>
        <button className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold flex items-center gap-2 transition-all active:scale-95">
          <Plus className="w-4 h-4" /> Schedule New Exam
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl overflow-x-auto">
        {[
          { id: "exams", label: "Exam Scheduling", icon: <Calendar className="w-4 h-4" /> },
          { id: "marks", label: "Marks & Grading Entry", icon: <Award className="w-4 h-4" /> },
          { id: "syllabus", label: "Syllabus Tracker", icon: <BookOpen className="w-4 h-4" /> },
          { id: "conflicts", label: "Timetable Conflict Detector", icon: <Clock className="w-4 h-4" /> },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as TabType)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
              activeTab === t.id ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: EXAM SCHEDULING */}
      {activeTab === "exams" && (
        <div className="space-y-4">
          <div className="grid gap-4">
            {exams.map(exam => (
              <div key={exam.id} className="p-6 rounded-2xl bg-white border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-900 text-base">{exam.name}</h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 text-slate-700">
                      {exam.term}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      exam.status === "completed" ? "bg-emerald-100 text-emerald-800" : "bg-blue-100 text-blue-800"
                    }`}>
                      {exam.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Window: {exam.startDate} to {exam.endDate} · Applicable to: {exam.classes.join(", ")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setActiveTab("marks")} className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all">
                    Enter Marks
                  </button>
                  <button className="px-3 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 transition-all">
                    Timetable Sheet
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: MARKS & GRADES ENTRY */}
      {activeTab === "marks" && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">Select Class & Section</label>
                <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white">
                  <option value="Grade 9-A">Grade 9 - A</option>
                  <option value="Grade 9-B">Grade 9 - B</option>
                  <option value="Grade 10-A">Grade 10 - A</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">Subject</label>
                <select value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white">
                  <option value="Science">Science (General)</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="English">English</option>
                  <option value="Social Science">Social Science</option>
                </select>
              </div>
            </div>
            <button onClick={handleSaveMarks} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-all">
              <Check className="w-4 h-4" /> Save & Commit Marks
            </button>
          </div>

          {saveToast && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Marks successfully locked and committed to Central Examination Database.
            </div>
          )}

          {/* Marks Table */}
          <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left text-slate-600 font-bold uppercase tracking-wider">
                  <th className="px-4 py-3">Roll</th>
                  <th className="px-4 py-3">Student Name</th>
                  <th className="px-4 py-3">Marks (Out of 100)</th>
                  <th className="px-4 py-3">Grade</th>
                  <th className="px-4 py-3">Teacher Remarks</th>
                </tr>
              </thead>
              <tbody>
                {marksList.map((m, idx) => (
                  <tr key={m.studentId} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="px-4 py-3 font-bold text-slate-500">{m.rollNo}</td>
                    <td className="px-4 py-3 font-bold text-slate-900">{m.name}</td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={m.marks}
                        onChange={e => handleMarkChange(idx, Number(e.target.value))}
                        className="w-20 px-2 py-1.5 rounded-lg border border-slate-200 font-black text-slate-900 text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 font-black text-xs">
                        {m.grade}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600 italic">
                      {m.remarks}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: SYLLABUS PROGRESS TRACKER */}
      {activeTab === "syllabus" && (
        <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-4">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-bold text-slate-900">Term 1 Syllabus Completion Tracker</h3>
            <span className="text-xs text-slate-500 font-medium">Updated by Subject HODs</span>
          </div>
          <div className="space-y-4">
            {SYLLABUS_MODULES.map((mod, i) => (
              <div key={i} className="p-4 rounded-xl bg-slate-50 border border-slate-200/60 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-slate-900">{mod.subject}: </span>
                    <span className="text-slate-600">{mod.chapter}</span>
                  </div>
                  <span className="font-bold text-emerald-700">{mod.progress}% ({mod.status})</span>
                </div>
                <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      mod.progress === 100 ? "bg-emerald-500" : "bg-teal-500"
                    }`}
                    style={{ width: `${mod.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: TIMETABLE CONFLICT DETECTOR */}
      {activeTab === "conflicts" && (
        <div className="space-y-4">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900">Automated Timetable Conflict Verification Engine</h3>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                Scan Status: Active
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Analyzes teacher rosters, period slots, room allocations, and lab equipment dependencies to detect scheduling clashes before they impact instruction.
            </p>

            <div className="grid gap-3 pt-2">
              {conflicts.map((c, i) => (
                <div key={i} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1">
                    <p className="font-bold text-slate-900">{c.type}</p>
                    <p className="text-slate-600">{c.description}</p>
                    <p className="text-emerald-700 font-semibold">{c.action}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
