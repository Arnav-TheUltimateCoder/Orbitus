"use client";

import React, { useState } from "react";
import { useCampusStore } from "@/context/CampusContext";
import { Quiz } from "@/types";
import QuizPlayer from "@/components/quiz/QuizPlayer";
import {
  Calendar,
  BookOpen,
  Sparkles,
  CheckCircle2,
  Clock,
  ChevronRight,
  X,
  Award,
} from "lucide-react";

export default function AcademicFeedCard() {
  const { timetable, quizzes } = useCampusStore();
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);

  // Filter quizzes for Class 9-B
  const classQuizzes = quizzes.filter(
    (q) => q.assignedClass.includes("9-B") || q.assignedClass === "Grade 9" || !q.assignedClass
  );

  return (
    <div className="glass-panel-elevated rounded-3xl p-5 sm:p-6 border border-white/60 flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-purple-600/10 border border-purple-500/20 flex items-center justify-center text-purple-700 shadow-sm">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 leading-none">Academic Schedule</h3>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                  Grade 9-B
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">Today&apos;s periods & AI-assigned self-check tests</p>
            </div>
          </div>

          <div className="flex items-center gap-1 text-xs text-slate-500">
            <Calendar className="w-3.5 h-3.5 text-purple-600" />
            <span className="font-semibold">Monday, Week 3</span>
          </div>
        </div>

        {/* Timetable Scroll/List */}
        <div className="space-y-2 mb-5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Class Timetable:</p>
          <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
            {timetable.map((period) => (
              <div
                key={period.period}
                className={`p-2.5 rounded-xl border text-xs flex items-center justify-between transition-colors ${
                  period.status === "ongoing"
                    ? "bg-purple-50 border-purple-300 text-purple-900 shadow-sm"
                    : period.status === "completed"
                    ? "bg-slate-50 border-slate-200 text-slate-500"
                    : "bg-white border-slate-200 text-slate-800"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-[10px] ${
                      period.status === "ongoing"
                        ? "bg-purple-600 text-white animate-pulse"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    P{period.period}
                  </span>
                  <div>
                    <span className="font-bold block leading-tight">{period.subject}</span>
                    <span className="text-[10px] opacity-75">
                      {period.room} · {period.teacher}
                    </span>
                  </div>
                </div>

                <div className="text-right text-[11px] font-mono">
                  <span className="block font-semibold">{period.time}</span>
                  <span
                    className={`text-[9px] uppercase font-bold ${
                      period.status === "ongoing"
                        ? "text-purple-700"
                        : period.status === "completed"
                        ? "text-slate-400"
                        : "text-blue-600"
                    }`}
                  >
                    {period.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Assigned AI Quizzes Section */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
              <Sparkles className="w-3.5 h-3.5 text-purple-600" />
              <span>Assigned Quizzes ({classQuizzes.length})</span>
            </div>
            <span className="text-[10px] text-purple-700 font-semibold bg-purple-50 px-2 py-0.5 rounded-full">
              Gemini Graded
            </span>
          </div>

          <div className="space-y-2">
            {classQuizzes.map((quiz) => {
              const isCompleted = quiz.studentScore !== undefined;
              return (
                <div
                  key={quiz.id}
                  className="p-3 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center justify-between gap-3 hover:border-purple-300 transition-all"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-xs truncate">{quiz.title}</span>
                      <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 flex-shrink-0">
                        {quiz.questions.length} Qs
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">{quiz.topic}</p>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {isCompleted ? (
                      <div className="text-right">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                          <Award className="w-3 h-3" />
                          {quiz.studentScore} / {quiz.totalPossible}
                        </span>
                        <button
                          onClick={() => setActiveQuiz(quiz)}
                          className="block text-[10px] text-slate-400 hover:text-purple-600 mt-0.5"
                        >
                          Review Key
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setActiveQuiz(quiz)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-sm transition-all active:scale-95"
                      >
                        <span>Take Quiz</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quiz Modal Container */}
      {activeQuiz && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 max-h-[88vh] overflow-y-auto">
            <button
              onClick={() => setActiveQuiz(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-400 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <QuizPlayer quiz={activeQuiz} onClose={() => setActiveQuiz(null)} />
          </div>
        </div>
      )}
    </div>
  );
}
