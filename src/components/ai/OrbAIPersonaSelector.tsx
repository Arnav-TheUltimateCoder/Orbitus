"use client";

import { useState } from "react";
import { 
  GraduationCap, 
  Calculator, 
  PenTool, 
  BookOpen, 
  Layers, 
  Briefcase, 
  Sparkles, 
  ChevronDown, 
  FileSpreadsheet,
  Check
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export interface PersonaOption {
  id: string;
  name: string;
  description: string;
  icon: any;
  badge?: string;
}

export const ORBAI_PERSONAS: PersonaOption[] = [
  {
    id: "general",
    name: "OrbAI Academic Copilot",
    description: "All-round school and homework tutor with broad conceptual mastery.",
    icon: Sparkles,
  },
  {
    id: "socratic",
    name: "Socratic Method Tutor",
    description: "Guides you with probing questions to deduce the answer on your own.",
    icon: GraduationCap,
    badge: "Pedagogy",
  },
  {
    id: "stem",
    name: "STEM & Math Solver",
    description: "Rigorous step-by-step derivations, algebraic proofs & unit analysis.",
    icon: Calculator,
    badge: "Proofs",
  },
  {
    id: "essay",
    name: "Essay & Literature Coach",
    description: "Thesis formulation, rhetoric critique, vocabulary elevation & APA/MLA.",
    icon: PenTool,
  },
  {
    id: "flashcards",
    name: "Active Recall Flashcards",
    description: "Generates interactive 3D flip cards for spaced repetition review.",
    icon: Layers,
    badge: "Interactive",
  },
  {
    id: "quiz",
    name: "Practice Quiz Generator",
    description: "Interactive multiple-choice test with immediate scoring & confetti.",
    icon: BookOpen,
    badge: "Interactive",
  },
  {
    id: "summary",
    name: "Summary & Cheat Sheet",
    description: "Distills long chapters into formulas, key definitions & exam traps.",
    icon: FileSpreadsheet,
  },
  {
    id: "lesson_plan",
    name: "Teacher & Lesson Planner",
    description: "Creates Bloom's taxonomy lesson plans, hooks, rubrics & activities.",
    icon: Briefcase,
    badge: "For Teachers",
  },
];

interface OrbAIPersonaSelectorProps {
  selectedPersona: string;
  onSelect: (personaId: string) => void;
}

export function OrbAIPersonaSelector({
  selectedPersona,
  onSelect,
}: OrbAIPersonaSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  const active = ORBAI_PERSONAS.find((p) => p.id === selectedPersona) || ORBAI_PERSONAS[0];
  const Icon = active.icon;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-full border border-zinc-200 bg-white/80 px-3.5 py-1.5 text-xs font-bold text-zinc-800 shadow-sm transition-all hover:border-[#946E1E] dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-orbitus-gold backdrop-blur-md"
      >
        <Icon className="h-3.5 w-3.5 text-[#946E1E] dark:text-orbitus-gold" />
        <span className="hidden sm:inline-block truncate max-w-[140px]">{active.name}</span>
        <span className="sm:hidden">{active.name.split(" ")[0]}</span>
        <ChevronDown className={`h-3 w-3 text-zinc-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 z-50 w-[300px] sm:w-[360px] rounded-2xl border border-zinc-200 bg-white p-2 shadow-2xl dark:border-white/10 dark:bg-[#0e0e0e]"
            >
              <div className="px-3 py-2 border-b border-zinc-100 dark:border-white/5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-white/40">
                  Select Cognitive Mode
                </p>
              </div>

              <div className="mt-1 space-y-1 max-h-[340px] overflow-y-auto hide-scrollbar">
                {ORBAI_PERSONAS.map((persona) => {
                  const isSelected = persona.id === selectedPersona;
                  const PIcon = persona.icon;

                  return (
                    <button
                      key={persona.id}
                      type="button"
                      onClick={() => {
                        onSelect(persona.id);
                        setIsOpen(false);
                      }}
                      className={`flex w-full items-start gap-3 rounded-xl p-2.5 text-left transition-all ${
                        isSelected
                          ? "bg-amber-500/10 text-zinc-900 dark:bg-orbitus-gold/10 dark:text-white"
                          : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-white/[0.04] dark:hover:text-zinc-200"
                      }`}
                    >
                      <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                        isSelected 
                          ? "bg-amber-500/20 text-[#946E1E] dark:bg-orbitus-gold/20 dark:text-orbitus-gold" 
                          : "bg-zinc-100 text-zinc-500 dark:bg-white/5 dark:text-white/50"
                      }`}>
                        <PIcon className="h-4 w-4" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold leading-none truncate">
                            {persona.name}
                          </span>
                          {persona.badge && (
                            <span className="ml-1 rounded px-1.5 py-0.2 text-[9px] font-bold uppercase tracking-wider bg-amber-500/10 text-[#946E1E] dark:bg-orbitus-gold/10 dark:text-orbitus-gold">
                              {persona.badge}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-[11px] leading-snug text-zinc-500 dark:text-white/50 line-clamp-2">
                          {persona.description}
                        </p>
                      </div>

                      {isSelected && (
                        <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-[#946E1E] dark:text-orbitus-gold" />
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
