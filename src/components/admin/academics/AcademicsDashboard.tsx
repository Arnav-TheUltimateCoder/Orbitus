"use client";

import { useState, useEffect } from "react";
import { BookOpen, GraduationCap, Clock, CheckCircle, AlertCircle, FileText, Plus, Search, Loader2 } from "lucide-react";

interface Assignment {
  id: string;
  title: string;
  subject: string;
  class_name: string;
  due_date: string;
  status: "published" | "draft" | "closed";
}

interface ExamResult {
  id: string;
  student_name: string;
  subject: string;
  score: number;
  grade: string;
}

export default function AcademicsDashboard() {
  const [activeTab, setActiveTab] = useState<"assignments" | "exams">("assignments");
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/v1/academics/assignments");
        if (!res.ok) throw new Error("Failed to fetch assignments");
        const data = await res.json();
        setAssignments(data.assignments || []);
      } catch (err) {
        console.error(err);
        // Fallback demo data
        setAssignments([
          { id: "1", title: "Chapter 4 Math Exercises", subject: "Mathematics", class_name: "10-A", due_date: "2026-09-20", status: "published" },
          { id: "2", title: "Physics Lab Report", subject: "Physics", class_name: "11-B", due_date: "2026-09-22", status: "published" },
          { id: "3", title: "History Essay Draft", subject: "History", class_name: "9-C", due_date: "2026-09-25", status: "draft" },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchAssignments();
  }, []);

  const dummyResults: ExamResult[] = [
    { id: "1", student_name: "Alice Johnson", subject: "Mathematics", score: 95, grade: "A+" },
    { id: "2", student_name: "Bob Smith", subject: "Physics", score: 82, grade: "B" },
    { id: "3", student_name: "Charlie Davis", subject: "History", score: 76, grade: "C" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Academics</h1>
          <p className="text-sm text-slate-500 mt-1">Manage homework assignments and exam results</p>
        </div>
        <div className="flex gap-3">
          <button className="inline-flex items-center justify-center px-4 py-2 bg-white/80 backdrop-blur-md border border-slate-200/60 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-sm">
            <FileText className="w-4 h-4 mr-2 text-slate-500" />
            Generate Report
          </button>
          <button className="inline-flex items-center justify-center px-4 py-2 bg-indigo-600 rounded-xl text-sm font-medium text-white hover:bg-indigo-700 transition-colors shadow-sm">
            <Plus className="w-4 h-4 mr-2" />
            New {activeTab === "assignments" ? "Assignment" : "Result"}
          </button>
        </div>
      </div>

      <div className="flex space-x-1 p-1 bg-slate-100/50 backdrop-blur-md rounded-2xl w-fit border border-slate-200/60">
        <button
          onClick={() => setActiveTab("assignments")}
          className={`flex items-center px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
            activeTab === "assignments"
              ? "bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200/50"
              : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
          }`}
        >
          <BookOpen className="w-4 h-4 mr-2" />
          Homework Assignments
        </button>
        <button
          onClick={() => setActiveTab("exams")}
          className={`flex items-center px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
            activeTab === "exams"
              ? "bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200/50"
              : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
          }`}
        >
          <GraduationCap className="w-4 h-4 mr-2" />
          Exam Results
        </button>
      </div>

      <div className="bg-white/80 backdrop-blur-md border border-slate-200/60 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-slate-200/60 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder={`Search ${activeTab}...`}
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500 w-full sm:w-auto">
            <span className="font-medium text-slate-700">{activeTab === "assignments" ? assignments.length : dummyResults.length}</span>
            total items
          </div>
        </div>

        {activeTab === "assignments" && (
          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-500">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mb-4" />
                <p>Loading assignments...</p>
              </div>
            ) : assignments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-500">
                <BookOpen className="w-12 h-12 text-slate-300 mb-4" />
                <p className="text-base font-medium text-slate-700">No assignments found</p>
                <p className="text-sm mt-1">Get started by creating a new homework assignment.</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="bg-slate-50/50">
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200/60">Assignment</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200/60">Class & Subject</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200/60">Due Date</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200/60">Status</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200/60 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60">
                  {assignments.map((assignment) => (
                    <tr key={assignment.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center mr-3 flex-shrink-0 group-hover:bg-indigo-100 transition-colors">
                            <BookOpen className="w-5 h-5 text-indigo-600" />
                          </div>
                          <div>
                            <div className="font-medium text-slate-900">{assignment.title}</div>
                            <div className="text-xs text-slate-500 mt-0.5">ID: {assignment.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-slate-900">{assignment.class_name}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{assignment.subject}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center text-sm text-slate-700">
                          <Clock className="w-4 h-4 mr-2 text-slate-400" />
                          {new Date(assignment.due_date).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium capitalize ${
                          assignment.status === 'published' ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20' :
                          assignment.status === 'draft' ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/20' :
                          'bg-slate-100 text-slate-700 ring-1 ring-slate-600/20'
                        }`}>
                          {assignment.status === 'published' && <CheckCircle className="w-3 h-3 mr-1" />}
                          {assignment.status === 'draft' && <AlertCircle className="w-3 h-3 mr-1" />}
                          {assignment.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-sm font-medium text-indigo-600 hover:text-indigo-700">Edit</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === "exams" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200/60">Student</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200/60">Subject</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200/60">Score</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200/60">Grade</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200/60 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60">
                {dummyResults.map((result) => (
                  <tr key={result.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold mr-3 flex-shrink-0">
                          {result.student_name.charAt(0)}
                        </div>
                        <div className="font-medium text-slate-900">{result.student_name}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-700">
                      {result.subject}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-16 h-2 bg-slate-100 rounded-full mr-3 overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              result.score >= 90 ? 'bg-emerald-500' : 
                              result.score >= 75 ? 'bg-indigo-500' : 
                              result.score >= 60 ? 'bg-amber-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${result.score}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-slate-700">{result.score}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold ${
                        result.grade.startsWith('A') ? 'bg-emerald-50 text-emerald-700' :
                        result.grade.startsWith('B') ? 'bg-indigo-50 text-indigo-700' :
                        result.grade.startsWith('C') ? 'bg-amber-50 text-amber-700' :
                        'bg-red-50 text-red-700'
                      }`}>
                        {result.grade}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-sm font-medium text-indigo-600 hover:text-indigo-700">View Details</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
