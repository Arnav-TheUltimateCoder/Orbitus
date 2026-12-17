"use client";

import { useState, useRef, useEffect } from "react";
import { 
  Bot, 
  Paperclip, 
  ArrowUp, 
  Loader2, 
  Sparkles, 
  Mic, 
  MicOff, 
  PanelLeftClose, 
  PanelLeft, 
  Download, 
  RotateCcw,
  Layers,
  BookOpen,
  Calculator,
  PenTool,
  BrainCircuit,
  Globe,
  Plus,
  Compass,
  FileText,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCampusStore } from "@/context/CampusContext";
import { OrbAIModelSelector, GroqModelSelector } from "@/components/ai/GroqModelSelector";
import { cn } from "@/lib/utils";
import { OrbAIPersonaSelector } from "@/components/ai/OrbAIPersonaSelector";
import { OrbAISubjectSelector } from "@/components/ai/OrbAISubjectSelector";
import { OrbAIAttachModal } from "@/components/ai/OrbAIAttachModal";
import { OrbAISessionSidebar, ChatSession } from "@/components/ai/OrbAISessionSidebar";
import { OrbAIMessageRenderer } from "@/components/ai/OrbAIMessageRenderer";
import { OrbAIWorkspacePanel } from "@/components/ai/OrbAIWorkspacePanel";
import { OrbitusAnimatedLogo } from "@/components/ui/OrbitusAnimatedLogo";

const SESSIONS_STORAGE_KEY = "orbitus_orbai_sessions_v3";

interface MessageItem {
  role: "user" | "assistant";
  content: string;
  reasoning?: string;
  searchUsed?: boolean;
}

export default function OrbAIPage() {
  const { role } = useCampusStore();

  // Sessions State
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Top Segmented Switcher (ChatGPT style: Chat | Work)
  const [topMode, setTopMode] = useState<"chat" | "work">("chat");

  // Input & Capabilities (DeepSeek style)
  const [input, setInput] = useState("");
  const [deepThink, setDeepThink] = useState(false);
  const [searchEnabled, setSearchEnabled] = useState(false);
  const [selectedPersona, setSelectedPersona] = useState("general");
  const [selectedSubject, setSelectedSubject] = useState("General");
  const [attachedNotes, setAttachedNotes] = useState("");
  const [isAttachModalOpen, setIsAttachModalOpen] = useState(false);

  // Model & Provider
  const [provider, setProvider] = useState<"groq" | "gemini">("gemini");
  const [geminiModel, setGeminiModel] = useState("gemini-3.8-flash");
  const [groqModel, setGroqModel] = useState("qwen/qwen3.8-27b");
  const [geminiApiKey, setGeminiApiKey] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Voice recording
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Messages in active session
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Load preferences and stored sessions
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Load AI preferences
    const savedProvider = localStorage.getItem("orbitus_ai_provider") as "groq" | "gemini" | null;
    if (savedProvider === "groq" || savedProvider === "gemini") {
      setProvider(savedProvider);
    }
    const savedGeminiModel = localStorage.getItem("orbitus_gemini_model");
    if (savedGeminiModel) setGeminiModel(savedGeminiModel);
    const savedGroqModel = localStorage.getItem("orbitus_groq_model");
    if (savedGroqModel) setGroqModel(savedGroqModel);
    const savedGeminiKey = localStorage.getItem("orbitus_gemini_api_key");
    if (savedGeminiKey) setGeminiApiKey(savedGeminiKey);

    try {
      const stored = localStorage.getItem(SESSIONS_STORAGE_KEY);
      if (stored) {
        const parsed: ChatSession[] = JSON.parse(stored);
        if (parsed.length > 0) {
          setSessions(parsed);
          const first = parsed[0];
          setActiveSessionId(first.id);
          setMessages(first.messages || []);
          setSelectedSubject(first.subject || "General");
          setSelectedPersona(first.mode || "general");
          return;
        }
      }
    } catch {}

    // Initial empty session (waiting for prompt)
    const freshSession: ChatSession = {
      id: "session-" + Date.now(),
      title: "New chat",
      subject: "General",
      mode: "general",
      timestamp: Date.now(),
      messages: [],
    };
    setSessions([freshSession]);
    setActiveSessionId(freshSession.id);
    setMessages([]);
    localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify([freshSession]));
  }, []);

  // Sync active session state
  const syncCurrentSession = (updatedMessages: MessageItem[]) => {
    setSessions((prev) => {
      const index = prev.findIndex((s) => s.id === activeSessionId);
      if (index === -1) return prev;

      let title = prev[index].title;
      if (title === "New chat" && updatedMessages.length > 0) {
        const firstUser = updatedMessages.find((m) => m.role === "user");
        if (firstUser) {
          title = firstUser.content.slice(0, 32) + (firstUser.content.length > 32 ? "..." : "");
        }
      }

      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        title,
        subject: selectedSubject,
        mode: selectedPersona,
        timestamp: Date.now(),
        messages: updatedMessages,
      };

      try {
        localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(updated));
      } catch {}

      return updated;
    });
  };

  // Switch session
  const handleSelectSession = (id: string) => {
    const session = sessions.find((s) => s.id === id);
    if (!session) return;

    setActiveSessionId(id);
    setMessages(session.messages || []);
    setSelectedSubject(session.subject || "General");
    setSelectedPersona(session.mode || "general");
    setIsSidebarOpen(false);
  };

  // New Chat
  const handleNewSession = () => {
    const newSession: ChatSession = {
      id: "session-" + Date.now(),
      title: "New chat",
      subject: selectedSubject,
      mode: selectedPersona,
      timestamp: Date.now(),
      messages: [],
    };

    const nextSessions = [newSession, ...sessions];
    setSessions(nextSessions);
    setActiveSessionId(newSession.id);
    setMessages([]);
    try {
      localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(nextSessions));
    } catch {}
    setIsSidebarOpen(false);
  };

  // Delete session
  const handleDeleteSession = (id: string) => {
    const remaining = sessions.filter((s) => s.id !== id);
    if (remaining.length === 0) {
      handleNewSession();
      return;
    }
    setSessions(remaining);
    try {
      localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(remaining));
    } catch {}

    if (activeSessionId === id) {
      const nextActive = remaining[0];
      setActiveSessionId(nextActive.id);
      setMessages(nextActive.messages || []);
      setSelectedSubject(nextActive.subject || "General");
      setSelectedPersona(nextActive.mode || "general");
    }
  };

  // Export session
  const handleExportSession = (sessionToExport?: ChatSession) => {
    const targetSession = sessionToExport || sessions.find((s) => s.id === activeSessionId);
    if (!targetSession) return;

    let md = `# OrbAI Study Log: ${targetSession.title}\n`;
    md += `*Subject:* ${targetSession.subject} | *Mode:* ${targetSession.mode} | *Date:* ${new Date(targetSession.timestamp).toLocaleDateString()}\n\n---\n\n`;

    (targetSession.messages || []).forEach((m) => {
      const author = m.role === "user" ? "### User" : "### OrbAI";
      md += `${author}\n\n${m.content}\n\n`;
    });

    const blob = new Blob([md], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `OrbAI-${targetSession.title.replace(/[^a-zA-Z0-9]/g, "_")}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Voice Dictation
  const toggleVoiceInput = () => {
    if (typeof window === "undefined") return;
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice recognition is supported in Chrome or Edge.");
      return;
    }

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-US";

      recognition.onstart = () => setIsRecording(true);
      recognition.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript;
        if (transcript) {
          setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };
      recognition.onerror = () => setIsRecording(false);
      recognition.onend = () => setIsRecording(false);

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsRecording(false);
    }
  };

  // Send message
  const handleSend = async (customPrompt?: string) => {
    const textToSend = (customPrompt || input).trim();
    if (!textToSend || isLoading) return;

    setInput("");

    const userMessage: MessageItem = { role: "user", content: textToSend };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    syncCurrentSession(updatedMessages);

    setIsLoading(true);
    const activeModelId = provider === "gemini" ? geminiModel : groqModel;

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          messages: updatedMessages.map(m => ({ role: m.role, content: m.content })), 
          provider, 
          model: activeModelId,
          geminiModel,
          groqModel,
          workMode: topMode === "work",
          geminiApiKey,
          mode: selectedPersona,
          subject: selectedSubject,
          attachedContext: attachedNotes,
          deepThink,
          searchEnabled
        }),
      });

      const rawText = await res.text();
      let data: any = null;
      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error(`OrbAI returned an unexpected response (${res.status}). Please refresh or try again.`);
      }
      if (!res.ok) throw new Error(data?.error || "Unable to reach OrbAI API");

      const assistantMessage: MessageItem = {
        role: "assistant",
        content: data.reply,
        reasoning: data.reasoning,
        searchUsed: Boolean(data.searchEnabled),
      };

      const finalMessages = [...updatedMessages, assistantMessage];
      setMessages(finalMessages);
      syncCurrentSession(finalMessages);
    } catch (err: any) {
      const errMessage: MessageItem = {
        role: "assistant",
        content: `**Notice:** ${err.message}`
      };
      const finalMessages = [...updatedMessages, errMessage];
      setMessages(finalMessages);
      syncCurrentSession(finalMessages);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const isHeroMode = messages.length === 0;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#0a0a0c] text-white">
      
      {/* DeepSeek & ChatGPT Left Sidebar */}
      <OrbAISessionSidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        onSelectSession={handleSelectSession}
        onNewSession={handleNewSession}
        onDeleteSession={handleDeleteSession}
        onExportSession={handleExportSession}
        onQuickFilterMode={(mode) => {
          setSelectedPersona(mode);
          if (mode === "flashcards") {
            handleSend(`Generate 5 Active Recall Flashcards for ${selectedSubject}`);
          } else if (mode === "quiz") {
            handleSend(`Generate a 3-question Multiple Choice Practice Quiz for ${selectedSubject}`);
          } else if (mode === "summary") {
            handleSend(`Create an Executive Summary and Cheat Sheet for ${selectedSubject}`);
          }
        }}
      />

      {/* Main Command & Chat Viewport */}
      <div className="relative flex flex-1 flex-col h-full overflow-hidden bg-[#101014]">
        
        {/* Top Header Bar */}
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/5 px-4 bg-[#0e0e12]/80 backdrop-blur-xl z-20">
          
          {/* Left: Sidebar Toggle & New Chat Button */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              title="Toggle Sidebar"
              className="rounded-xl p-2 text-zinc-400 hover:bg-white/5 hover:text-white transition-colors"
            >
              <PanelLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={handleNewSession}
              title="New Chat"
              className="rounded-xl p-2 text-zinc-400 hover:bg-white/5 hover:text-white transition-colors"
            >
              <Plus className="h-5 w-5" />
            </button>

            <div className="hidden sm:flex items-center gap-2 pl-2">
              <span className="text-sm font-semibold tracking-tight text-white">OrbAI</span>
              <span className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-bold border",
                provider === "gemini"
                  ? "bg-orbitus-gold/15 text-orbitus-gold border-orbitus-gold/25"
                  : "bg-emerald-500/15 text-emerald-400 border-emerald-500/25"
              )}>
                {provider === "gemini" 
                  ? (geminiModel === "gemini-4-argon" ? "Gemini 4" : "Gemini 3.8")
                  : "Groq LPU"}
              </span>
            </div>
          </div>

          {/* Center: Segmented Switcher (Chat | Work - ChatGPT Style) */}
          <div className="flex items-center rounded-full bg-white/5 p-1 border border-white/5 shadow-inner">
            <button
              type="button"
              onClick={() => setTopMode("chat")}
              className={`rounded-full px-4 py-1 text-xs font-semibold transition-all ${
                topMode === "chat"
                  ? "bg-white/15 text-white shadow-sm"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Chat
            </button>
            <button
              type="button"
              onClick={() => setTopMode("work")}
              className={`rounded-full px-4 py-1 text-xs font-semibold transition-all ${
                topMode === "work"
                  ? "bg-white/15 text-white shadow-sm"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              AI Workspace
            </button>
          </div>

          {/* Right: Model Selector & Actions */}
          <div className="flex items-center gap-2">
            <div className="flex items-center">
              <OrbAIModelSelector
                provider={provider}
                selectedModel={provider === "gemini" ? geminiModel : groqModel}
                geminiApiKey={geminiApiKey}
                onSaveGeminiApiKey={(key) => setGeminiApiKey(key)}
                onSelect={(newProvider, modelId) => {
                  setProvider(newProvider);
                  if (typeof window !== "undefined") {
                    localStorage.setItem("orbitus_ai_provider", newProvider);
                  }
                  if (newProvider === "gemini") {
                    setGeminiModel(modelId);
                    if (typeof window !== "undefined") {
                      localStorage.setItem("orbitus_gemini_model", modelId);
                    }
                  } else {
                    setGroqModel(modelId);
                    if (typeof window !== "undefined") {
                      localStorage.setItem("orbitus_groq_model", modelId);
                    }
                  }
                }}
              />
            </div>

            <button
              type="button"
              onClick={() => handleExportSession()}
              title="Export Markdown"
              className="rounded-xl p-2 text-zinc-400 hover:bg-white/5 hover:text-white transition-colors"
            >
              <Download className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Hero Mode (Centered DeepSeek / ChatGPT Canvas when 0 messages) */}
        {topMode === "work" ? (
          <OrbAIWorkspacePanel
            provider={provider}
            geminiModel={geminiModel}
            groqModel={groqModel}
            geminiApiKey={geminiApiKey}
          />
        ) : isHeroMode ? (
          <div className="flex flex-1 flex-col items-center justify-center px-4 pb-12 overflow-y-auto hide-scrollbar">
            
            {/* Centered Logo & Title */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col items-center text-center mb-8"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10 mb-4 border border-orbitus-gold/20 shadow-[0_0_30px_rgba(212,175,55,0.15)]">
                <Bot className="h-8 w-8 text-orbitus-gold" />
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Where should we begin?
              </h1>
              <p className="mt-2 text-xs sm:text-sm text-zinc-400 max-w-md">
                Ask a question, analyze lecture notes, generate interactive quizzes, or solve step-by-step proofs.
              </p>
            </motion.div>

            {/* Centered Input Box (DeepSeek Capsule) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="w-full max-w-2xl"
            >
              <div className="relative rounded-3xl border border-white/10 bg-[#16161c] p-3 shadow-2xl shadow-black/60 focus-within:border-white/20 transition-all">
                
                {/* Textarea */}
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Message OrbAI..."
                  rows={3}
                  className="w-full resize-none bg-transparent px-3 py-2 text-sm sm:text-base text-white placeholder:text-zinc-500 outline-none leading-relaxed"
                />

                {/* Bottom Toggles & Action Row (DeepSeek Signature) */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/5 px-2">
                  
                  {/* Left Pill Toggles: DeepThink, Search, Mode, Attach */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    
                    {/* DeepThink (R1) Toggle */}
                    <button
                      type="button"
                      onClick={() => setDeepThink(!deepThink)}
                      className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                        deepThink
                          ? "bg-purple-600/30 text-purple-300 border border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.3)]"
                          : "bg-white/5 text-zinc-400 border border-white/5 hover:bg-white/10 hover:text-zinc-200"
                      }`}
                    >
                      <BrainCircuit className="h-3.5 w-3.5 text-purple-400" />
                      <span>DeepThink (R1)</span>
                    </button>

                    {/* Search Toggle */}
                    <button
                      type="button"
                      onClick={() => setSearchEnabled(!searchEnabled)}
                      className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                        searchEnabled
                          ? "bg-blue-600/30 text-blue-300 border border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.3)]"
                          : "bg-white/5 text-zinc-400 border border-white/5 hover:bg-white/10 hover:text-zinc-200"
                      }`}
                    >
                      <Globe className="h-3.5 w-3.5 text-blue-400" />
                      <span>Search</span>
                    </button>

                    {/* Persona Selector */}
                    <OrbAIPersonaSelector
                      selectedPersona={selectedPersona}
                      onSelect={(p) => setSelectedPersona(p)}
                    />

                    {/* Attach Notes Button */}
                    <button
                      type="button"
                      onClick={() => setIsAttachModalOpen(true)}
                      title="Attach Study Notes"
                      className={`rounded-full p-2 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors ${
                        attachedNotes ? "text-orbitus-gold" : ""
                      }`}
                    >
                      <Paperclip className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Right Actions: Mic, Send */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={toggleVoiceInput}
                      title="Voice Input"
                      className={`rounded-full p-2 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors ${
                        isRecording ? "bg-rose-500 text-white animate-pulse" : ""
                      }`}
                    >
                      {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                    </button>

                    <button
                      type="button"
                      disabled={!input.trim() || isLoading}
                      onClick={() => handleSend()}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-zinc-950 transition-all hover:scale-105 active:scale-95 disabled:opacity-30 disabled:hover:scale-100 shadow-sm"
                    >
                      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUp className="h-4 w-4 stroke-[2.5]" />}
                    </button>
                  </div>

                </div>

              </div>

              {/* Subject Selector Chips below input */}
              <div className="mt-4 flex justify-center">
                <OrbAISubjectSelector
                  selectedSubject={selectedSubject}
                  onSelect={(s) => setSelectedSubject(s)}
                />
              </div>

              {/* Quick Starter Suggestions */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPersona("stem");
                    setDeepThink(true);
                    handleSend("Solve this step-by-step with proofs: Derive the Schwarzschild radius from general relativity or Newtonian escape velocity.");
                  }}
                  className="flex items-center gap-3 rounded-2xl border border-white/5 bg-[#141418] p-3.5 text-left text-xs text-zinc-300 transition-all hover:bg-white/5 hover:border-white/10 hover:text-white"
                >
                  <Calculator className="h-4 w-4 text-orbitus-gold shrink-0" />
                  <span className="truncate">Step-by-step calculus & STEM proofs</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedPersona("quiz");
                    handleSend(`Generate a 3-question conceptual Multiple Choice Quiz for ${selectedSubject}.`);
                  }}
                  className="flex items-center gap-3 rounded-2xl border border-white/5 bg-[#141418] p-3.5 text-left text-xs text-zinc-300 transition-all hover:bg-white/5 hover:border-white/10 hover:text-white"
                >
                  <BookOpen className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span className="truncate">Generate 3-question practice quiz</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedPersona("flashcards");
                    handleSend(`Generate 5 Active Recall Flashcards for ${selectedSubject}.`);
                  }}
                  className="flex items-center gap-3 rounded-2xl border border-white/5 bg-[#141418] p-3.5 text-left text-xs text-zinc-300 transition-all hover:bg-white/5 hover:border-white/10 hover:text-white"
                >
                  <Layers className="h-4 w-4 text-purple-400 shrink-0" />
                  <span className="truncate">Create interactive active recall flashcards</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedPersona("summary");
                    handleSend(`Generate an Executive Summary and Cheat Sheet for ${selectedSubject} with common pitfalls.`);
                  }}
                  className="flex items-center gap-3 rounded-2xl border border-white/5 bg-[#141418] p-3.5 text-left text-xs text-zinc-300 transition-all hover:bg-white/5 hover:border-white/10 hover:text-white"
                >
                  <FileText className="h-4 w-4 text-blue-400 shrink-0" />
                  <span className="truncate">Formula cheat sheet & exam traps</span>
                </button>
              </div>

            </motion.div>

          </div>
        ) : (
          /* Active Chat Stream Viewport */
          <div className="flex flex-1 flex-col overflow-hidden">
            
            {/* Subject Context Strip */}
            <div className="flex items-center justify-between border-b border-white/5 bg-[#0e0e12]/60 px-6 py-2">
              <OrbAISubjectSelector
                selectedSubject={selectedSubject}
                onSelect={(s) => setSelectedSubject(s)}
              />

              {attachedNotes && (
                <div className="flex items-center gap-1.5 rounded-full bg-orbitus-gold/10 px-3 py-1 text-xs text-orbitus-gold">
                  <FileText className="h-3 w-3" />
                  <span>Notes Attached</span>
                  <button onClick={() => setAttachedNotes("")} className="ml-1 hover:text-white">
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>

            {/* Messages Feed */}
            <div className="flex-1 overflow-y-auto px-4 pb-36 pt-6 sm:px-8 space-y-6 hide-scrollbar max-w-4xl mx-auto w-full">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex w-full ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <OrbAIMessageRenderer
                    role={msg.role}
                    content={msg.content}
                    reasoning={msg.reasoning}
                    searchUsed={msg.searchUsed}
                  />
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="rounded-[2rem] rounded-bl-sm border border-white/10 bg-[#16161c] p-5 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="flex gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-orbitus-gold animate-bounce" />
                        <span className="h-2 w-2 rounded-full bg-orbitus-gold animate-bounce" style={{ animationDelay: "150ms" }} />
                        <span className="h-2 w-2 rounded-full bg-orbitus-gold animate-bounce" style={{ animationDelay: "300ms" }} />
                      </div>
                      <span className="text-xs text-zinc-400">
                        {deepThink ? "DeepThink reasoning in progress..." : "OrbAI is generating response..."}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Anchored Bottom Input Bar */}
            <div className="absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-[#101014] via-[#101014]/90 to-transparent p-4 pb-5 sm:p-6">
              <div className="mx-auto max-w-4xl">
                <div className="relative rounded-3xl border border-white/10 bg-[#16161c] p-2.5 shadow-2xl focus-within:border-white/20 transition-all">
                  
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Message OrbAI..."
                    rows={2}
                    className="w-full resize-none bg-transparent px-3 py-1 text-sm sm:text-base text-white placeholder:text-zinc-500 outline-none leading-relaxed"
                  />

                  {/* Inside-capsule toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/5 px-2">
                    <div className="flex items-center gap-1.5">
                      {/* DeepThink Toggle */}
                      <button
                        type="button"
                        onClick={() => setDeepThink(!deepThink)}
                        className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all ${
                          deepThink
                            ? "bg-purple-600/30 text-purple-300 border border-purple-500/50"
                            : "bg-white/5 text-zinc-400 hover:text-white"
                        }`}
                      >
                        <BrainCircuit className="h-3 w-3 text-purple-400" />
                        <span>DeepThink</span>
                      </button>

                      {/* Search Toggle */}
                      <button
                        type="button"
                        onClick={() => setSearchEnabled(!searchEnabled)}
                        className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all ${
                          searchEnabled
                            ? "bg-blue-600/30 text-blue-300 border border-blue-500/50"
                            : "bg-white/5 text-zinc-400 hover:text-white"
                        }`}
                      >
                        <Globe className="h-3 w-3 text-blue-400" />
                        <span>Search</span>
                      </button>

                      <OrbAIPersonaSelector
                        selectedPersona={selectedPersona}
                        onSelect={(p) => setSelectedPersona(p)}
                      />

                      <button
                        type="button"
                        onClick={() => setIsAttachModalOpen(true)}
                        className={`p-1.5 text-zinc-400 hover:text-white transition-colors ${attachedNotes ? "text-orbitus-gold" : ""}`}
                      >
                        <Paperclip className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={toggleVoiceInput}
                        className={`p-1.5 text-zinc-400 hover:text-white transition-colors ${isRecording ? "text-rose-500 animate-pulse" : ""}`}
                      >
                        {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                      </button>

                      <button
                        type="button"
                        disabled={!input.trim() || isLoading}
                        onClick={() => handleSend()}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-zinc-950 transition-all hover:scale-105 active:scale-95 disabled:opacity-30 shadow-sm"
                      >
                        {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ArrowUp className="h-3.5 w-3.5 stroke-[2.5]" />}
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            </div>

          </div>
        )}

      </div>

      {/* Attach Study Notes Modal */}
      <OrbAIAttachModal
        isOpen={isAttachModalOpen}
        onClose={() => setIsAttachModalOpen(false)}
        attachedText={attachedNotes}
        onSave={(text, actionPrompt) => {
          setAttachedNotes(text);
          if (actionPrompt) {
            handleSend(actionPrompt);
          }
        }}
      />

    </div>
  );
}
