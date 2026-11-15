"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { 
  Copy, 
  Check, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  BrainCircuit, 
  ChevronDown, 
  Globe 
} from "lucide-react";
import { OrbAIFlashcardsWidget, Flashcard } from "./OrbAIFlashcardsWidget";
import { OrbAIQuizWidget, QuizQuestion } from "./OrbAIQuizWidget";

interface OrbAIMessageRendererProps {
  content: string;
  role: "user" | "assistant";
  reasoning?: string;
  searchUsed?: boolean;
  timestamp?: number;
}

export function OrbAIMessageRenderer({ 
  content, 
  role, 
  reasoning: propReasoning,
  searchUsed 
}: OrbAIMessageRendererProps) {
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isThinkingOpen, setIsThinkingOpen] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSpeech = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      window.speechSynthesis.cancel();
      const cleanText = content
        .replace(/:::quiz[\s\S]*?:::/g, "Here is an interactive practice quiz.")
        .replace(/:::flashcards[\s\S]*?:::/g, "Here are your active recall flashcards.")
        .replace(/<think>[\s\S]*?<\/think>/g, "")
        .replace(/[*#`_]/g, "");

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    }
  };

  if (role === "user") {
    return (
      <div className="relative max-w-[85%] sm:max-w-[75%] rounded-[2rem] rounded-br-sm bg-zinc-950 p-5 text-[15px] leading-relaxed text-white shadow-sm dark:bg-white dark:text-zinc-950">
        <p className="whitespace-pre-wrap">{content}</p>
      </div>
    );
  }

  // Parse inline reasoning if present in raw text
  let extractedReasoning = propReasoning || "";
  let cleanContent = content;

  const thinkMatch = cleanContent.match(/<think>([\s\S]*?)<\/think>/i);
  if (thinkMatch) {
    extractedReasoning = thinkMatch[1].trim();
    cleanContent = cleanContent.replace(/<think>[\s\S]*?<\/think>/i, "").trim();
  }

  // Parse assistant response for interactive widgets
  let flashcardsData: Flashcard[] | null = null;
  let quizData: QuizQuestion[] | null = null;
  let textBefore = cleanContent;
  let textAfter = "";

  const flashcardRegex = /:::flashcards\s*([\s\S]*?)\s*:::/;
  const quizRegex = /:::quiz\s*([\s\S]*?)\s*:::/;

  const fcMatch = cleanContent.match(flashcardRegex);
  if (fcMatch) {
    try {
      const parsed = JSON.parse(fcMatch[1].trim());
      if (Array.isArray(parsed) && parsed.length > 0) {
        flashcardsData = parsed;
        const parts = cleanContent.split(flashcardRegex);
        textBefore = parts[0] || "";
        textAfter = parts[2] || "";
      }
    } catch (e) {}
  }

  const qMatch = cleanContent.match(quizRegex);
  if (qMatch && !flashcardsData) {
    try {
      const parsed = JSON.parse(qMatch[1].trim());
      if (Array.isArray(parsed) && parsed.length > 0) {
        quizData = parsed;
        const parts = cleanContent.split(quizRegex);
        textBefore = parts[0] || "";
        textAfter = parts[2] || "";
      }
    } catch (e) {}
  }

  return (
    <div className="group relative max-w-[90%] sm:max-w-[85%] rounded-[2rem] rounded-bl-sm border border-zinc-200 bg-zinc-50/70 p-6 text-[15px] leading-relaxed text-zinc-800 shadow-sm transition-all dark:border-white/5 dark:bg-white/[0.02] dark:text-gray-200">
      
      {/* DeepSeek-style Thinking Accordion */}
      {extractedReasoning && (
        <div className="mb-4 overflow-hidden rounded-2xl border border-purple-500/20 bg-purple-500/[0.03] p-3.5 dark:border-purple-500/30 dark:bg-purple-950/20">
          <button
            type="button"
            onClick={() => setIsThinkingOpen(!isThinkingOpen)}
            className="flex w-full items-center justify-between text-xs font-semibold text-purple-700 dark:text-purple-300 hover:opacity-80 transition-opacity"
          >
            <div className="flex items-center gap-2">
              <BrainCircuit className="h-4 w-4 text-purple-500 animate-pulse" />
              <span>Thought process (DeepThink)</span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-purple-600/70 dark:text-purple-400/70">
              <span>{isThinkingOpen ? "Collapse" : "Expand reasoning"}</span>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${isThinkingOpen ? "rotate-180" : ""}`} />
            </div>
          </button>
          
          {isThinkingOpen && (
            <div className="mt-3 border-l-2 border-purple-500/40 pl-3 pt-1 text-xs font-mono leading-relaxed text-zinc-600 dark:text-zinc-300 whitespace-pre-wrap animate-in fade-in duration-200">
              {extractedReasoning}
            </div>
          )}
        </div>
      )}

      {/* Academic / Web Search Citation Badge */}
      {searchUsed && (
        <div className="mb-3.5 inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-[11px] font-semibold text-blue-600 dark:bg-blue-500/20 dark:text-blue-300">
          <Globe className="h-3 w-3" />
          <span>Verified across Orbitus Academic Library & Syllabus Index</span>
        </div>
      )}

      {/* Text Before Widget */}
      {textBefore.trim() && (
        <div className="prose prose-sm md:prose-base prose-zinc dark:prose-invert max-w-none prose-p:leading-loose prose-pre:bg-zinc-950 prose-pre:text-zinc-100 prose-pre:rounded-2xl prose-a:text-[#946E1E] dark:prose-a:text-orbitus-gold prose-headings:tracking-tight">
          <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
            {textBefore}
          </ReactMarkdown>
        </div>
      )}

      {/* Render Flashcards Widget if detected */}
      {flashcardsData && (
        <OrbAIFlashcardsWidget cards={flashcardsData} />
      )}

      {/* Render Quiz Widget if detected */}
      {quizData && (
        <OrbAIQuizWidget questions={quizData} />
      )}

      {/* Text After Widget */}
      {textAfter.trim() && (
        <div className="mt-4 prose prose-sm md:prose-base prose-zinc dark:prose-invert max-w-none prose-p:leading-loose prose-pre:bg-zinc-950 prose-pre:text-zinc-100 prose-pre:rounded-2xl prose-a:text-[#946E1E] dark:prose-a:text-orbitus-gold prose-headings:tracking-tight">
          <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
            {textAfter}
          </ReactMarkdown>
        </div>
      )}

      {/* Action Footer (Copy, Read Aloud) */}
      <div className="mt-4 flex items-center justify-end gap-2 pt-3 border-t border-zinc-200/50 dark:border-white/5 opacity-80 group-hover:opacity-100 transition-opacity">
        <button
          type="button"
          onClick={handleSpeech}
          title={isSpeaking ? "Stop Reading" : "Read Aloud"}
          className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
            isSpeaking 
              ? "bg-amber-500/10 text-[#946E1E] dark:bg-orbitus-gold/20 dark:text-orbitus-gold" 
              : "text-zinc-400 hover:bg-zinc-200/50 hover:text-zinc-700 dark:hover:bg-white/10 dark:hover:text-white"
          }`}
        >
          {isSpeaking ? <VolumeX className="h-3.5 w-3.5 animate-pulse" /> : <Volume2 className="h-3.5 w-3.5" />}
          <span>{isSpeaking ? "Stop" : "Listen"}</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          title="Copy Message"
          className="flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-zinc-400 hover:bg-zinc-200/50 hover:text-zinc-700 dark:hover:bg-white/10 dark:hover:text-white transition-colors"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-500" />
              <span className="text-emerald-500">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

    </div>
  );
}
