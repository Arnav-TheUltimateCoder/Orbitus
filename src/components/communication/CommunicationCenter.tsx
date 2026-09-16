"use client";

import React, { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useCampusStore } from "@/context/CampusContext";
import {
  Bell, Megaphone, MessageSquare, Send, Search, Plus, Users,
  ArrowLeft, ChevronRight, AlertTriangle, CheckCircle2, Clock,
  Mail, MessageCircle, Filter, X, Pin
} from "lucide-react";

interface Notice {
  id: string; title: string; content: string; category: string;
  priority: string; published_at: string; target_roles: string[] | null;
}

interface Message {
  id: string; channel: string; subject: string; body: string;
  is_read: boolean; created_at: string; sender?: { full_name: string };
}

const DEMO_NOTICES: Notice[] = [
  { id: "1", title: "Route 14 Live Tracking Enabled", content: "Parents can now track Bus Route 14 in real-time via the Orbitus Parent dashboard.", category: "transport", priority: "normal", published_at: "2026-09-15T10:00:00Z", target_roles: ["parent"] },
  { id: "2", title: "Inter-School Science Olympiad", content: "Selections for the regional Science Olympiad begin next week. Interested students from Grade 9 and 10 may register with Mrs. Rao.", category: "academic", priority: "normal", published_at: "2026-09-14T08:00:00Z", target_roles: ["parent", "student", "teacher"] },
  { id: "3", title: "Term 2 Fee Window Open", content: "Zero-fee UPI payment for Term 2 dues is now active. Pay directly via the Parent dashboard with 0% processing charges.", category: "general", priority: "high", published_at: "2026-09-13T12:00:00Z", target_roles: ["parent"] },
  { id: "4", title: "Emergency: Water Supply Disrupted", content: "The municipal water supply has been temporarily disrupted. Packaged water is being arranged. Students are advised to bring extra water bottles tomorrow.", category: "urgent", priority: "critical", published_at: "2026-09-16T07:30:00Z", target_roles: null },
  { id: "5", title: "Parent-Teacher Meeting Schedule", content: "PTM for Grade 9 and 10 will be held on Saturday, September 20th from 10:00 AM to 1:00 PM. Attendance is mandatory.", category: "event", priority: "high", published_at: "2026-09-12T09:00:00Z", target_roles: ["parent", "teacher"] },
];

const DEMO_MESSAGES: Message[] = [
  { id: "m1", channel: "parent_inquiry", subject: "Bus delay query", body: "My child's bus Route 14 was 15 minutes late yesterday. Is this expected?", is_read: false, created_at: "2026-09-16T07:00:00Z", sender: { full_name: "Vikram Sharma" } },
  { id: "m2", channel: "parent_inquiry", subject: "Fee receipt request", body: "I need a duplicate receipt for Term 1 payment. Can you please re-issue?", is_read: true, created_at: "2026-09-15T14:00:00Z", sender: { full_name: "Meena Iyer" } },
  { id: "m3", channel: "staff_circular", subject: "Half-yearly exam duty roster", body: "Please check the duty roster posted on the staff notice board. Confirm your availability by Thursday.", is_read: false, created_at: "2026-09-15T11:00:00Z", sender: { full_name: "Dr. Priya Venkatesh" } },
  { id: "m4", channel: "student_doubt", subject: "Chapter 5 doubts", body: "I have a doubt in the photosynthesis chapter about the light-dependent reactions. Can we discuss this in the next class?", is_read: true, created_at: "2026-09-14T16:00:00Z", sender: { full_name: "Aarav Sharma" } },
];

type Tab = "notices" | "messages" | "compose";

export default function CommunicationCenter() {
  const { setRole } = useCampusStore();
  const [activeTab, setActiveTab] = useState<Tab>("notices");
  const [notices, setNotices] = useState<Notice[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [showCompose, setShowCompose] = useState(false);
  const [loading, setLoading] = useState(true);

  // Compose state
  const [composeTitle, setComposeTitle] = useState("");
  const [composeContent, setComposeContent] = useState("");
  const [composeCategory, setComposeCategory] = useState("general");
  const [composePriority, setComposePriority] = useState("normal");
  const [composeTargets, setComposeTargets] = useState<string[]>([]);

  const fetchNotices = useCallback(async () => {
    try {
      const { data, error } = await supabase.from("notices").select("*").order("published_at", { ascending: false }).limit(30);
      if (error || !data?.length) { setNotices(DEMO_NOTICES); return; }
      setNotices(data as Notice[]);
    } catch { setNotices(DEMO_NOTICES); }
  }, []);

  const fetchMessages = useCallback(async () => {
    try {
      const { data, error } = await supabase.from("messages").select("*, sender:users!sender_id(full_name)").order("created_at", { ascending: false }).limit(30);
      if (error || !data?.length) { setMessages(DEMO_MESSAGES); return; }
      setMessages(data as unknown as Message[]);
    } catch { setMessages(DEMO_MESSAGES); }
  }, []);

  useEffect(() => {
    Promise.all([fetchNotices(), fetchMessages()]).finally(() => setLoading(false));
  }, [fetchNotices, fetchMessages]);

  const filteredNotices = notices.filter(n => {
    const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) || n.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === "all" || n.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const unreadMessages = messages.filter(m => !m.is_read).length;
  const categories = ["all", "general", "academic", "transport", "event", "urgent", "administrative"];

  const priorityStyle = (p: string) => {
    switch (p) {
      case "critical": return "bg-rose-100 text-rose-800 border-rose-200";
      case "high": return "bg-amber-50 text-amber-800 border-amber-200";
      default: return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  const handlePublishNotice = async () => {
    if (!composeTitle.trim()) return;
    try {
      await supabase.from("notices").insert({
        title: composeTitle,
        content: composeContent,
        category: composeCategory,
        priority: composePriority,
        target_roles: composeTargets.length ? composeTargets : null,
      });
    } catch { /* demo fallback */ }
    const newNotice: Notice = {
      id: `new-${Date.now()}`, title: composeTitle, content: composeContent,
      category: composeCategory, priority: composePriority,
      published_at: new Date().toISOString(), target_roles: composeTargets.length ? composeTargets : null,
    };
    setNotices(prev => [newNotice, ...prev]);
    setComposeTitle(""); setComposeContent(""); setShowCompose(false);
  };

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    const now = new Date();
    const diffHrs = Math.floor((now.getTime() - d.getTime()) / 3600000);
    if (diffHrs < 1) return "Just now";
    if (diffHrs < 24) return `${diffHrs}h ago`;
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <button onClick={() => setRole("admin")} className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900 mb-3">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Command Center
          </button>
          <h1 className="text-3xl font-black tracking-tight text-slate-950">Communication Center</h1>
          <p className="mt-1 text-sm text-slate-500">{notices.length} notices · {unreadMessages} unread messages</p>
        </div>
        <button onClick={() => setShowCompose(true)} className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold flex items-center gap-2 transition-all active:scale-95">
          <Plus className="w-4 h-4" /> New Announcement
        </button>
      </div>

      {/* Tab Switcher */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl">
        {([
          { id: "notices" as Tab, label: "Announcements", icon: <Megaphone className="w-4 h-4" /> },
          { id: "messages" as Tab, label: "Messages", icon: <MessageSquare className="w-4 h-4" />, badge: unreadMessages },
        ]).map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === t.id ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
            {t.icon} {t.label}
            {t.badge ? <span className="ml-1 px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">{t.badge}</span> : null}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" /></div>
      ) : (
        <>
          {/* ANNOUNCEMENTS */}
          {activeTab === "notices" && (
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-3 w-4 h-4 text-slate-400" />
                  <input type="text" placeholder="Search announcements..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
                <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium">
                  {categories.map(c => <option key={c} value={c}>{c === "all" ? "All Categories" : c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                </select>
              </div>

              {filteredNotices.map(n => (
                <div key={n.id} className={`p-5 rounded-2xl border transition-all hover:shadow-sm ${priorityStyle(n.priority)}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        {n.priority === "critical" && <AlertTriangle className="w-4 h-4 text-rose-600" />}
                        <h3 className="font-bold text-slate-900">{n.title}</h3>
                        <span className="px-2 py-0.5 rounded-full bg-white/60 text-[10px] font-bold uppercase">{n.category}</span>
                      </div>
                      <p className="text-sm mt-2 leading-relaxed">{n.content}</p>
                      <div className="flex items-center gap-3 mt-3 text-xs text-slate-500">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {formatTime(n.published_at)}</span>
                        {n.target_roles && <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {n.target_roles.join(", ")}</span>}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* MESSAGES */}
          {activeTab === "messages" && (
            <div className="space-y-3">
              {messages.map(m => (
                <div key={m.id} className={`p-4 rounded-2xl border transition-all hover:shadow-sm ${m.is_read ? "bg-white border-slate-200" : "bg-blue-50 border-blue-200"}`}>
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      m.channel === "parent_inquiry" ? "bg-emerald-100 text-emerald-700" :
                      m.channel === "student_doubt" ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"
                    }`}>
                      {m.sender?.full_name?.split(" ").map(n => n[0]).join("").slice(0, 2) || "??"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-bold text-sm text-slate-900">{m.sender?.full_name || "Unknown"}</p>
                        <span className="text-xs text-slate-400">{formatTime(m.created_at)}</span>
                      </div>
                      <p className="text-sm font-medium text-slate-700 mt-0.5">{m.subject}</p>
                      <p className="text-xs text-slate-500 mt-1 truncate">{m.body}</p>
                      <span className={`inline-block mt-2 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        m.channel === "parent_inquiry" ? "bg-emerald-100 text-emerald-700" :
                        m.channel === "student_doubt" ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"
                      }`}>{m.channel.replace("_", " ")}</span>
                    </div>
                    {!m.is_read && <div className="w-2.5 h-2.5 rounded-full bg-blue-500 mt-2 shrink-0" />}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* COMPOSE MODAL */}
      {showCompose && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black text-slate-900">New Announcement</h2>
              <button onClick={() => setShowCompose(false)} className="p-2 hover:bg-slate-100 rounded-xl"><X className="w-5 h-5" /></button>
            </div>
            <input type="text" placeholder="Announcement title..." value={composeTitle} onChange={e => setComposeTitle(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            <textarea placeholder="Write your announcement content..." value={composeContent} onChange={e => setComposeContent(e.target.value)} rows={4}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            <div className="flex gap-3">
              <select value={composeCategory} onChange={e => setComposeCategory(e.target.value)} className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm">
                {categories.filter(c => c !== "all").map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
              <select value={composePriority} onChange={e => setComposePriority(e.target.value)} className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm">
                <option value="low">Low Priority</option>
                <option value="normal">Normal</option>
                <option value="high">High Priority</option>
                <option value="critical">Critical / Emergency</option>
              </select>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="text-xs font-bold text-slate-500 py-1">Target:</span>
              {["parent", "teacher", "student", "staff"].map(r => (
                <button key={r} onClick={() => setComposeTargets(prev => prev.includes(r) ? prev.filter(t => t !== r) : [...prev, r])}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${composeTargets.includes(r) ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                  {r}
                </button>
              ))}
            </div>
            <button onClick={handlePublishNotice} disabled={!composeTitle.trim()}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 text-white disabled:text-slate-400 text-sm font-bold flex items-center justify-center gap-2 transition-all">
              <Send className="w-4 h-4" /> Publish Announcement
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
