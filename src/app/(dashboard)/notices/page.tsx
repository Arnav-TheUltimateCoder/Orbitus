"use client";

import { useState, useEffect } from "react";
import { AlertTriangle, Bell, Pin, FileText, Download, Calendar, Loader2, Send } from "lucide-react";
import { useCampusStore } from "@/context/CampusContext";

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
      case "emergency": return "bg-red-500/10 text-red-500 border-red-500/20";
      case "urgent": return "bg-orange-500/10 text-orange-500 border-orange-500/20";
      case "normal": return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      default: return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    }
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col space-y-6 overflow-y-auto pr-2 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Bell className="h-6 w-6 text-emerald-500" />
            Campus Notices
          </h1>
          <p className="text-sm text-gray-500 dark:text-white/50 mt-1">
            Official circulars, announcements, and alerts.
          </p>
        </div>
        
        {canPublish && (
          <button 
            onClick={() => setShowPublisher(!showPublisher)}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
          >
            {showPublisher ? "Cancel Draft" : "New Notice"}
          </button>
        )}
      </div>

      {showPublisher && canPublish && (
        <form onSubmit={handlePublish} className="rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-orbitus-dark p-6 shadow-sm animate-in fade-in slide-in-from-top-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Send className="h-5 w-5 text-emerald-500" /> Compose Circular
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Title</label>
              <input 
                type="text" 
                required 
                value={pubTitle}
                onChange={(e) => setPubTitle(e.target.value)}
                placeholder="e.g. Winter Break Schedule" 
                className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2 text-sm text-gray-900 dark:text-white outline-none focus:border-emerald-500 dark:border-white/10" 
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Priority</label>
                <select 
                  value={pubPriority}
                  onChange={(e) => setPubPriority(e.target.value as any)}
                  className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2 text-sm text-gray-900 dark:text-white outline-none focus:border-emerald-500 dark:border-white/10"
                >
                  <option value="low">Low Priority</option>
                  <option value="normal">Normal</option>
                  <option value="urgent">Urgent</option>
                  <option value="emergency">Emergency Alert</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Audience</label>
                <select 
                  value={pubAudience}
                  onChange={(e) => setPubAudience(e.target.value as any)}
                  className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2 text-sm text-gray-900 dark:text-white outline-none focus:border-emerald-500 dark:border-white/10"
                >
                  <option value="all">Everyone</option>
                  <option value="students">Students Only</option>
                  <option value="faculty">Faculty Only</option>
                  <option value="parents">Parents Only</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Category (Push Tag)</label>
              <select 
                value={pubCategory}
                onChange={(e) => setPubCategory(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2 text-sm text-gray-900 dark:text-white outline-none focus:border-emerald-500 dark:border-white/10"
              >
                <option value="cat_alerts">Emergency & Campus Alerts</option>
                <option value="cat_academics">Academic & Exams</option>
                <option value="cat_attendance">Daily Attendance & Gate Passes</option>
                <option value="cat_events">Events & Extracurriculars</option>
                <option value="cat_admin">Fee & Administration Notices</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Content</label>
              <textarea 
                required 
                rows={5}
                value={pubBody}
                onChange={(e) => setPubBody(e.target.value)}
                placeholder="Write the full circular body here..." 
                className="w-full resize-none rounded-lg border border-gray-300 bg-transparent px-4 py-2 text-sm text-gray-900 dark:text-white outline-none focus:border-emerald-500 dark:border-white/10" 
              />
            </div>
            
            {pubError && <p className="text-sm text-red-500">{pubError}</p>}
            
            <div className="flex justify-end pt-2">
              <button 
                type="submit" 
                disabled={pubSubmitting}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
              >
                {pubSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                Publish & Notify
              </button>
            </div>
          </div>
        </form>
      )}

      {loading ? (
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
        </div>
      ) : notices.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 dark:border-white/10 p-8 text-center">
          <FileText className="h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">No notices yet</h3>
          <p className="mt-1 max-w-sm text-sm text-gray-500">There are no circulars or announcements matching your role at this time.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {notices.map((notice) => (
            <div 
              key={notice.id} 
              className={`relative rounded-xl border bg-white dark:bg-orbitus-dark p-5 shadow-sm transition-all hover:shadow-md ${
                notice.is_pinned ? "border-emerald-500/50 dark:border-emerald-500/50" : "border-gray-200 dark:border-white/10"
              }`}
            >
              {notice.is_pinned && (
                <div className="absolute -top-3 right-4 flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400">
                  <Pin className="h-3 w-3" /> Pinned
                </div>
              )}
              
              <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white pr-10">{notice.title}</h3>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-white/50">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(notice.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    {notice.created_by_user && (
                      <span className="flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5" />
                        By {notice.created_by_user.full_name || 'Admin'}
                      </span>
                    )}
                    <span className="capitalize opacity-80">â€¢ Audience: {notice.target_audience}</span>
                  </div>
                </div>
                
                <div className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold capitalize ${getPriorityColor(notice.priority)}`}>
                  {notice.priority === 'emergency' && <AlertTriangle className="h-3.5 w-3.5" />}
                  {notice.priority}
                </div>
              </div>
              
              <div className="prose prose-sm max-w-none text-gray-600 dark:text-gray-300">
                {notice.body.split('\n').map((paragraph, i) => (
                  <p key={i} className="mb-2 last:mb-0">{paragraph}</p>
                ))}
              </div>
              
              {notice.attachment_url && (
                <div className="mt-4 border-t border-gray-100 dark:border-white/10 pt-4">
                  <a 
                    href={notice.attachment_url} 
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 transition-colors hover:bg-gray-200 dark:hover:bg-gray-700"
                  >
                    <Download className="h-4 w-4" />
                    Download Attachment
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

