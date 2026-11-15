"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FileText, Calendar, Clock, CheckCircle2, Upload, AlertCircle, 
  ArrowUpRight, Download, Check, Sparkles, Filter, Search, X, 
  FileCode, BookOpen, Star, MessageSquare
} from "lucide-react";

interface Assignment {
  id: string;
  title: string;
  subject: string;
  teacher: string;
  grade: string;
  dueDate: string;
  dueTime: string;
  daysLeft: number;
  maxMarks: number;
  instructions: string;
  attachmentName?: string;
  status: "Pending" | "Turned In" | "Graded";
  submittedOn?: string;
  score?: number;
  teacherFeedback?: string;
}

const INITIAL_ASSIGNMENTS: Assignment[] = [
  {
    id: "asg-1",
    title: "Ohm's Law Experimental Verification & Numerical Sheet",
    subject: "Physics",
    teacher: "Dr. K. Ramanathan",
    grade: "Class 10-A",
    dueDate: "Oct 24, 2026",
    dueTime: "11:59 PM",
    daysLeft: 3,
    maxMarks: 20,
    instructions: "Solve the 8 circuit problems from the worksheet. Graph V vs I and determine the slope to find the unknown resistor value in question 5.",
    attachmentName: "CIRCUIT_NUMERICALS_WORKSHEET_CH12.pdf",
    status: "Pending",
  },
  {
    id: "asg-2",
    title: "Quadratic Equations Word Problems & Discriminant Analysis",
    subject: "Mathematics",
    teacher: "Mr. Suresh Kulkarni",
    grade: "Class 10-A",
    dueDate: "Oct 22, 2026",
    dueTime: "04:00 PM",
    daysLeft: 1,
    maxMarks: 15,
    instructions: "Complete Exercise 4.3 questions 3, 5, 8, and 11. Show step-by-step factorization or quadratic formula working.",
    attachmentName: "MATH_EXERCISE_4_3_SUPPLEMENT.pdf",
    status: "Pending",
  },
  {
    id: "asg-3",
    title: "Shakespearean Soliloquy Character Analysis (Julius Caesar)",
    subject: "English Literature",
    teacher: "Mrs. Anjali Sen",
    grade: "Class 10-A",
    dueDate: "Oct 18, 2026",
    dueTime: "11:59 PM",
    daysLeft: 0,
    maxMarks: 20,
    instructions: "500-word essay comparing the rhetoric of Brutus and Antony at Caesar's funeral.",
    status: "Turned In",
    submittedOn: "Oct 18, 2026 at 09:30 PM",
  },
  {
    id: "asg-4",
    title: "Chemical Reactions & Balanced Equation Lab Report",
    subject: "Chemistry",
    teacher: "Mrs. V. Lalitha",
    grade: "Class 10-A",
    dueDate: "Oct 15, 2026",
    dueTime: "05:00 PM",
    daysLeft: 0,
    maxMarks: 25,
    instructions: "Submit balanced redox equations and temperature observation charts from the exothermic displacement practical.",
    status: "Graded",
    submittedOn: "Oct 14, 2026 at 04:15 PM",
    score: 24,
    teacherFeedback: "Outstanding clarity in the observation tables. Excellent balanced ionic equations.",
  },
];

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState<Assignment[]>(INITIAL_ASSIGNMENTS);
  const [statusFilter, setStatusFilter] = useState<"All" | "Pending" | "Turned In" | "Graded">("All");
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [submissionNotes, setSubmissionNotes] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const filteredAssignments = assignments.filter((a) => {
    if (statusFilter === "All") return true;
    return a.status === statusFilter;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment) return;

    setAssignments((prev) =>
      prev.map((a) =>
        a.id === selectedAssignment.id
          ? {
              ...a,
              status: "Turned In",
              submittedOn: `Today at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
            }
          : a
      )
    );

    setSubmitSuccess(`Assignment successfully turned in: ${selectedAssignment.title}`);
    setSelectedAssignment(null);
    setSubmissionNotes("");
    setUploadedFileName("");
    setTimeout(() => setSubmitSuccess(null), 4000);
  };

  const pendingCount = assignments.filter((a) => a.status === "Pending").length;
  const gradedCount = assignments.filter((a) => a.status === "Graded").length;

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
              Coursework &amp; Submissions
            </span>
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl font-light tracking-tight text-white">
            Homework &amp; <span className="font-serif italic font-light text-orbitus-gold">Assignments Hub</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400 font-light">
            Due-date deadlines, digital homework submissions, teacher rubric evaluations, and marks tracking.
          </p>
        </div>

        {/* Status Metrics */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs text-zinc-300">
            <Clock className="h-4 w-4 text-amber-400" />
            <span>Pending: <strong className="text-white font-mono">{pendingCount} Tasks</strong></span>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>Graded: <strong className="text-white font-mono">{gradedCount} Completed</strong></span>
          </div>
        </div>
      </motion.div>

      {/* Success Banner */}
      <AnimatePresence>
        {submitSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-300 flex items-center justify-between shadow-lg"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>{submitSuccess}</span>
            </div>
            <button onClick={() => setSubmitSuccess(null)} className="text-zinc-400 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filters Bar */}
      <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 hide-scrollbar">
          {(["All", "Pending", "Turned In", "Graded"] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setStatusFilter(filter)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                statusFilter === filter
                  ? "bg-orbitus-gold text-black font-bold shadow-sm"
                  : "bg-white/[0.04] text-zinc-400 border border-white/10 hover:text-white"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        <span className="text-xs text-zinc-500 font-mono hidden sm:block">
          Class 10-A • Academic Term 2
        </span>
      </div>

      {/* Assignments Grid */}
      <div className="space-y-5">
        {filteredAssignments.map((asg) => (
          <div
            key={asg.id}
            className={`rounded-3xl border p-6 sm:p-8 transition-all ${
              asg.status === "Graded"
                ? "border-emerald-500/25 bg-emerald-500/[0.02]"
                : asg.status === "Turned In"
                ? "border-blue-500/25 bg-blue-500/[0.02]"
                : "border-white/[0.08] bg-[#0A0A0E] hover:border-orbitus-gold/30"
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-orbitus-gold font-mono px-2.5 py-0.5 rounded-full bg-orbitus-gold/10 border border-orbitus-gold/20">
                    {asg.subject}
                  </span>
                  <span className="text-zinc-500">•</span>
                  <span className="text-xs text-zinc-400 font-medium">Teacher: {asg.teacher}</span>
                  <span className="text-zinc-500">•</span>
                  <span className="text-xs font-mono text-zinc-400">Max: {asg.maxMarks} Marks</span>
                </div>

                <h3 className="text-lg font-bold text-white tracking-tight">
                  {asg.title}
                </h3>

                <p className="mt-2 text-xs text-zinc-300 leading-relaxed font-sans max-w-3xl">
                  {asg.instructions}
                </p>

                {asg.attachmentName && (
                  <div className="mt-3 inline-flex items-center gap-2 rounded-xl bg-white/[0.03] border border-white/10 px-3 py-1.5 text-xs text-zinc-300 hover:bg-white/[0.06] cursor-pointer">
                    <Download className="h-3.5 w-3.5 text-orbitus-gold" />
                    <span className="font-mono text-[11px]">{asg.attachmentName}</span>
                  </div>
                )}
              </div>

              {/* Status & Deadline Column */}
              <div className="text-left md:text-right shrink-0 space-y-2">
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border inline-block ${
                    asg.status === "Pending"
                      ? "bg-amber-500/10 text-amber-400 border-amber-500/25"
                      : asg.status === "Turned In"
                      ? "bg-blue-500/10 text-blue-400 border-blue-500/25"
                      : "bg-emerald-500/10 text-emerald-400 border-emerald-500/25"
                  }`}
                >
                  {asg.status === "Graded" ? `Graded: ${asg.score} / ${asg.maxMarks}` : asg.status}
                </span>

                <div className="text-xs font-mono text-zinc-400">
                  {asg.status === "Pending" ? (
                    <span className="text-rose-400 font-semibold block">
                      Due: {asg.dueDate} ({asg.dueTime})
                    </span>
                  ) : (
                    <span className="text-zinc-400 block">{asg.submittedOn}</span>
                  )}
                </div>

                {asg.status === "Pending" && (
                  <button
                    onClick={() => setSelectedAssignment(asg)}
                    className="flex items-center gap-1.5 rounded-full bg-orbitus-gold text-black px-4 py-2 text-xs font-bold uppercase tracking-wider hover:opacity-90 active:scale-95 shadow-md mt-2 md:ml-auto"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Submit Work</span>
                  </button>
                )}
              </div>

            </div>

            {/* Teacher Feedback Block if Graded */}
            {asg.teacherFeedback && (
              <div className="mt-4 pt-4 border-t border-white/5 bg-emerald-500/[0.04] p-4 rounded-2xl border border-emerald-500/20 text-xs">
                <div className="flex items-center gap-1.5 text-emerald-400 font-bold mb-1">
                  <Star className="h-3.5 w-3.5 text-orbitus-gold fill-orbitus-gold" />
                  <span>Teacher Evaluation &amp; Feedback</span>
                </div>
                <p className="text-zinc-300 italic font-serif leading-relaxed">
                  &ldquo;{asg.teacherFeedback}&rdquo;
                </p>
              </div>
            )}

          </div>
        ))}
      </div>

      {/* Submit Assignment Modal */}
      <AnimatePresence>
        {selectedAssignment && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#0c0c10] p-6 sm:p-8 shadow-2xl space-y-6"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-orbitus-gold">
                    Turn In Assignment
                  </span>
                  <h3 className="text-base font-bold text-white mt-0.5">{selectedAssignment.title}</h3>
                </div>
                <button onClick={() => setSelectedAssignment(null)} className="text-zinc-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Upload File Box */}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
                    Attach Solved Work (PDF, Image, or Doc)
                  </label>
                  <div
                    onClick={() => setUploadedFileName("Aarav_Sharma_Class10_OhmsLaw_HW.pdf")}
                    className="border-2 border-dashed border-white/15 hover:border-orbitus-gold/50 rounded-2xl p-6 text-center cursor-pointer transition-colors bg-white/[0.02]"
                  >
                    <Upload className="h-8 w-8 text-orbitus-gold mx-auto mb-2" />
                    {uploadedFileName ? (
                      <span className="text-xs font-mono font-bold text-emerald-400 block">
                        Attached: {uploadedFileName}
                      </span>
                    ) : (
                      <>
                        <span className="text-xs font-semibold text-white block">Click to select files</span>
                        <span className="text-[10px] text-zinc-500 mt-1 block">Supports PDF, JPG, PNG up to 25 MB</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Remarks */}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
                    Notes for Teacher (Optional)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="e.g. Graph for Question 5 is attached on page 3..."
                    value={submissionNotes}
                    onChange={(e) => setSubmissionNotes(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs text-white outline-none focus:border-orbitus-gold/50 resize-none placeholder:text-zinc-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setSelectedAssignment(null)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-orbitus-gold text-black text-xs font-bold uppercase tracking-wider hover:opacity-90 shadow-md"
                  >
                    Turn In Now
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
