"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { 
  ChevronDown, 
  Cpu, 
  Sparkles, 
  Zap, 
  BrainCircuit, 
  Key, 
  Check, 
  ExternalLink,
  ShieldCheck,
  CheckCircle2
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface AIModel {
  id: string;
  name: string;
  description: string;
  tag?: string;
  context?: string;
  badgeColor?: string;
}

export interface ModelCategory {
  title: string;
  icon: any;
  models: AIModel[];
}

export const GEMINI_MODEL_CATEGORIES: ModelCategory[] = [
  {
    title: "Frontier & Flagship",
    icon: Sparkles,
    models: [
      {
        id: "gemini-3.8-flash",
        name: "Gemini 3.8 Flash",
        description: "Balanced frontier performance for agentic, multimodal & real-time academic guidance.",
        tag: "Default",
        context: "1M tokens",
        badgeColor: "bg-amber-500/10 text-orbitus-gold border-amber-500/20",
      },
      {
        id: "gemini-4-argon",
        name: "Gemini 4 Argon",
        description: "Frontier intelligence for deep mathematical proofs, STEM derivations & complex coding.",
        tag: "Deep Proofs",
        context: "1M tokens",
        badgeColor: "bg-purple-500/10 text-purple-400 border-purple-500/20",
      },
    ],
  },
  {
    title: "Fast & High-Throughput",
    icon: Zap,
    models: [
      {
        id: "gemini-3.5-flash-lite",
        name: "Gemini 3.5 Flash-Lite",
        description: "Fastest, lowest-cost 3.5 model for rapid homework help, active recall & summaries.",
        tag: "High-Speed",
        context: "1M tokens",
        badgeColor: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
      },
      {
        id: "gemini-3.1-flash-lite",
        name: "Gemini 3.1 Flash-Lite",
        description: "Cost-efficient performance for high-frequency, lightweight academic questions.",
        tag: "Lightweight",
        context: "1M tokens",
        badgeColor: "bg-blue-500/10 text-blue-400 border-blue-500/20",
      },
    ],
  },
  {
    title: "Open Weights Models",
    icon: Cpu,
    models: [
      {
        id: "gemma-4-31b-it",
        name: "Gemma 4 31B",
        description: "Google Gemma 4 dense instruction-tuned open weights model.",
        tag: "Open Weights",
        context: "128k tokens",
        badgeColor: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
      },
      {
        id: "gemma-4-26b-a4b-it",
        name: "Gemma 4 26B MoE",
        description: "Google Gemma 4 Mixture-of-Experts (4B active parameters).",
        tag: "Open MoE",
        context: "128k tokens",
        badgeColor: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
      },
    ],
  },
];

export const GROQ_MODEL_CATEGORIES: ModelCategory[] = [
  {
    title: "Intelligent Routing",
    icon: Sparkles,
    models: [
      {
        id: "auto-mode",
        name: "Auto (Best for task)",
        description: "Dynamically routes prompts to optimal Groq engine.",
        tag: "Adaptive",
        context: "Dynamic",
        badgeColor: "bg-amber-500/10 text-orbitus-gold border-amber-500/20",
      },
    ],
  },
  {
    title: "Reasoning & STEM",
    icon: BrainCircuit,
    models: [
      {
        id: "qwen/qwen3.8-27b",
        name: "Qwen 3.8 27B",
        description: "High-performance multilingual reasoning on Groq LPUs.",
        tag: "Active",
        context: "128k tokens",
        badgeColor: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
      },
      {
        id: "openai/gpt-oss-120b",
        name: "GPT OSS 120B",
        description: "Dense 120B parameter reasoning model running on LPUs.",
        tag: "Heavy",
        context: "128k tokens",
        badgeColor: "bg-purple-500/10 text-purple-400 border-purple-500/20",
      },
      {
        id: "openai/gpt-oss-20b",
        name: "GPT OSS 20B",
        description: "Compact 20B reasoning model for rapid responses.",
        tag: "Fast",
        context: "64k tokens",
        badgeColor: "bg-blue-500/10 text-blue-400 border-blue-500/20",
      },
    ],
  },
];

export interface ModelSelectorProps {
  provider?: "groq" | "gemini";
  selectedModel: string;
  onSelect: (provider: "groq" | "gemini", modelId: string) => void;
  geminiApiKey?: string;
  onSaveGeminiApiKey?: (key: string) => void;
}

export function GroqModelSelector(props: ModelSelectorProps) {
  return <OrbAIModelSelector {...props} />;
}

export function OrbAIModelSelector({
  provider = "groq",
  selectedModel,
  onSelect,
  geminiApiKey: initialGeminiKey = "",
  onSaveGeminiApiKey,
}: ModelSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"gemini" | "groq">(provider);
  const [customKey, setCustomKey] = useState("");
  const [isKeyDrawerOpen, setIsKeyDrawerOpen] = useState(false);
  const [keySavedNotice, setKeySavedNotice] = useState(false);

  // Sync active tab with parent provider prop
  useEffect(() => {
    setActiveTab(provider);
  }, [provider]);

  // Load custom Gemini API key from localStorage if present
  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("orbitus_gemini_api_key") || initialGeminiKey || "";
      setCustomKey(stored);
    }
  }, [initialGeminiKey]);

  const handleSaveKey = () => {
    const trimmed = customKey.trim();
    if (typeof window !== "undefined") {
      if (trimmed) {
        localStorage.setItem("orbitus_gemini_api_key", trimmed);
      } else {
        localStorage.removeItem("orbitus_gemini_api_key");
      }
    }
    if (onSaveGeminiApiKey) {
      onSaveGeminiApiKey(trimmed);
    }
    setKeySavedNotice(true);
    setTimeout(() => setKeySavedNotice(false), 2500);
  };

  // Find model metadata
  const allGeminiModels = GEMINI_MODEL_CATEGORIES.flatMap((c) => c.models);
  const allGroqModels = GROQ_MODEL_CATEGORIES.flatMap((c) => c.models);

  const currentGeminiModel = allGeminiModels.find((m) => m.id === selectedModel);
  const currentGroqModel = allGroqModels.find((m) => m.id === selectedModel);

  const isGeminiActive = provider === "gemini";
  const activeModelMeta = isGeminiActive
    ? currentGeminiModel || allGeminiModels[0]
    : currentGroqModel || allGroqModels[0];

  const handleModelClick = (newProvider: "gemini" | "groq", modelId: string) => {
    onSelect(newProvider, modelId);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all backdrop-blur-md outline-none",
          isGeminiActive
            ? "border border-orbitus-gold/30 bg-[#16140e]/80 text-orbitus-gold hover:border-orbitus-gold/60 shadow-[0_0_15px_rgba(212,175,55,0.12)]"
            : "border border-white/10 bg-[#121218]/80 text-zinc-300 hover:border-white/25 hover:text-white"
        )}
      >
        <span className="flex items-center gap-1.5">
          {isGeminiActive ? (
            <Sparkles className="h-3.5 w-3.5 text-orbitus-gold animate-pulse" />
          ) : (
            <Cpu className="h-3.5 w-3.5 text-emerald-400" />
          )}
          <span className="font-medium text-white">{activeModelMeta?.name || "Select Model"}</span>
        </span>

        <span
          className={cn(
            "hidden sm:inline-block rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider",
            isGeminiActive
              ? "bg-orbitus-gold/15 text-orbitus-gold border border-orbitus-gold/25"
              : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25"
          )}
        >
          {isGeminiActive ? "Google Gemini" : "Groq LPU"}
        </span>

        <ChevronDown
          className={cn("h-3.5 w-3.5 text-zinc-400 transition-transform duration-300", isOpen && "rotate-180")}
        />
      </button>

      {/* Dropdown Modal Grid */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
              onClick={() => setIsOpen(false)}
            />

            {/* Modal Container */}
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="absolute right-0 top-full mt-2 z-50 w-[92vw] max-w-[720px] sm:w-[680px] rounded-3xl border border-white/10 bg-[#0d0d12]/98 p-5 shadow-[0_25px_60px_rgba(0,0,0,0.85)] backdrop-blur-2xl overflow-hidden"
            >
              {/* Provider Segmented Switcher */}
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/5">
                <div className="flex items-center gap-1.5 rounded-full bg-white/5 p-1 border border-white/10">
                  <button
                    type="button"
                    onClick={() => setActiveTab("gemini")}
                    className={cn(
                      "flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-all",
                      activeTab === "gemini"
                        ? "bg-orbitus-gold/20 text-orbitus-gold border border-orbitus-gold/40 shadow-sm"
                        : "text-zinc-400 hover:text-white"
                    )}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Google Gemini</span>
                    <span className="rounded-full bg-white/10 px-1.5 py-0.2 text-[9px] text-zinc-300">
                      {allGeminiModels.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("groq")}
                    className={cn(
                      "flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-all",
                      activeTab === "groq"
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm"
                        : "text-zinc-400 hover:text-white"
                    )}
                  >
                    <Cpu className="h-3.5 w-3.5" />
                    <span>Groq LPU</span>
                    <span className="rounded-full bg-white/10 px-1.5 py-0.2 text-[9px] text-zinc-300">
                      {allGroqModels.length}
                    </span>
                  </button>
                </div>

                {/* Custom API Key toggle for Gemini */}
                <button
                  type="button"
                  onClick={() => setIsKeyDrawerOpen(!isKeyDrawerOpen)}
                  className="flex items-center gap-1.5 text-[11px] text-zinc-400 hover:text-orbitus-gold transition-colors"
                >
                  <Key className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Gemini API Key</span>
                </button>
              </div>

              {/* API Key Drawer (Optional BYOK for Gemini) */}
              <AnimatePresence>
                {isKeyDrawerOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden mb-4 rounded-2xl border border-orbitus-gold/20 bg-amber-500/[0.04] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-semibold text-orbitus-gold flex items-center gap-1.5">
                        <Key className="h-3 w-3" /> Custom Google Gemini API Key
                      </span>
                      <a
                        href="https://aistudio.google.com/app/apikey"
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] text-zinc-400 hover:text-white flex items-center gap-1"
                      >
                        Get free key <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="password"
                        value={customKey}
                        onChange={(e) => setCustomKey(e.target.value)}
                        placeholder="Paste AIzaSy... (stored locally in browser)"
                        className="flex-1 rounded-xl border border-white/10 bg-black/40 px-3 py-1.5 text-xs text-white placeholder:text-zinc-600 outline-none focus:border-orbitus-gold/50"
                      />
                      <button
                        type="button"
                        onClick={handleSaveKey}
                        className="rounded-xl bg-orbitus-gold px-3 py-1.5 text-xs font-bold text-zinc-950 hover:bg-amber-400 transition-colors shrink-0"
                      >
                        Save Key
                      </button>
                    </div>
                    {keySavedNotice && (
                      <p className="mt-1.5 text-[10px] text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" /> Key saved successfully to browser storage.
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Provider Info Banner */}
              {activeTab === "gemini" ? (
                <div className="mb-4 rounded-2xl border border-orbitus-gold/20 bg-gradient-to-r from-amber-950/40 via-purple-950/20 to-black/60 p-3.5 text-white shadow-inner">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-orbitus-gold" />
                      <h3 className="text-xs font-bold tracking-tight text-white">Google Gemini Active Models</h3>
                    </div>
                    <span className="text-[10px] font-mono text-orbitus-gold bg-orbitus-gold/10 px-2 py-0.5 rounded-full border border-orbitus-gold/20">
                      1M Context Window
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-300 leading-relaxed">
                    Official Gemini models for multimodality, rigorous mathematical proofs, essay review, and deep academic reasoning.
                  </p>
                </div>
              ) : (
                <div className="mb-4 rounded-2xl border border-emerald-500/20 bg-gradient-to-r from-emerald-950/40 via-blue-950/20 to-black/60 p-3.5 text-white shadow-inner">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Cpu className="h-4 w-4 text-emerald-400" />
                      <h3 className="text-xs font-bold tracking-tight text-white">Groq LPU Inference</h3>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                      Sub-Second Speed
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-300 leading-relaxed">
                    Ultra-fast open weights models accelerated by Groq Language Processing Units for instant answers and interactive study sessions.
                  </p>
                </div>
              )}

              {/* Model Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[50vh] overflow-y-auto pr-1 hide-scrollbar">
                {(activeTab === "gemini" ? GEMINI_MODEL_CATEGORIES : GROQ_MODEL_CATEGORIES).map((category) => (
                  <div
                    key={category.title}
                    className="rounded-2xl border border-white/5 bg-[#121218]/60 p-3 space-y-2 hover:border-white/10 transition-colors"
                  >
                    <h4 className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                      <category.icon className="h-3 w-3 text-zinc-400" />
                      {category.title}
                    </h4>

                    <div className="space-y-1.5">
                      {category.models.map((model) => {
                        const isCurrentSelected =
                          provider === activeTab &&
                          (selectedModel === model.id ||
                            (model.id === "auto-mode" && selectedModel.startsWith("auto")));

                        return (
                          <button
                            key={model.id}
                            type="button"
                            onClick={() => handleModelClick(activeTab, model.id)}
                            className={cn(
                              "group flex w-full flex-col gap-1 rounded-xl p-2.5 text-left transition-all duration-200 border",
                              isCurrentSelected
                                ? activeTab === "gemini"
                                  ? "border-orbitus-gold/50 bg-orbitus-gold/10 text-white shadow-sm"
                                  : "border-emerald-500/50 bg-emerald-500/10 text-white shadow-sm"
                                : "border-transparent bg-white/[0.02] hover:bg-white/[0.06] hover:border-white/10 text-zinc-300"
                            )}
                          >
                            <div className="flex items-center justify-between w-full">
                              <span className="flex items-center gap-2 text-xs font-semibold text-white">
                                {isCurrentSelected ? (
                                  <span
                                    className={cn(
                                      "h-2 w-2 rounded-full",
                                      activeTab === "gemini" ? "bg-orbitus-gold animate-pulse" : "bg-emerald-400"
                                    )}
                                  />
                                ) : (
                                  <span className="h-1.5 w-1.5 rounded-full bg-zinc-600 group-hover:bg-zinc-400" />
                                )}
                                {model.name}
                              </span>

                              <div className="flex items-center gap-1.5">
                                {model.context && (
                                  <span className="rounded px-1.5 py-0.5 text-[9px] font-mono text-zinc-400 bg-white/5">
                                    {model.context}
                                  </span>
                                )}
                                {model.tag && (
                                  <span
                                    className={cn(
                                      "rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider border",
                                      model.badgeColor || "bg-white/5 text-zinc-400 border-white/10"
                                    )}
                                  >
                                    {model.tag}
                                  </span>
                                )}
                              </div>
                            </div>

                            <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed">
                              {model.description}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
