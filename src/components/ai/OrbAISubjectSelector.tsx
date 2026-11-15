"use client";

import { 
  Atom, 
  Binary, 
  BookText, 
  Compass, 
  Dna, 
  Landmark, 
  Percent, 
  Sigma, 
  FlaskConical 
} from "lucide-react";

export const SUBJECTS = [
  { id: "General", label: "General", icon: Compass },
  { id: "Mathematics", label: "Math", icon: Sigma },
  { id: "Physics", label: "Physics", icon: Atom },
  { id: "Chemistry", label: "Chemistry", icon: FlaskConical },
  { id: "Biology", label: "Biology", icon: Dna },
  { id: "Computer Science", label: "CS & Code", icon: Binary },
  { id: "Literature", label: "Literature", icon: BookText },
  { id: "History", label: "History", icon: Landmark },
  { id: "Economics", label: "Economics", icon: Percent },
];

interface OrbAISubjectSelectorProps {
  selectedSubject: string;
  onSelect: (subject: string) => void;
}

export function OrbAISubjectSelector({
  selectedSubject,
  onSelect,
}: OrbAISubjectSelectorProps) {
  return (
    <div className="flex items-center gap-1.5 overflow-x-auto py-1 hide-scrollbar">
      {SUBJECTS.map((sub) => {
        const isSelected = selectedSubject === sub.id;
        const Icon = sub.icon;

        return (
          <button
            key={sub.id}
            type="button"
            onClick={() => onSelect(sub.id)}
            className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all ${
              isSelected
                ? "bg-zinc-900 text-white shadow-sm dark:bg-white dark:text-zinc-950 scale-102"
                : "border border-zinc-200 bg-white/70 text-zinc-600 hover:border-zinc-300 hover:bg-white dark:border-white/5 dark:bg-white/[0.02] dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-white"
            }`}
          >
            <Icon className={`h-3 w-3 ${isSelected ? "text-amber-400 dark:text-[#946E1E]" : "text-zinc-400 dark:text-white/40"}`} />
            <span>{sub.label}</span>
          </button>
        );
      })}
    </div>
  );
}
