"use client";

import { useState } from "react";
import { FileText, Download, CheckCircle, Search, Filter, HardDrive, FileArchive, X } from "lucide-react";

export default function StoragePage() {
  const [activeTag, setActiveTag] = useState("All");
  const [showExportModal, setShowExportModal] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<number[]>([]);

  const tags = ["All", "Physics", "Mathematics", "Chemistry", "Revision"];

  const files = [
    { id: 1, name: "Kinematics Formula Sheet", subject: "Physics", size: "1.2 MB", date: "Oct 12, 10:45 AM" },
    { id: 2, name: "Trigonometry Basics - Notes", subject: "Mathematics", size: "3.4 MB", date: "Oct 10, 02:15 PM" },
    { id: 3, name: "Organic Chem Lab Diagram", subject: "Chemistry", size: "850 KB", date: "Oct 08, 09:30 AM" },
    { id: 4, name: "Newton's Laws Summary", subject: "Physics", size: "2.1 MB", date: "Oct 05, 11:20 AM" },
    { id: 5, name: "Mid-Term Exam Prep Pack", subject: "Revision", size: "15.6 MB", date: "Sep 28, 04:00 PM" },
  ];

  const filteredFiles = activeTag === "All" ? files : files.filter(f => f.subject === activeTag);

  const toggleSelect = (id: number) => {
    setSelectedFiles(prev => 
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    );
  };

  const handleExport = () => {
    alert(`Mock Download Triggered: Exporting ${selectedFiles.length} files as a .zip bundle.`);
    setShowExportModal(false);
    setSelectedFiles([]);
  };

  return (
    <div className="flex flex-col gap-6 h-[calc(100vh-8rem)]">
      
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <HardDrive className="h-6 w-6 text-emerald-500" />
            Self-Storage Locker
          </h1>
          <p className="text-sm text-gray-500">Your private workspace for drafts, notes, and study bundles.</p>
        </div>
        <button 
          onClick={() => setShowExportModal(true)}
          className="flex h-10 items-center gap-2 rounded-lg bg-gray-900 px-4 text-sm font-bold text-white transition-colors hover:bg-gray-800 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
        >
          <FileArchive className="h-4 w-4" />
          Export Revision Bundle
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden rounded-xl border bg-white shadow-sm dark:border-white/10 dark:bg-orbitus-dark">
        
        {/* Toolbar & Tags */}
        <div className="flex flex-col gap-4 border-b p-4 dark:border-white/10">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search files..." 
                className="w-full rounded-lg border border-gray-300 bg-gray-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-500 dark:border-white/10 dark:bg-orbitus-dark dark:text-white"
              />
            </div>
            <button className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-gray-800">
              <Filter className="h-4 w-4" /> Filter
            </button>
          </div>
          
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {tags.map(tag => (
              <button
                key={tag}
                onClick={() => setActiveTag(tag)}
                className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  activeTag === tag 
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" 
                    : "bg-gray-50 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-white/50 dark:hover:bg-gray-700"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* File Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredFiles.map((file) => (
              <div 
                key={file.id} 
                className="group flex flex-col justify-between rounded-xl border border-gray-100 bg-gray-50 p-4 transition-all hover:border-emerald-200 hover:shadow-md dark:border-white/10 dark:bg-orbitus-dark dark:hover:border-emerald-900/50"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                    <FileText className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-gray-200 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gray-600 dark:bg-gray-800 dark:text-white/50">
                    {file.subject}
                  </span>
                </div>
                
                <div className="mt-4">
                  <h3 className="font-bold text-gray-900 line-clamp-2 dark:text-white" title={file.name}>
                    {file.name}
                  </h3>
                  <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
                    <span>{file.size}</span>
                    <span>{file.date}</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t pt-3 dark:border-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="flex-1 flex items-center justify-center gap-1.5 rounded-md bg-emerald-50 py-1.5 text-xs font-bold text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400">
                    <Download className="h-3 w-3" /> Download
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Export Modal */}
      {showExportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-orbitus-dark">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Export Revision Bundle</h2>
                <p className="mt-1 text-sm text-gray-500">Select the files you want to bundle into a zip archive.</p>
              </div>
              <button onClick={() => setShowExportModal(false)} className="rounded-full p-2 hover:bg-gray-50 dark:hover:bg-gray-800">
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>
            
            <div className="mt-4 max-h-[40vh] overflow-y-auto rounded-lg border dark:border-white/10 divide-y dark:divide-neutral-800">
              {files.map(file => (
                <div 
                  key={file.id}
                  onClick={() => toggleSelect(file.id)}
                  className={`flex cursor-pointer items-center gap-3 p-3 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50 ${selectedFiles.includes(file.id) ? 'bg-emerald-50/50 dark:bg-emerald-900/10' : ''}`}
                >
                  <div className={`flex h-5 w-5 items-center justify-center rounded border ${selectedFiles.includes(file.id) ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-gray-300 dark:border-gray-600'}`}>
                    {selectedFiles.includes(file.id) && <CheckCircle className="h-3 w-3" />}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="truncate text-sm font-medium text-gray-900 dark:text-white">{file.name}</p>
                    <p className="text-xs text-gray-500">{file.subject} â€¢ {file.size}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-between">
              <span className="text-sm font-bold text-gray-600 dark:text-white/50">
                {selectedFiles.length} file(s) selected
              </span>
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowExportModal(false)}
                  className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50 dark:border-white/10 dark:hover:bg-gray-800"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleExport}
                  disabled={selectedFiles.length === 0}
                  className="flex items-center gap-2 rounded-lg bg-emerald-600 px-6 py-2 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FileArchive className="h-4 w-4" /> Build .zip
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

