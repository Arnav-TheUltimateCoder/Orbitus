"use client";

import { useState, useEffect } from "react";
import { FileText, Play, Download, Search, Filter, Plus, UploadCloud, Link as LinkIcon } from "lucide-react";

export default function ResourcesPage() {
  const [role, setRole] = useState("student");
  const [showTeacherModal, setShowTeacherModal] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("orbitus_mock_role");
    if (stored) setRole(stored);
  }, []);

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Drive & Resources</h1>
          <p className="text-sm text-gray-500">Access study materials, video clips, and handouts.</p>
        </div>
        <div className="flex items-center gap-3">
          {role === "teacher" && (
            <button 
              onClick={() => setShowTeacherModal(true)}
              className="flex h-10 items-center gap-2 rounded-lg bg-emerald-600 px-4 text-sm font-bold text-white transition-colors hover:bg-emerald-500"
            >
              <Plus className="h-4 w-4" />
              Publish Resource
            </button>
          )}
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search resources..." 
              className="h-10 w-full sm:w-64 rounded-lg border border-gray-200 bg-white pl-9 pr-4 text-sm outline-none transition-all focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 dark:border-white/10 dark:bg-orbitus-dark"
            />
          </div>
          <button className="flex h-10 items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:border-white/10 dark:bg-orbitus-dark dark:text-gray-300 dark:hover:bg-gray-800">
            <Filter className="h-4 w-4" />
            Filter
          </button>
        </div>
      </div>

      {showTeacherModal && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-orbitus-dark">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Publish New Resource</h2>
            <p className="mt-1 text-sm text-gray-500">Share a video link, PDF, or notice with your classes.</p>
            
            <div className="mt-6 grid grid-cols-2 gap-4">
              <button className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-emerald-200 bg-emerald-50 p-6 text-emerald-700 transition-all hover:bg-emerald-100 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-400">
                <LinkIcon className="h-8 w-8" />
                <span className="font-bold">Add YouTube Link</span>
              </button>
              <button className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-blue-200 bg-blue-50 p-6 text-blue-700 transition-all hover:bg-blue-100 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-400">
                <UploadCloud className="h-8 w-8" />
                <span className="font-bold">Upload PDF</span>
              </button>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button 
                onClick={() => setShowTeacherModal(false)}
                className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50 dark:border-white/10 dark:hover:bg-gray-800"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Segmented Media Shelf */}
      <div className="flex-1 overflow-y-auto rounded-xl border bg-white p-6 shadow-sm dark:border-white/10 dark:bg-orbitus-dark">
        
        {/* Section: Video Clips */}
        <div className="mb-10">
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Play className="h-5 w-5 text-emerald-500" />
            Video Lessons
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="group cursor-pointer overflow-hidden rounded-xl border border-gray-100 bg-gray-50 transition-all hover:border-emerald-200 hover:shadow-md dark:border-white/10 dark:bg-orbitus-dark dark:hover:border-emerald-900/50">
                <div className="relative flex aspect-video items-center justify-center bg-gray-200 dark:bg-gray-800">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm transition-transform group-hover:scale-110">
                    <Play className="h-5 w-5 ml-1" />
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-medium text-gray-900 dark:text-white line-clamp-1">Trigonometry Basics</h3>
                  <p className="mt-1 text-xs text-gray-500">Mathematics â€¢ 12 mins</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section: Revision Notes & Handouts */}
        <div>
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-500" />
            Notes & Handouts
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50 p-4 transition-all hover:border-blue-200 dark:border-white/10 dark:bg-orbitus-dark dark:hover:border-blue-900/50">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 dark:text-white">History Term 1 Notes.pdf</h3>
                    <p className="text-xs text-gray-500">Added yesterday â€¢ 2.4 MB</p>
                  </div>
                </div>
                <button className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-200 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300">
                  <Download className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

