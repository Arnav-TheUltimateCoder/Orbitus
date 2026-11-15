"use client";

import { useState } from "react";
import { 
  Plus, 
  MessageSquare, 
  Trash2, 
  Download, 
  Search, 
  Sparkles, 
  ChevronLeft, 
  PanelLeftClose,
  PanelLeft,
  BookOpen,
  Layers,
  FileText,
  User,
  MoreHorizontal,
  Bot
} from "lucide-react";
import { useCampusStore } from "@/context/CampusContext";

export interface ChatSession {
  id: string;
  title: string;
  subject: string;
  mode: string;
  timestamp: number;
  messages: Array<{
    role: "user" | "assistant";
    content: string;
    reasoning?: string;
    model?: string;
  }>;
}

interface OrbAISessionSidebarProps {
  sessions: ChatSession[];
  activeSessionId: string;
  isOpen: boolean;
  onToggle: () => void;
  onSelectSession: (id: string) => void;
  onNewSession: () => void;
  onDeleteSession: (id: string) => void;
  onExportSession: (session: ChatSession) => void;
  onQuickFilterMode?: (mode: string) => void;
}

export function OrbAISessionSidebar({
  sessions,
  activeSessionId,
  isOpen,
  onToggle,
  onSelectSession,
  onNewSession,
  onDeleteSession,
  onExportSession,
  onQuickFilterMode,
}: OrbAISessionSidebarProps) {
  const { role } = useCampusStore();
  const [search, setSearch] = useState("");
  const [showSearchInput, setShowSearchInput] = useState(false);

  const filteredSessions = sessions.filter((s) =>
    s.title.toLowerCase().includes(search.toLowerCase()) ||
    s.subject.toLowerCase().includes(search.toLowerCase())
  );

  // Group by Time: Today, Previous 7 Days, Older
  const now = Date.now();
  const oneDay = 24 * 60 * 60 * 1000;
  const sevenDays = 7 * oneDay;

  const todaySessions = filteredSessions.filter((s) => now - s.timestamp < oneDay);
  const weekSessions = filteredSessions.filter((s) => now - s.timestamp >= oneDay && now - s.timestamp < sevenDays);
  const olderSessions = filteredSessions.filter((s) => now - s.timestamp >= sevenDays);

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={onToggle}
        />
      )}

      {/* Sidebar Panel - DeepSeek & ChatGPT Dark Luxury */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 sm:w-72 flex-col border-r border-zinc-800/80 bg-[#0e0e11] text-zinc-300 transition-all duration-300 lg:static lg:h-full lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:hidden"
        }`}
      >
        {/* Top Header: Brand, Search Icon, Sidebar Collapse Icon */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/10 text-[#946E1E] dark:bg-orbitus-gold/20 dark:text-orbitus-gold">
              <Bot className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold tracking-tight text-white">OrbAI</span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setShowSearchInput(!showSearchInput)}
              title="Search Chats"
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onToggle}
              title="Close Sidebar"
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* New Chat Button */}
        <div className="p-3">
          <button
            type="button"
            onClick={onNewSession}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 py-2.5 px-3 text-xs font-semibold text-white transition-all hover:bg-white/15 active:scale-98 border border-white/5 shadow-sm"
          >
            <Plus className="h-4 w-4 text-orbitus-gold" />
            New chat
          </button>
        </div>

        {/* Optional Search Bar */}
        {showSearchInput && (
          <div className="px-3 pb-2 animate-in fade-in duration-200">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-500" />
              <input
                type="text"
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search history..."
                className="h-8 w-full rounded-lg border border-white/10 bg-white/5 pl-8 pr-2 text-xs text-white placeholder:text-zinc-500 focus:border-orbitus-gold focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Quick Shortcut Pills (Flashcards, Quizzes, Summaries) */}
        <div className="px-3 py-1 space-y-0.5 text-xs text-zinc-400 border-b border-white/5 pb-2.5 mb-1">
          <button
            type="button"
            onClick={() => onQuickFilterMode?.("flashcards")}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 hover:bg-white/5 hover:text-white transition-colors"
          >
            <Layers className="h-3.5 w-3.5 text-amber-400" />
            <span>Flashcards Library</span>
          </button>
          <button
            type="button"
            onClick={() => onQuickFilterMode?.("quiz")}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 hover:bg-white/5 hover:text-white transition-colors"
          >
            <BookOpen className="h-3.5 w-3.5 text-emerald-400" />
            <span>Practice Quizzes</span>
          </button>
          <button
            type="button"
            onClick={() => onQuickFilterMode?.("summary")}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 hover:bg-white/5 hover:text-white transition-colors"
          >
            <FileText className="h-3.5 w-3.5 text-purple-400" />
            <span>Cheat Sheets</span>
          </button>
        </div>

        {/* Time-Grouped Chat Sessions */}
        <div className="flex-1 space-y-4 overflow-y-auto px-3 py-2 hide-scrollbar">
          
          {/* Today */}
          {todaySessions.length > 0 && (
            <div>
              <p className="px-2.5 pb-1.5 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">
                Today
              </p>
              <div className="space-y-0.5">
                {todaySessions.map((session) => (
                  <SessionRow
                    key={session.id}
                    session={session}
                    isActive={session.id === activeSessionId}
                    onSelect={() => onSelectSession(session.id)}
                    onExport={() => onExportSession(session)}
                    onDelete={() => onDeleteSession(session.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Previous 7 Days */}
          {weekSessions.length > 0 && (
            <div>
              <p className="px-2.5 pb-1.5 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">
                7 Days
              </p>
              <div className="space-y-0.5">
                {weekSessions.map((session) => (
                  <SessionRow
                    key={session.id}
                    session={session}
                    isActive={session.id === activeSessionId}
                    onSelect={() => onSelectSession(session.id)}
                    onExport={() => onExportSession(session)}
                    onDelete={() => onDeleteSession(session.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Older */}
          {olderSessions.length > 0 && (
            <div>
              <p className="px-2.5 pb-1.5 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">
                Previous 30 Days
              </p>
              <div className="space-y-0.5">
                {olderSessions.map((session) => (
                  <SessionRow
                    key={session.id}
                    session={session}
                    isActive={session.id === activeSessionId}
                    onSelect={() => onSelectSession(session.id)}
                    onExport={() => onExportSession(session)}
                    onDelete={() => onDeleteSession(session.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {filteredSessions.length === 0 && (
            <div className="py-12 text-center text-xs text-zinc-500">
              No previous chats found.
            </div>
          )}
        </div>

        {/* User Footer (ChatGPT & DeepSeek signature) */}
        <div className="p-3 border-t border-white/5 bg-[#09090c]">
          <div className="flex items-center justify-between rounded-xl p-2 hover:bg-white/5 transition-colors cursor-pointer group">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-amber-600 to-amber-300 text-black font-bold text-xs shadow-sm">
                AS
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  Arnav Shesh
                </p>
                <p className="text-[10px] text-zinc-400 capitalize">
                  {role || "Student"} • Orbitus Pro
                </p>
              </div>
            </div>

            <MoreHorizontal className="h-4 w-4 text-zinc-500 group-hover:text-zinc-300 shrink-0" />
          </div>
        </div>

      </aside>
    </>
  );
}

function SessionRow({
  session,
  isActive,
  onSelect,
  onExport,
  onDelete,
}: {
  session: ChatSession;
  isActive: boolean;
  onSelect: () => void;
  onExport: () => void;
  onDelete: () => void;
}) {
  return (
    <div
      onClick={onSelect}
      className={`group relative flex items-center justify-between rounded-xl px-2.5 py-2 text-xs transition-colors cursor-pointer ${
        isActive
          ? "bg-white/10 text-white font-medium"
          : "text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
      }`}
    >
      <span className="truncate pr-2">{session.title || "Untitled Session"}</span>

      {/* Hover action icons */}
      <div className="hidden group-hover:flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onExport();
          }}
          title="Export Markdown"
          className="p-1 hover:text-orbitus-gold text-zinc-400"
        >
          <Download className="h-3 w-3" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          title="Delete Chat"
          className="p-1 hover:text-rose-400 text-zinc-400"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
