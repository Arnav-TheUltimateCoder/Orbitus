"use client";

import { useState, useEffect } from "react";
import { AlertTriangle, Bell, Pin, FileText, Download, Calendar, Loader2, Send, Plus, X } from "lucide-react";
import { useCampusStore } from "@/context/CampusContext";
import { motion, AnimatePresence } from "framer-motion";

type Notice = {
  id: string;
  title: string;
  body: string;
  priority: "low" | "normal" | "urgent" | "emergency";
  target_audience: "all" | "students" | "faculty" | "parents";
  attachment_url: string | null;
  is_pinned: boolean;
  created_at: string;
  created_by_user?: { full_name: string };
};

export default function NoticesPage() {
  const { role, schoolId } = useCampusStore();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Publisher State
  const [showPublisher, setShowPublisher] = useState(false);
  const [pubTitle, setPubTitle] = useState("");
  const [pubBody, setPubBody] = useState("");
  const [pubPriority, setPubPriority] = useState<"low" | "normal" | "urgent" | "emergency">("normal");
  const [pubAudience, setPubAudience] = useState<"all" | "students" | "faculty" | "parents">("all");
  const [pubCategory, setPubCategory] = useState("cat_events");
  const [pubSubmitting, setPubSubmitting] = useState(false);
  const [pubError, setPubError] = useState("");

  const canPublish = role === "admin" || role === "teacher";

  useEffect(() => {
    fetchNotices();
  }, [schoolId]);

  const fetchNotices = async () => {
    try {
      const res = await fetch("/api/notices");
      if (res.ok) {
        const data = await res.json();
        setNotices(data.notices || []);
      }
    } catch (err) {
      console.error("Failed to load notices:", err);
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pubTitle || !pubBody) return;
    
    setPubSubmitting(true);
    setPubError("");

    try {
      const payloadSchoolId = schoolId || "33333333-3333-4333-8333-333333333333";
      
      const res = await fetch("/api/notices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: pubTitle,
          content: pubBody,
          priority: pubPriority,
          target_audience: pubAudience,
          category: pubCategory,
          school_id: payloadSchoolId
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to publish");
      
      setShowPublisher(false);
      setPubTitle("");
      setPubBody("");
      fetchNotices();
      
    } catch (err: any) {
      setPubError(err.message);
    } finally {
      setPubSubmitting(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "emergency": return "bg-red-500/10 text-red-400 border-red-500/20";
      case "urgent": return "bg-orange-500/10 text-orange-400 border-orange-500/20";
      case "normal": return "bg-orbitus-gold/10 text-orbitus-gold border-orbitus-gold/20";
      default: return "bg-white/5 text-zinc-400 border-white/10";
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-32 pt-2">
      {/* Header Section */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-orbitus-gold shadow-[0_0_8px_rgba(212,175,55,0.8)]" />
            <span className="text-[11px] font-bold tracking-[0.25em] uppercase text-orbitus-gold">
              Broadcast Dispatch
            </span>
          </div>
          <h1 className="mt-2 text-3xl font-light tracking-tight text-zinc-900 dark:text-white md:text-4xl">
            Campus <span className="font-semibold text-orbitus-gold">Notices</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-white/40 font-light">
            Verified academic circulars, campus bulletins, and priority alerts.
          </p>
        </div>
        
        {canPublish && (
          <button 
            onClick={() => setShowPublisher(!showPublisher)}
            className="group relative inline-flex items-center gap-2 rounded-full border border-orbitus-gold/30 bg-orbitus-gold/10 px-5 py-2.5 text-xs font-semibold tracking-wider uppercase text-orbitus-gold shadow-[0_0_20px_rgba(212,175,55,0.12)] transition-all duration-300 hover:scale-105 active:scale-95 hover:bg-orbitus-gold/20 hover:border-orbitus-gold/50"
          >
            {showPublisher ? (
              <>
                <X className="h-3.5 w-3.5" /> Cancel Draft
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" /> New Circular
              </>
            )}
          </button>
        )}
      </motion.div>

      {/* Composer Drawer (Double Bezel) */}
      <AnimatePresence>
        {showPublisher && canPublish && (
          <motion.div
            initial={{ opacity: 0, y: -20, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -20, height: 0 }}
            transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
            className="overflow-hidden"
          >
            <div className="rounded-[2.5rem] border border-zinc-200/80 bg-zinc-100/50 p-2 dark:border-white/10 dark:bg-white/[0.02] backdrop-blur-2xl">
              <form onSubmit={handlePublish} className="rounded-[2rem] border border-zinc-200/60 bg-white p-6 sm:p-8 dark:border-white/5 dark:bg-[#070707] space-y-6">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-4 dark:border-white/5">
                  <h2 className="text-sm font-semibold tracking-wider uppercase text-zinc-900 dark:text-white flex items-center gap-2">
                    <Send className="h-4 w-4 text-orbitus-gold" />
                    Compose Official Broadcast
                  </h2>
                  <span className="text-[10px] tracking-widest uppercase text-orbitus-gold font-bold">
                    Admin Clearance
                  </span>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-white/60">Notice Title</label>
                    <input 
                      type="text" 
                      required 
                      value={pubTitle}
                      onChange={(e) => setPubTitle(e.target.value)}
                      placeholder="e.g. Schedule for Mid-Term Examination 2026" 
                      className="w-full rounded-2xl border border-zinc-200 bg-zinc-50/50 px-4 py-3.5 text-sm text-zinc-900 outline-none transition-all focus:border-orbitus-gold/50 focus:ring-2 focus:ring-orbitus-gold/20 dark:border-white/10 dark:bg-white/[0.03] dark:text-white placeholder:text-zinc-400 dark:placeholder:text-white/20" 
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-white/60">Priority Tier</label>
                      <select 
                        value={pubPriority}
                        onChange={(e) => setPubPriority(e.target.value as any)}
                        className="w-full rounded-2xl border border-zinc-200 bg-zinc-50/50 px-4 py-3.5 text-sm text-zinc-900 outline-none focus:border-orbitus-gold/50 dark:border-white/10 dark:bg-[#0a0a0a] dark:text-white"
                      >
                        <option value="low">Low Priority (Routine)</option>
                        <option value="normal">Normal Priority (Standard)</option>
                        <option value="urgent">Urgent Priority (Action Required)</option>
                        <option value="emergency">Emergency Alert (All Hands)</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-white/60">Audience Filter</label>
                      <select 
                        value={pubAudience}
                        onChange={(e) => setPubAudience(e.target.value as any)}
                        className="w-full rounded-2xl border border-zinc-200 bg-zinc-50/50 px-4 py-3.5 text-sm text-zinc-900 outline-none focus:border-orbitus-gold/50 dark:border-white/10 dark:bg-[#0a0a0a] dark:text-white"
                      >
                        <option value="all">Entire Campus (All)</option>
                        <option value="students">Enrolled Students Only</option>
                        <option value="faculty">Faculty & Staff Only</option>
                        <option value="parents">Guardians & Parents Only</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-white/60">Channel / Category</label>
                    <select 
                      value={pubCategory}
                      onChange={(e) => setPubCategory(e.target.value)}
                      className="w-full rounded-2xl border border-zinc-200 bg-zinc-50/50 px-4 py-3.5 text-sm text-zinc-900 outline-none focus:border-orbitus-gold/50 dark:border-white/10 dark:bg-[#0a0a0a] dark:text-white"
                    >
                      <option value="cat_academics">Academic & Examination</option>
                      <option value="cat_events">Events & Extracurriculars</option>
                      <option value="cat_attendance">Campus Life & Attendance</option>
                      <option value="cat_alerts">Emergency & Facilities</option>
                      <option value="cat_admin">Bursary & Administration</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-white/60">Circular Content</label>
                    <textarea 
                      required 
                      rows={5}
                      value={pubBody}
                      onChange={(e) => setPubBody(e.target.value)}
                      placeholder="Detail the announcement specifications here..." 
                      className="w-full resize-none rounded-2xl border border-zinc-200 bg-zinc-50/50 px-4 py-3.5 text-sm text-zinc-900 outline-none transition-all focus:border-orbitus-gold/50 focus:ring-2 focus:ring-orbitus-gold/20 dark:border-white/10 dark:bg-white/[0.03] dark:text-white placeholder:text-zinc-400 dark:placeholder:text-white/20" 
                    />
                  </div>
                  
                  {pubError && (
                    <p className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-400">{pubError}</p>
                  )}
                  
                  <div className="flex justify-end pt-2">
                    <button 
                      type="submit" 
                      disabled={pubSubmitting}
                      className="inline-flex items-center gap-2 rounded-full border border-orbitus-gold/40 bg-orbitus-gold px-6 py-3 text-xs font-bold uppercase tracking-wider text-zinc-950 shadow-[0_0_25px_rgba(212,175,55,0.3)] transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
                    >
                      {pubSubmitting ? <Loader2 className="h-4 w-4 animate-spin text-zinc-950" /> : <Send className="h-4 w-4 text-zinc-950" />}
                      Transmit Notice
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content Stream */}
      {loading ? (
        <div className="flex min-h-[300px] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-orbitus-gold" />
        </div>
      ) : notices.length === 0 ? (
        /* Empty State: Double-Bezel Architectural Luxury Card */
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }} 
          animate={{ opacity: 1, scale: 1 }} 
          transition={{ duration: 0.7, ease: [0.21, 0.47, 0.32, 0.98] }}
          className="rounded-[2.5rem] border border-zinc-200/80 bg-zinc-50/50 p-2 dark:border-white/5 dark:bg-white/[0.015] backdrop-blur-2xl shadow-sm"
        >
          <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-[2rem] border border-zinc-200/60 bg-white px-8 py-20 text-center dark:border-white/[0.06] dark:bg-[#070707]">
            {/* Ambient Radial Glow */}
            <div className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 h-44 w-44 rounded-full bg-orbitus-gold/10 blur-[60px]" />

            <div className="relative mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-orbitus-gold/30 bg-orbitus-gold/10 text-orbitus-gold shadow-[0_0_25px_rgba(212,175,55,0.2)]">
              <FileText strokeWidth={1.5} className="h-7 w-7" />
            </div>

            <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-orbitus-gold">
              Live Feed
            </span>
            <h3 className="mt-2 text-2xl font-light tracking-tight text-zinc-900 dark:text-white">
              All Systems <span className="font-semibold text-orbitus-gold">Nominal</span>
            </h3>
            <p className="mt-2 max-w-sm text-xs font-light tracking-wide text-zinc-500 dark:text-white/40 leading-relaxed">
              No active bulletins or emergency notices dispatched for your clearance. New campus announcements will arrive in real time.
            </p>
          </div>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 gap-5">
          {notices.map((notice, i) => (
            <motion.div 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: i * 0.05, duration: 0.6 }}
              key={notice.id} 
              className="rounded-[2.5rem] border border-zinc-200/80 bg-zinc-50/50 p-1.5 dark:border-white/5 dark:bg-white/[0.015] backdrop-blur-2xl transition-transform duration-500 hover:scale-[1.01]"
            >
              <div className={`relative overflow-hidden rounded-[2rem] border bg-white p-6 sm:p-8 dark:bg-[#070707] ${
                notice.is_pinned ? "border-orbitus-gold/40 shadow-[0_0_30px_rgba(212,175,55,0.1)]" : "border-zinc-200/60 dark:border-white/[0.06]"
              }`}>
                {notice.is_pinned && (
                  <div className="absolute top-4 right-6 flex items-center gap-1.5 rounded-full border border-orbitus-gold/40 bg-orbitus-gold/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-orbitus-gold shadow-[0_0_12px_rgba(212,175,55,0.2)]">
                    <Pin className="h-3 w-3" /> Pinned
                  </div>
                )}
                
                <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                  <div className="flex-1 pr-12">
                    <h3 className="text-xl font-medium tracking-tight text-zinc-900 dark:text-white">{notice.title}</h3>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-white/40">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-orbitus-gold" />
                        {new Date(notice.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                      {notice.created_by_user && (
                        <span>By {notice.created_by_user.full_name || 'Administration'}</span>
                      )}
                      <span className="capitalize opacity-75">Target: {notice.target_audience}</span>
                    </div>
                  </div>
                  
                  <div className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${getPriorityColor(notice.priority)}`}>
                    {notice.priority === 'emergency' && <AlertTriangle className="h-3.5 w-3.5" />}
                    {notice.priority}
                  </div>
                </div>
                
                <div className="prose prose-sm max-w-none text-zinc-600 dark:text-zinc-300 leading-relaxed font-light">
                  {notice.body.split('\n').map((paragraph, idx) => (
                    <p key={idx} className="mb-2 last:mb-0">{paragraph}</p>
                  ))}
                </div>
                
                {notice.attachment_url && (
                  <div className="mt-6 border-t border-zinc-100 dark:border-white/5 pt-4">
                    <a 
                      href={notice.attachment_url} 
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-orbitus-gold/30 bg-orbitus-gold/10 px-4 py-2 text-xs font-medium text-orbitus-gold transition-all hover:bg-orbitus-gold/20"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download Attachment
                    </a>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
