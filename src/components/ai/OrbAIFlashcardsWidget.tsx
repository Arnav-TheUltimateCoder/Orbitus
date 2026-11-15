"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, RotateCw, CheckCircle2, BookmarkCheck, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export interface Flashcard {
  front: string;
  back: string;
}

export function OrbAIFlashcardsWidget({ cards }: { cards: Flashcard[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [mastered, setMastered] = useState<Set<number>>(new Set());

  if (!cards || cards.length === 0) return null;

  const currentCard = cards[currentIndex] || cards[0];
  const isCurrentMastered = mastered.has(currentIndex);

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % cards.length);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
  };

  const toggleMastered = () => {
    setMastered((prev) => {
      const next = new Set(prev);
      if (next.has(currentIndex)) {
        next.delete(currentIndex);
      } else {
        next.add(currentIndex);
      }
      return next;
    });
  };

  const progressPercent = Math.round((mastered.size / cards.length) * 100);

  return (
    <div className="my-6 w-full rounded-3xl border border-amber-500/20 bg-gradient-to-b from-amber-500/[0.04] to-transparent p-5 sm:p-6 shadow-sm dark:border-orbitus-gold/20 dark:bg-white/[0.02]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-200/60 dark:border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/10 text-[#946E1E] dark:bg-orbitus-gold/10 dark:text-orbitus-gold">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white">
              OrbAI Active Recall Deck
            </h4>
            <p className="text-[11px] text-zinc-500 dark:text-white/40">
              Card {currentIndex + 1} of {cards.length} • {mastered.size} mastered
            </p>
          </div>
        </div>

        {/* Progress Pill */}
        <div className="flex items-center gap-2">
          <div className="h-2 w-20 sm:w-28 overflow-hidden rounded-full bg-zinc-200 dark:bg-white/10">
            <div 
              className="h-full bg-gradient-to-r from-amber-500 to-[#946E1E] dark:from-orbitus-gold dark:to-amber-400 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-[11px] font-bold text-[#946E1E] dark:text-orbitus-gold">
            {progressPercent}%
          </span>
        </div>
      </div>

      {/* 3D Flip Card Container */}
      <div className="py-6 flex justify-center">
        <div 
          onClick={() => setIsFlipped(!isFlipped)}
          className="relative h-64 sm:h-72 w-full max-w-lg cursor-pointer select-none perspective-1000"
        >
          <motion.div
            className="relative h-full w-full rounded-2xl border border-zinc-200 bg-white p-6 shadow-md transition-all duration-500 dark:border-white/10 dark:bg-[#0c0c0c] flex flex-col justify-between"
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            transition={{ duration: 0.4 }}
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* Front & Back Content */}
            <div className={`h-full w-full flex flex-col justify-between ${isFlipped ? "[transform:rotateY(180deg)]" : ""}`}>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#946E1E] bg-amber-500/10 dark:text-orbitus-gold dark:bg-orbitus-gold/10">
                  {isFlipped ? "Answer / Solution" : "Question / Concept"}
                </span>
                <span className="text-[11px] text-zinc-400 dark:text-white/30 flex items-center gap-1">
                  <RotateCw className="h-3 w-3" /> Click card to flip
                </span>
              </div>

              <div className="my-auto text-center px-4">
                <p className="text-base sm:text-lg font-medium leading-relaxed text-zinc-900 dark:text-white">
                  {isFlipped ? currentCard.back : currentCard.front}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-white/5">
                <span className="text-[11px] font-medium text-zinc-400 dark:text-white/30">
                  {isCurrentMastered ? "✓ Marked as Mastered" : "Tap check to master"}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMastered();
                  }}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                    isCurrentMastered
                      ? "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400"
                      : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-white/5 dark:text-white/60 dark:hover:bg-white/10"
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {isCurrentMastered ? "Mastered" : "Mark Mastered"}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Navigation Controls */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={handlePrev}
          className="flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 shadow-sm transition-all hover:bg-zinc-50 active:scale-95 dark:border-white/10 dark:bg-[#111] dark:text-zinc-200 dark:hover:bg-white/5"
        >
          <ChevronLeft className="h-4 w-4" /> Previous
        </button>

        <div className="flex gap-1.5">
          {cards.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setIsFlipped(false);
                setCurrentIndex(i);
              }}
              className={`h-2 rounded-full transition-all ${
                i === currentIndex
                  ? "w-6 bg-[#946E1E] dark:bg-orbitus-gold"
                  : mastered.has(i)
                  ? "w-2 bg-emerald-500"
                  : "w-2 bg-zinc-300 dark:bg-white/20"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={handleNext}
          className="flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 shadow-sm transition-all hover:bg-zinc-50 active:scale-95 dark:border-white/10 dark:bg-[#111] dark:text-zinc-200 dark:hover:bg-white/5"
        >
          Next <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
