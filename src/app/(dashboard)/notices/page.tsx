"use client";

import { useState, useMemo, useEffect } from "react";
import { 
  AlertTriangle, Pin, FileText, Download, Calendar, 
  Send, Plus, X, Search, CheckCircle2, Trash2, Tag, Shield
} from "lucide-react";
import { useCampusStore } from "@/context/CampusContext";
import { motion, AnimatePresence } from "framer-motion";
import type { SchoolNotice } from "@/types";
import { queueMutation } from "@/lib/syncOutbox";

export default function NoticesPage() {
  const { role, schoolId, notices: storeNotices, addNotice, deleteNotice } = useCampusStore();
  const [liveNotices, setLiveNotices] = useState<SchoolNotice[] | null>(null);
  
  // Filtering & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  
  // Composer State
  const [showPublisher, setShowPublisher] = useState(false);
  const [pubTitle, setPubTitle] = useState("");
  const [pubContent, setPubContent] = useState("");
  const [pubPriority, setPubPriority] = useState<"high" | "normal">("normal");
  const [pubCategory, setPubCategory] = useState<"Urgent" | "Transit" | "Academic" | "Event">("Academic");
  const [pubSubmitting, setPubSubmitting] = useState(false);
  const [successToast, setSuccessToast] = useState("");

  const canPublish = role === "admin" || role === "teacher" || role === "receptionist";
  const activeNotices = liveNotices ?? storeNotices;

  useEffect(() => {
    fetch("/api/notices")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.notices)) {
          setLiveNotices(
            data.notices.map((n: any) => ({
              id: n.id,
              title: n.title,
              category: n.category === "transport" ? "Transit" : n.category === "urgent" ? "Urgent" : n.category === "event" ? "Event" : "Academic",
              date: (n.published_at || n.created_at || "").slice(0, 10),
              priority: n.priority === "high" || n.priority === "urgent" || n.priority === "critical" ? "high" : "normal",
              content: n.content,
              author: n.publisher?.full_name || "School Administration",
            }))
          );
        }
      })
      .catch(() => {});
  }, [schoolId]);

  const handleDeleteNotice = async (id: string) => {
    deleteNotice(id);
    setLiveNotices((prev) => (prev ? prev.filter((n) => n.id !== id) : null));
    await fetch(`/api/notices?id=${encodeURIComponent(id)}`, { method: "DELETE" }).catch(() => {});
  };

  // Filtered Notices
  const filteredNotices = useMemo(() => {
    return activeNotices.filter((n) => {
      const matchesSearch = 
        n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.content.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = 
        activeCategory === "all" || 
        n.category.toLowerCase() === activeCategory.toLowerCase();

      return matchesSearch && matchesCategory;
    });
  }, [activeNotices, searchQuery, activeCategory]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pubTitle.trim() || !pubContent.trim()) return;
    
    setPubSubmitting(true);

    try {
      const payload = {
        title: pubTitle.trim(),
        content: pubContent.trim(),
        priority: pubPriority === "high" ? "urgent" : "normal",
        target_audience: "all",
        category: pubCategory.toLowerCase(),
        ...(schoolId ? { school_id: schoolId } : {}),
      };

      const res = await fetch("/api/notices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }).catch(() => null);

      if (res && res.ok) {
        const data = await res.json();
        const created = data.notice;
        if (created) {
          addNotice({
            id: created.id,
            title: created.title,
            content: created.content,
            priority: pubPriority,
            category: pubCategory,
            author: role === "admin" ? "Principal's Office" : "Staff Desk",
          });
        }
      } else {
        addNotice({
          title: pubTitle.trim(),
          content: pubContent.trim(),
          priority: pubPriority,
          category: pubCategory,
          author: role === "admin" ? "Principal's Office" : "Staff Desk",
        });
        queueMutation("notice", {
          title: pubTitle.trim(),
          content: pubContent.trim(),
          priority: pubPriority === "high" ? "urgent" : "normal",
          target_audience: "all",
        });
      }

      setShowPublisher(false);
      setPubTitle("");
      setPubContent("");
      setSuccessToast("Official circular published and broadcast across the school network.");
      setTimeout(() => setSuccessToast(""), 4000);
    } finally {
      setPubSubmitting(false);
    }
  };

  const getPriorityBadge = (priority: string, category: string) => {
    if (priority === "high" || category === "Urgent") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.2)]">
          <AlertTriangle className="h-3 w-3" /> Urgent Alert
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-orbitus-gold/30 bg-orbitus-gold/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-orbitus-gold shadow-[0_0_15px_rgba(212,175,55,0.15)]">
        Official Bulletin
      </span>
    );
  };

  const categories = [
    { key: "all", label: "All Bulletins" },
    { key: "academic", label: "Academic & Exams" },
    { key: "transit", label: "Bus & Safety" },
    { key: "event", label: "Events & Athletics" },
    { key: "urgent", label: "Priority Alerts" },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-32 pt-2">
      {/* Header Section */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-6"
      >
        <div>
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-orbitus-gold" />
            <span className="text-[11px] font-bold tracking-[0.25em] uppercase text-orbitus-gold">
              Broadcast Dispatch
            </span>
          </div>
          <h1 className="mt-2 text-3xl font-light tracking-tight text-white md:text-4xl">
            School <span className="font-serif italic font-light text-orbitus-gold">Bulletins & Notices</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400 font-light">
            Verified academic circulars, school event notices, and priority alerts.
          </p>
        </div>
        
        {canPublish && (
          <button 
            onClick={() => setShowPublisher(!showPublisher)}
            className="group relative inline-flex items-center gap-2 rounded-full border border-orbitus-gold/40 bg-orbitus-gold/10 px-5 py-2.5 text-xs font-semibold tracking-wider uppercase text-orbitus-gold shadow-[0_0_20px_rgba(212,175,55,0.15)] transition-all duration-300 hover:scale-105 active:scale-95 hover:bg-orbitus-gold/20 hover:border-orbitus-gold"
          >
            {showPublisher ? (
              <>
                <X className="h-3.5 w-3.5" /> Cancel Draft
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" /> Compose Notice
              </>
            )}
          </button>
        )}
      </motion.div>

      {/* Success Toast */}
      <AnimatePresence>
        {successToast && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-3 text-xs font-medium text-emerald-400 flex items-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.15)]"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{successToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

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
            <div className="rounded-[2.5rem] border border-white/[0.08] bg-white/[0.02] p-2 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
              <form onSubmit={handlePublish} className="rounded-[calc(2.5rem-0.5rem)] border border-white/[0.06] bg-[#0A0A0E] p-6 sm:p-8 space-y-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
                  <h2 className="text-sm font-semibold tracking-wider uppercase text-white flex items-center gap-2">
                    <Send className="h-4 w-4 text-orbitus-gold" />
                    Compose Official Broadcast
                  </h2>
                  <span className="text-[10px] tracking-widest uppercase text-orbitus-gold font-bold">
                    Admin Clearance Active
                  </span>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-400">Notice Title</label>
                    <input 
                      type="text" 
                      required 
                      value={pubTitle}
                      onChange={(e) => setPubTitle(e.target.value)}
                      placeholder="e.g. Mid-Term Examination Schedule & Lab Guidelines 2026" 
                      className="w-full rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-sm text-white outline-none transition-all focus:border-orbitus-gold/50 focus:ring-2 focus:ring-orbitus-gold/20 placeholder:text-white/30" 
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-400">Category</label>
                      <select 
                        value={pubCategory}
                        onChange={(e) => setPubCategory(e.target.value as any)}
                        className="w-full rounded-2xl border border-white/10 bg-[#0E0E14] px-4 py-3.5 text-sm text-white outline-none focus:border-orbitus-gold/50"
                      >
                        <option value="Academic">Academic & Examination</option>
                        <option value="Event">Events & Extracurriculars</option>
                        <option value="Transit">Bus & Safe Transit</option>
                        <option value="Urgent">Priority & Safety Alert</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-400">Priority Level</label>
                      <select 
                        value={pubPriority}
                        onChange={(e) => setPubPriority(e.target.value as any)}
                        className="w-full rounded-2xl border border-white/10 bg-[#0E0E14] px-4 py-3.5 text-sm text-white outline-none focus:border-orbitus-gold/50"
                      >
                        <option value="normal">Standard Bulletin</option>
                        <option value="high">Urgent Alert (Highlighted)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-400">Circular Text</label>
                    <textarea 
                      required 
                      rows={5}
                      value={pubContent}
                      onChange={(e) => setPubContent(e.target.value)}
                      placeholder="Enter the full official notice instructions, dates, or guidelines here..." 
                      className="w-full resize-none rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-sm text-white outline-none transition-all focus:border-orbitus-gold/50 focus:ring-2 focus:ring-orbitus-gold/20 placeholder:text-white/30" 
                    />
                  </div>
                  
                  <div className="flex justify-end pt-2">
                    <button 
                      type="submit" 
                      disabled={pubSubmitting}
                      className="inline-flex items-center gap-2 rounded-full border border-orbitus-gold/40 bg-orbitus-gold px-6 py-3 text-xs font-bold uppercase tracking-wider text-black shadow-[0_0_25px_rgba(212,175,55,0.3)] transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
                    >
                      <Send className="h-4 w-4 text-black" />
                      Publish &amp; Broadcast
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search and Category Filter Strip */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((c) => (
            <button
              key={c.key}
              onClick={() => setActiveCategory(c.key)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold tracking-wider transition-all duration-300 ${
                activeCategory === c.key
                  ? "border border-orbitus-gold/40 bg-orbitus-gold/15 text-orbitus-gold shadow-[0_0_15px_rgba(212,175,55,0.15)]"
                  : "border border-white/10 bg-white/[0.02] text-zinc-400 hover:text-white hover:bg-white/[0.06]"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[240px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-500" />
          <input
            type="text"
            placeholder="Search circulars..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-full border border-white/10 bg-white/[0.03] pl-9 pr-4 py-2 text-xs text-white placeholder:text-zinc-500 outline-none focus:border-orbitus-gold/50 focus:ring-1 focus:ring-orbitus-gold/30"
          />
        </div>
      </div>

      {/* Notices Stream */}
      {filteredNotices.length === 0 ? (
        <div className="rounded-[2.5rem] border border-white/[0.08] bg-white/[0.02] p-2 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
          <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-[calc(2.5rem-0.5rem)] border border-white/[0.06] bg-[#0A0A0E] px-8 py-20 text-center shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-orbitus-gold/30 bg-orbitus-gold/10 text-orbitus-gold shadow-[0_0_25px_rgba(212,175,55,0.2)]">
              <FileText strokeWidth={1.5} className="h-7 w-7" />
            </div>
            <h3 className="text-xl font-medium tracking-tight text-white">No Matching Circulars</h3>
            <p className="mt-2 max-w-sm text-xs font-light text-zinc-400 leading-relaxed">
              No bulletins found matching your filter criteria. Try adjusting the category or search terms.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5">
          {filteredNotices.map((notice, i) => (
            <motion.div 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: i * 0.05, duration: 0.5 }}
              key={notice.id} 
              className="rounded-[2.5rem] border border-white/[0.08] bg-white/[0.02] p-1.5 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.6)] transition-all duration-300 hover:border-orbitus-gold/30"
            >
              <div className={`relative overflow-hidden rounded-[calc(2.5rem-0.5rem)] border bg-[#0A0A0E] p-6 sm:p-8 ${
                notice.priority === "high" 
                  ? "border-red-500/30 shadow-[0_0_30px_rgba(239,68,68,0.08)]" 
                  : "border-white/[0.06] shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]"
              }`}>
                
                <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                  <div className="flex-1 pr-4">
                    <div className="flex items-center gap-2.5 mb-2">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-orbitus-gold font-mono">
                        {notice.category}
                      </span>
                      <span className="text-zinc-600">•</span>
                      <span className="flex items-center gap-1.5 text-xs text-zinc-400">
                        <Calendar className="h-3.5 w-3.5 text-zinc-500" />
                        {notice.date}
                      </span>
                    </div>

                    <h3 className="text-xl font-medium tracking-tight text-white">{notice.title}</h3>
                    <p className="text-xs text-zinc-400 mt-1">
                      Issued by: <span className="text-zinc-300 font-medium">{notice.author}</span>
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    {getPriorityBadge(notice.priority, notice.category)}
                    
                    {canPublish && (
                      <button
                        onClick={() => handleDeleteNotice(notice.id)}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-zinc-500 hover:text-red-400 hover:border-red-500/30 hover:bg-red-500/10 transition-all"
                        title="Delete Notice"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                
                <div className="prose prose-sm max-w-none text-zinc-300 leading-relaxed font-light border-t border-white/[0.06] pt-4 mt-2">
                  {notice.content.split('\n').map((paragraph, idx) => (
                    <p key={idx} className="mb-2 last:mb-0 text-sm">{paragraph}</p>
                  ))}
                </div>
                
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
