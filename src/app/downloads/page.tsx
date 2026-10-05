"use client";

import { motion } from "framer-motion";
import { Download, Smartphone, Apple, Calendar, FileText } from "lucide-react";
import { useCampusStore } from "@/context/CampusContext";

const apps = [
  {
    title: "Orbitus for Android",
    description: "The complete student experience, optimized for Android. Real-time transit, offline sync, and more.",
    icon: Smartphone,
    version: "v2.4.1 (Stable APK)",
    size: "42 MB",
    downloadUrl: "#",
    colSpan: "md:col-span-8",
  },
  {
    title: "Orbitus for iOS",
    description: "Join the TestFlight beta. Native performance and deep iOS integration.",
    icon: Apple,
    version: "TestFlight Beta",
    size: "N/A",
    downloadUrl: "#",
    colSpan: "md:col-span-4",
  }
];

const documents = [
  {
    title: "Academic Calendar 2026",
    description: "Important dates, holidays, and examination schedules.",
    icon: Calendar,
    size: "1.2 MB PDF",
  },
  {
    title: "Student Handbook",
    description: "Rules, guidelines, and campus resources.",
    icon: FileText,
    size: "4.5 MB PDF",
  },
  {
    title: "Hostel Regulations",
    description: "Campus living rules, entry/exit timings, and guest policies.",
    icon: FileText,
    size: "2.1 MB PDF",
  }
];

export default function DownloadsPage() {
  const { role } = useCampusStore();
  
  return (
    <div className="relative min-h-screen bg-[#f4f5f6] dark:bg-[#050505] overflow-hidden">
      
      {/* Standalone Header */}
      <header className="absolute top-0 left-0 w-full z-50 p-6 sm:p-8 flex items-center justify-between animate-in fade-in slide-in-from-top-4 duration-1000">
        <a href="/dashboard" className="group flex items-center gap-3 rounded-full bg-white/50 dark:bg-white/5 px-4 py-2 pr-5 ring-1 ring-black/5 dark:ring-white/10 backdrop-blur-md transition-all duration-500 hover:bg-white dark:hover:bg-white/10">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 dark:bg-white/10 transition-transform group-hover:-translate-x-1">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-zinc-900 dark:text-white">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
          </div>
          <span className="text-sm font-semibold text-zinc-900 dark:text-white">Return to Dashboard</span>
        </a>
      </header>

      <div className="mx-auto w-full max-w-[1400px] px-4 pt-40 pb-24 sm:px-8 lg:px-12 animate-in fade-in duration-1000 ease-[cubic-bezier(0.32,0.72,0,1)]">
        
        {/* Header */}
        <div className="mb-16">
          <span className="mb-4 inline-block rounded-full bg-zinc-100 dark:bg-white/10 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-600 dark:text-white/60 ring-1 ring-black/5 dark:ring-white/10">
            Downloads Hub
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-zinc-950 dark:text-white max-w-2xl">
            Get the apps <br/> &amp; resources.
          </h1>
          <p className="mt-6 text-lg text-zinc-500 dark:text-white/50 max-w-xl leading-relaxed">
            Experience Orbitus natively on your device or grab essential academic documents for offline use.
          </p>
        </div>

      {/* Asymmetrical Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 mb-24">
        
        {/* Apps Section */}
        {apps.map((app, idx) => {
          const Icon = app.icon;
          return (
            <motion.div 
              key={app.title}
              initial={{ opacity: 0, y: 40, filter: "blur(8px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: idx * 0.15, ease: [0.32, 0.72, 0, 1] }}
              className={`group relative flex flex-col rounded-[2rem] bg-black/[0.02] dark:bg-white/[0.02] p-1.5 ring-1 ring-black/5 dark:ring-white/10 ${app.colSpan}`}
            >
              {/* Inner Core (Double-Bezel) */}
              <div className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-[calc(2rem-0.375rem)] bg-white dark:bg-[#080808] p-8 sm:p-10 shadow-[inset_0_1px_1px_rgba(0,0,0,0.05)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:bg-zinc-50 dark:group-hover:bg-[#0a0a0a]">
                
                {/* Background ambient glow */}
                <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-orbitus-gold/5 blur-[80px] dark:bg-white/5 transition-all duration-700 group-hover:bg-orbitus-gold/10 dark:group-hover:bg-white/10" />

                <div className="relative z-10 flex flex-col items-start gap-6">
                  <div className="flex h-16 w-16 items-center justify-center rounded-[1.25rem] bg-zinc-100 dark:bg-white/5 ring-1 ring-black/5 dark:ring-white/10">
                    <Icon className="h-8 w-8 text-zinc-900 dark:text-white" strokeWidth={1} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">{app.title}</h2>
                    <p className="mt-3 text-base text-zinc-500 dark:text-white/50 leading-relaxed max-w-sm">{app.description}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-black/5 dark:bg-white/10 px-3 py-1 text-xs font-semibold text-zinc-600 dark:text-white/60">{app.version}</span>
                    <span className="text-xs font-medium text-zinc-400 dark:text-white/30">{app.size}</span>
                  </div>
                </div>

                <div className="relative z-10 mt-12 flex justify-end">
                  <button className="group/btn flex items-center gap-0 rounded-full bg-zinc-950 px-6 py-3 text-sm font-medium text-white transition-all duration-500 hover:bg-zinc-800 hover:pr-4 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 active:scale-[0.98]">
                    <span>Download</span>
                    <div className="ml-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 dark:bg-black/10 transition-all duration-500 group-hover/btn:scale-105 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-[1px]">
                      <Download className="h-4 w-4" strokeWidth={2} />
                    </div>
                  </button>
                </div>

              </div>
            </motion.div>
          );
        })}

        {/* Documents Section (Stacked) */}
        <div className="col-span-1 md:col-span-12 grid grid-cols-1 lg:grid-cols-3 md:grid-cols-2 gap-6 md:gap-8 mt-8">
          {documents.map((doc, idx) => (
            <motion.div
              key={doc.title}
              initial={{ opacity: 0, y: 40, filter: "blur(8px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.3 + (idx * 0.15), ease: [0.32, 0.72, 0, 1] }}
              className="group relative flex flex-col sm:flex-row items-start sm:items-center gap-6 rounded-[2rem] bg-white/50 p-6 dark:bg-[#0a0a0a]/50 backdrop-blur-xl ring-1 ring-black/5 dark:ring-white/10 transition-all duration-500 hover:bg-white dark:hover:bg-[#0f0f0f]"
            >
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-zinc-100 dark:bg-white/5 ring-1 ring-black/5 dark:ring-white/10 transition-transform duration-500 group-hover:scale-105">
                <doc.icon className="h-6 w-6 text-zinc-900 dark:text-white/80" strokeWidth={1} />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-zinc-950 dark:text-white tracking-tight">{doc.title}</h3>
                <p className="mt-1 text-sm text-zinc-500 dark:text-white/40 leading-relaxed">{doc.size} • {doc.description}</p>
              </div>
              <button className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-zinc-50 dark:bg-white/[0.03] ring-1 ring-black/5 dark:ring-white/10 transition-all duration-500 group-hover:bg-orbitus-gold group-hover:text-white group-hover:ring-orbitus-gold/50 active:scale-95">
                <Download className="h-5 w-5 text-zinc-400 group-hover:text-white dark:text-white/40" strokeWidth={1.5} />
              </button>
            </motion.div>
          ))}
        </div>

      </div>
    </div>
    </div>
  );
}
