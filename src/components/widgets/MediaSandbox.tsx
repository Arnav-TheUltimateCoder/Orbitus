"use client";

import React, { useState, useRef } from "react";
import { 
  Play, 
  Pause, 
  Settings, 
  MessageSquare, 
  Bookmark, 
  Timer, 
  Search, 
  PenTool, 
  CheckCircle,
  FileText
} from "lucide-react";

interface MediaSandboxProps {
  youtubeId: string;
  title: string;
}

export function MediaSandbox({ youtubeId, title }: MediaSandboxProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeTab, setActiveTab] = useState<"notes" | "transcript" | "scratchpad">("notes");
  const [pomodoroActive, setPomodoroActive] = useState(false);

  // In a real implementation, we would use the YouTube IFrame Player API
  // to control playback and get precise timestamps.
  const videoUrl = `https://www.youtube.com/embed/${youtubeId}?rel=0&modestbranding=1&controls=1&showinfo=0&autoplay=0`;

  return (
    <div className="flex h-[calc(100vh-10rem)] w-full overflow-hidden rounded-2xl border border-neutral-200 bg-black dark:border-neutral-800">
      
      {/* LEFT PANE: Cinematic Video Player */}
      <div className="relative flex flex-1 flex-col">
        {/* Top Video Overlay / Header */}
        <div className="absolute left-0 top-0 z-10 flex w-full items-center justify-between bg-gradient-to-b from-black/80 to-transparent p-4 text-white">
          <h2 className="text-lg font-bold drop-shadow-md">{title}</h2>
          <div className="flex gap-2">
            <button 
              onClick={() => setPomodoroActive(!pomodoroActive)}
              className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-bold backdrop-blur-md transition-colors ${
                pomodoroActive ? "bg-rose-500/80 text-white" : "bg-white/20 hover:bg-white/30"
              }`}
            >
              <Timer className="h-4 w-4" />
              {pomodoroActive ? "24:59" : "Start Focus"}
            </button>
            <button className="rounded-full bg-white/20 p-1.5 hover:bg-white/30 backdrop-blur-md">
              <Settings className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Player Container */}
        <div className="flex-1">
          <iframe 
            src={videoUrl}
            className="h-full w-full border-none"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title="Orbitus Embedded Player"
          />
        </div>

        {/* Bottom Control Bar Overlay */}
        <div className="absolute bottom-0 left-0 z-10 flex w-full items-center justify-between bg-gradient-to-t from-black/90 to-transparent px-4 pb-4 pt-12 text-white">
          <div className="flex items-center gap-4">
            <button className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold shadow-lg hover:bg-emerald-500">
              <MessageSquare className="h-4 w-4" /> Raise Doubt
            </button>
            <button className="flex items-center gap-2 rounded-lg bg-neutral-800/80 px-4 py-2 text-sm font-bold backdrop-blur-md hover:bg-neutral-700">
              <Bookmark className="h-4 w-4 text-amber-400" /> Save Formula
            </button>
          </div>
          
          <div className="flex items-center gap-3">
             <span className="rounded bg-black/50 px-2 py-1 text-xs font-mono font-bold text-neutral-300 backdrop-blur-sm">1.25x</span>
             <span className="rounded bg-black/50 px-2 py-1 text-xs font-bold text-emerald-400 backdrop-blur-sm">Board PYQ Active</span>
          </div>
        </div>
      </div>

      {/* RIGHT PANE: Deep-Focus Tools */}
      <div className="flex w-96 flex-col border-l border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
        
        {/* Tool Tabs */}
        <div className="flex border-b border-neutral-200 dark:border-neutral-800">
          <button 
            onClick={() => setActiveTab("notes")}
            className={`flex-1 border-b-2 py-3 text-sm font-bold transition-colors ${
              activeTab === "notes" ? "border-emerald-500 text-emerald-600 dark:text-emerald-400" : "border-transparent text-neutral-500 hover:bg-neutral-50 dark:hover:bg-neutral-900"
            }`}
          >
            Smart Notes
          </button>
          <button 
            onClick={() => setActiveTab("transcript")}
            className={`flex-1 border-b-2 py-3 text-sm font-bold transition-colors ${
              activeTab === "transcript" ? "border-emerald-500 text-emerald-600 dark:text-emerald-400" : "border-transparent text-neutral-500 hover:bg-neutral-50 dark:hover:bg-neutral-900"
            }`}
          >
            Transcript
          </button>
          <button 
            onClick={() => setActiveTab("scratchpad")}
            className={`flex-1 border-b-2 py-3 text-sm font-bold transition-colors ${
              activeTab === "scratchpad" ? "border-emerald-500 text-emerald-600 dark:text-emerald-400" : "border-transparent text-neutral-500 hover:bg-neutral-50 dark:hover:bg-neutral-900"
            }`}
          >
            Scratchpad
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-4">
          
          {activeTab === "notes" && (
            <div className="flex h-full flex-col">
              <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300">
                <strong>Pro Tip:</strong> Press <kbd className="rounded bg-emerald-200/50 px-1 font-mono text-xs dark:bg-emerald-800/50">Ctrl+Space</kbd> to insert a timestamp into your notes.
              </div>
              
              <div className="flex-1 rounded-lg border bg-neutral-50 p-3 dark:border-neutral-800 dark:bg-neutral-900">
                <p className="font-mono text-xs text-emerald-600 dark:text-emerald-400">@12:45</p>
                <p className="mt-1 text-sm text-neutral-700 dark:text-neutral-300">
                  Kepler's Second Law: A line segment joining a planet and the Sun sweeps out equal areas during equal intervals of time.
                </p>
              </div>

              <div className="mt-4 flex gap-2">
                <input 
                  type="text" 
                  placeholder="Take a note... (Ctrl+Space)" 
                  className="flex-1 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
                />
                <button className="rounded-lg bg-neutral-900 px-3 py-2 text-white dark:bg-white dark:text-neutral-900">
                  <FileText className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {activeTab === "transcript" && (
            <div className="flex h-full flex-col">
              <div className="relative mb-4">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
                <input 
                  type="text" 
                  placeholder="Search in video..." 
                  className="w-full rounded-lg border border-neutral-300 bg-neutral-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-500 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                />
              </div>
              <div className="space-y-4">
                <div className="rounded border-l-2 border-transparent pl-3 hover:border-emerald-500">
                  <span className="font-mono text-xs font-bold text-neutral-400">04:20</span>
                  <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">So now we look at the gravitational force formula...</p>
                </div>
                <div className="rounded border-l-2 border-emerald-500 bg-emerald-50/50 pl-3 dark:bg-emerald-950/20">
                  <span className="font-mono text-xs font-bold text-emerald-600">12:15</span>
                  <p className="mt-1 text-sm font-medium text-neutral-900 dark:text-white">And this leads us directly into Kepler's Laws.</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "scratchpad" && (
            <div className="flex h-full flex-col items-center justify-center rounded-lg border-2 border-dashed border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900/50">
              <PenTool className="mb-2 h-8 w-8 text-neutral-400" />
              <p className="text-center text-sm font-medium text-neutral-500">Shared Multiplayer Canvas<br/>Coming Soon</p>
            </div>
          )}

        </div>
      </div>

    </div>
  );
}
