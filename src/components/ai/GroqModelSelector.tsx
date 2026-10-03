"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { ChevronDown, Cpu, Sparkles, Zap, Ear, Eye, ShieldCheck, Languages, BrainCircuit } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModelCategory {
  title: string;
  models: { id: string; name: string; tag?: string }[];
  icon: any;
}

const GROQ_MODELS: ModelCategory[] = [
  {
    title: "Intelligent Routing",
    icon: Sparkles,
    models: [
      { id: "auto-mode", name: "Auto (Best for task)", tag: "Magic" },
    ]
  },
  {
    title: "Reasoning",
    icon: BrainCircuit,
    models: [
      { id: "openai/gpt-oss-120b", name: "GPT OSS 120B", tag: "Heavy" },
      { id: "llama-3.3-70b-versatile", name: "Llama 3.3 70B", tag: "Fast" },
      { id: "openai/gpt-oss-20b", name: "GPT OSS 20B" },
      { id: "qwen/qwen3.8-27b", name: "Qwen 3.8 27B" },
    ]
  },
  {
    title: "Text to Text",
    icon: Zap,
    models: [
      { id: "llama-3.1-8b-instant", name: "Llama 3.1 8B Instant", tag: "560 T/s" },
      { id: "minimaxai/minimax-m2.7", name: "MiniMax M2.7" },
    ]
  },
  {
    title: "Function Calling / Tool Use",
    icon: Cpu,
    models: [
      { id: "openai/gpt-oss-120b-tools", name: "GPT OSS 120B" },
      { id: "openai/gpt-oss-20b-tools", name: "GPT OSS 20B" },
      { id: "qwen/qwen3.8-27b-tools", name: "Qwen 3.8 27B" },
    ]
  }
];

export function GroqModelSelector({ 
  selectedModel, 
  onSelect 
}: { 
  selectedModel: string; 
  onSelect: (id: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  // When auto-mode is selected, it might not find a match if we didn't add the suffix
  const selectedName = GROQ_MODELS.flatMap(c => c.models).find(m => m.id === selectedModel)?.name || GROQ_MODELS.flatMap(c => c.models).find(m => m.id.startsWith(selectedModel.split('-tools')[0]))?.name || "Select Model";

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-full border border-gray-200 bg-white/50 px-4 py-2 text-xs font-bold text-gray-700 outline-none hover:border-emerald-500/50 dark:border-white/10 dark:bg-orbitus-dark dark:text-gray-300 dark:hover:border-white/20 transition-all backdrop-blur-md"
      >
        <span className="flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
          {selectedName}
        </span>
        <ChevronDown className={cn("h-3.5 w-3.5 text-gray-400 transition-transform duration-300", isOpen && "rotate-180")} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm"
              onClick={() => setIsOpen(false)}
            />

            {/* Modal Grid */}
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="absolute right-0 top-full mt-2 z-50 w-[85vw] max-w-[700px] sm:w-[650px] rounded-[1.5rem] border border-gray-200/80 bg-white/95 p-5 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-[#0a0a0a]/95 overflow-hidden"
            >
              
              <div className="mb-5 rounded-xl bg-gradient-to-r from-blue-900 to-indigo-900 p-4 text-white">
                <div className="flex items-center gap-2">
                  <Cpu className="h-5 w-5 text-blue-300" />
                  <h3 className="text-sm font-bold">Orbitus Neural Matrix powered by Groq</h3>
                </div>
                <p className="mt-1 text-xs text-blue-200 leading-relaxed">Select an underlying OSS model for your AI Studio instance. Connectors and plugins are automatically injected.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[60vh] overflow-y-auto pr-2 hide-scrollbar">
                {GROQ_MODELS.map((category) => (
                  <div key={category.title} className="rounded-xl border border-gray-100 bg-gray-50/50 p-3 dark:border-white/5 dark:bg-white/[0.02]">
                    <h4 className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-white/40">
                      <category.icon className="h-3.5 w-3.5" />
                      {category.title}
                    </h4>
                    <div className="space-y-1.5">
                      {category.models.map((model) => {
                        const isSelected = selectedModel === model.id;
                        return (
                          <button
                            key={model.id}
                            onClick={() => {
                              // If it's a tool-specific mock id, we clean it up before sending to real state if we wanted, 
                              // but we pass exactly what was selected to onSelect so the UI highlights it.
                              onSelect(model.id);
                              setIsOpen(false);
                            }}
                            className={cn(
                              "flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold transition-all duration-200",
                              isSelected 
                                ? "bg-white text-gray-900 shadow-sm border border-gray-200/50 dark:bg-white/10 dark:text-white dark:border-white/20" 
                                : "text-gray-600 hover:bg-white/50 hover:text-gray-900 dark:text-white/70 dark:hover:bg-white/5 dark:hover:text-white"
                            )}
                          >
                            <span className="flex items-center gap-2">
                              {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
                              {model.name}
                            </span>
                            {model.tag && (
                              <span className={cn(
                                "rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider",
                                isSelected ? "bg-gray-100 text-gray-500 dark:bg-black/50 dark:text-white/50" : "bg-gray-200/50 text-gray-400 dark:bg-white/5 dark:text-white/30"
                              )}>
                                {model.tag}
                              </span>
                            )}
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
