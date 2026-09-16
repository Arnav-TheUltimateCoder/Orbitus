"use client";

import React, { useState, useEffect } from 'react';
import { 
  Megaphone, 
  MessageSquare, 
  Smartphone, 
  Send, 
  Search, 
  Filter, 
  Plus, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Loader2
} from 'lucide-react';

interface Announcement {
  id: string;
  title: string;
  content: string;
  target_audience: string;
  status: string;
  created_at: string;
  author_id?: string;
}

export default function CommsDashboard() {
  const [activeTab, setActiveTab] = useState<'announcements' | 'logs'>('announcements');
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAnnouncements = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('/api/v1/comms/announcements');
        if (response.ok) {
          const data = await response.json();
          setAnnouncements(data.data || []);
        } else {
          // fallback or handle error
          console.error("Failed to fetch announcements");
        }
      } catch (error) {
        console.error("Error fetching announcements:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnnouncements();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Communications</h1>
          <p className="text-slate-500">Manage school announcements and notification logs</p>
        </div>
        <button className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl font-medium transition-colors">
          <Plus className="w-4 h-4" />
          <span>New Message</span>
        </button>
      </div>

      {/* Stats/Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-2xl backdrop-blur bg-white/80 border border-slate-200/60 p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
              <Megaphone className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Active Announcements</p>
              <h3 className="text-2xl font-bold text-slate-800">12</h3>
            </div>
          </div>
        </div>
        
        <div className="rounded-2xl backdrop-blur bg-white/80 border border-slate-200/60 p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center text-green-600">
              <Smartphone className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">SMS Delivered (This Month)</p>
              <h3 className="text-2xl font-bold text-slate-800">4,521</h3>
            </div>
          </div>
        </div>

        <div className="rounded-2xl backdrop-blur bg-white/80 border border-slate-200/60 p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">WhatsApp Delivered</p>
              <h3 className="text-2xl font-bold text-slate-800">8,902</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="rounded-2xl backdrop-blur bg-white/80 border border-slate-200/60 shadow-sm overflow-hidden">
        {/* Tabs */}
        <div className="flex border-b border-slate-200/60 px-6">
          <button 
            className={`py-4 px-2 mr-6 font-medium text-sm border-b-2 transition-colors ${activeTab === 'announcements' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            onClick={() => setActiveTab('announcements')}
          >
            School Announcements
          </button>
          <button 
            className={`py-4 px-2 font-medium text-sm border-b-2 transition-colors ${activeTab === 'logs' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            onClick={() => setActiveTab('logs')}
          >
            Notification Logs
          </button>
        </div>

        {/* Toolbar */}
        <div className="p-4 border-b border-slate-200/60 bg-slate-50/50 flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search messages..." 
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200/60 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
            />
          </div>
          <button className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-800 bg-white border border-slate-200/60 rounded-xl px-3 py-2 shadow-sm w-full sm:w-auto justify-center">
            <Filter className="w-4 h-4" />
            Filter
          </button>
        </div>

        {/* Content */}
        <div className="p-0">
          {activeTab === 'announcements' && (
            <div className="divide-y divide-slate-200/60">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-12 text-slate-500">
                  <Loader2 className="w-8 h-8 animate-spin mb-4 text-indigo-500" />
                  <p>Loading announcements...</p>
                </div>
              ) : announcements.length > 0 ? (
                announcements.map((announcement) => (
                  <div key={announcement.id} className="p-6 hover:bg-slate-50/50 transition-colors">
                    <div className="flex flex-col sm:flex-row justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-slate-800">{announcement.title}</h4>
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                            {announcement.target_audience}
                          </span>
                        </div>
                        <p className="text-slate-600 text-sm line-clamp-2">{announcement.content}</p>
                      </div>
                      <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center text-sm text-slate-500 min-w-[120px]">
                        <div className="flex items-center gap-1.5 mb-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{new Date(announcement.created_at).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-emerald-600">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span className="font-medium capitalize">{announcement.status || 'Published'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-slate-500">
                  <Megaphone className="w-12 h-12 text-slate-300 mb-4" />
                  <h3 className="text-lg font-medium text-slate-700">No announcements yet</h3>
                  <p className="text-sm mt-1">Create your first announcement to reach students and parents.</p>
                  <button className="mt-4 text-indigo-600 font-medium hover:text-indigo-700">
                    + Create Announcement
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'logs' && (
            <div className="p-6">
              <div className="flex flex-col items-center justify-center py-12 text-slate-500">
                <AlertCircle className="w-12 h-12 text-slate-300 mb-4" />
                <h3 className="text-lg font-medium text-slate-700">No logs to display</h3>
                <p className="text-sm mt-1">Notification logs will appear here once messages are sent.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
