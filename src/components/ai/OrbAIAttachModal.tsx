"use client";

import { useState } from "react";
import { X, FileText, Sparkles, BookOpen, Layers, CheckCircle, Upload } from "lucide-react";

interface OrbAIAttachModalProps {
  isOpen: boolean;
  onClose: () => void;
  attachedText: string;
  onSave: (text: string, actionPrompt?: string) => void;
}

export function OrbAIAttachModal({
  isOpen,
  onClose,
  attachedText,
  onSave,
}: OrbAIAttachModalProps) {
  const [content, setContent] = useState(attachedText || "");

  if (!isOpen) return null;

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const estimatedTokens = Math.round(wordCount * 1.3);

  const handleApplyAction = (actionPrompt: string) => {
    onSave(content, actionPrompt);
    onClose();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        setContent(text);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative z-10 w-full max-w-2xl rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#0c0c0c] animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-white/5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/10 text-[#946E1E] dark:bg-orbitus-gold/10 dark:text-orbitus-gold">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                Study Material Workbench
              </h3>
              <p className="text-xs text-zinc-500 dark:text-white/40">
                Paste study notes, lecture excerpts, or homework text
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-full p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:text-white/40 dark:hover:bg-white/10 dark:hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Textarea */}
        <div className="mt-4">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Paste your study notes, textbook paragraph, lecture summary, or code snippet here..."
            className="h-52 w-full resize-none rounded-2xl border border-zinc-200 bg-zinc-50/50 p-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#946E1E] focus:bg-white focus:outline-none dark:border-white/10 dark:bg-[#141414] dark:text-zinc-100 dark:placeholder:text-white/30 dark:focus:border-orbitus-gold transition-colors"
          />

          {/* Stats & Upload File */}
          <div className="mt-2.5 flex items-center justify-between text-xs text-zinc-500 dark:text-white/40">
            <div className="flex items-center gap-3">
              <span>{wordCount} words</span>
              <span>•</span>
              <span>~{estimatedTokens} tokens</span>
            </div>

            <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-[#946E1E] hover:underline dark:text-orbitus-gold">
              <Upload className="h-3.5 w-3.5" />
              Upload .txt / .md
              <input
                type="file"
                accept=".txt,.md,.json,.csv,.py,.js,.ts"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Quick Generative Actions */}
        <div className="mt-5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-white/40">
            Instant Study Power Actions:
          </span>

          <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              disabled={!content.trim()}
              onClick={() => handleApplyAction("Please provide a comprehensive Executive Summary and Cheat Sheet for these study notes with key definitions and common traps.")}
              className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-center text-xs font-semibold text-zinc-700 transition-all hover:border-[#946E1E] hover:bg-amber-500/5 disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.02] dark:text-zinc-300 dark:hover:border-orbitus-gold"
            >
              <Sparkles className="h-4 w-4 text-[#946E1E] dark:text-orbitus-gold" />
              <span>Summarize</span>
            </button>

            <button
              type="button"
              disabled={!content.trim()}
              onClick={() => handleApplyAction("Please generate 5 high-yield Active Recall Flashcards from these notes.")}
              className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-center text-xs font-semibold text-zinc-700 transition-all hover:border-[#946E1E] hover:bg-amber-500/5 disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.02] dark:text-zinc-300 dark:hover:border-orbitus-gold"
            >
              <Layers className="h-4 w-4 text-emerald-500" />
              <span>Make Flashcards</span>
            </button>

            <button
              type="button"
              disabled={!content.trim()}
              onClick={() => handleApplyAction("Please generate a 3-question Multiple Choice Practice Quiz testing the most difficult concepts in these notes.")}
              className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-center text-xs font-semibold text-zinc-700 transition-all hover:border-[#946E1E] hover:bg-amber-500/5 disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.02] dark:text-zinc-300 dark:hover:border-orbitus-gold"
            >
              <BookOpen className="h-4 w-4 text-blue-500" />
              <span>Create Quiz</span>
            </button>

            <button
              type="button"
              disabled={!content.trim()}
              onClick={() => handleApplyAction("Please identify the core formulas, laws, and common test pitfalls from these study notes.")}
              className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-center text-xs font-semibold text-zinc-700 transition-all hover:border-[#946E1E] hover:bg-amber-500/5 disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.02] dark:text-zinc-300 dark:hover:border-orbitus-gold"
            >
              <CheckCircle className="h-4 w-4 text-purple-500" />
              <span>Find Pitfalls</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 flex items-center justify-between pt-4 border-t border-zinc-100 dark:border-white/5">
          <button
            type="button"
            onClick={() => {
              setContent("");
              onSave("");
            }}
            className="text-xs font-semibold text-rose-500 hover:underline"
          >
            Clear Text
          </button>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onSave(content);
                onClose();
              }}
              className="rounded-xl bg-zinc-950 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              Attach to Chat
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
