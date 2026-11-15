"use client";

import { useState } from "react";
import { CheckCircle2, XCircle, HelpCircle, Trophy, RotateCcw, Sparkles } from "lucide-react";
import confetti from "canvas-confetti";

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export function OrbAIQuizWidget({ questions }: { questions: QuizQuestion[] }) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);

  if (!questions || questions.length === 0) return null;

  const handleSelect = (qIndex: number, optionIndex: number) => {
    if (selectedAnswers[qIndex] !== undefined) return; // already answered

    const newAnswers = { ...selectedAnswers, [qIndex]: optionIndex };
    setSelectedAnswers(newAnswers);

    // If all questions are answered, check for celebration
    if (Object.keys(newAnswers).length === questions.length) {
      let correctCount = 0;
      questions.forEach((q, idx) => {
        if (newAnswers[idx] === q.correctIndex) correctCount++;
      });

      if (correctCount === questions.length) {
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
          });
        } catch {}
      }
    }
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setShowResults(false);
  };

  const answeredCount = Object.keys(selectedAnswers).length;
  let correctCount = 0;
  questions.forEach((q, idx) => {
    if (selectedAnswers[idx] === q.correctIndex) correctCount++;
  });

  return (
    <div className="my-6 w-full rounded-3xl border border-zinc-200 bg-zinc-50/50 p-5 sm:p-7 dark:border-white/10 dark:bg-white/[0.02]">
      {/* Quiz Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-zinc-200 dark:border-white/10">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-amber-500/10 text-[#946E1E] dark:bg-orbitus-gold/10 dark:text-orbitus-gold">
            <Trophy className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold tracking-tight text-zinc-900 dark:text-white">
              OrbAI Practice Quiz
            </h4>
            <p className="text-xs text-zinc-500 dark:text-white/40">
              {questions.length} questions • Test your recall & reasoning
            </p>
          </div>
        </div>

        {/* Live Score Badge */}
        <div className="flex items-center gap-3">
          {answeredCount > 0 && (
            <div className="rounded-full bg-white px-3 py-1 text-xs font-bold shadow-sm border border-zinc-200 dark:border-white/10 dark:bg-[#111]">
              <span className="text-zinc-500 dark:text-white/40">Score: </span>
              <span className={correctCount === answeredCount ? "text-emerald-500" : "text-[#946E1E] dark:text-orbitus-gold"}>
                {correctCount} / {answeredCount}
              </span>
            </div>
          )}

          {answeredCount === questions.length && (
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold text-zinc-700 shadow-sm transition-all hover:bg-zinc-50 active:scale-95 dark:border-white/10 dark:bg-[#111] dark:text-white"
            >
              <RotateCcw className="h-3 w-3" /> Retry
            </button>
          )}
        </div>
      </div>

      {/* Questions List */}
      <div className="mt-6 space-y-6">
        {questions.map((q, qIdx) => {
          const isAnswered = selectedAnswers[qIdx] !== undefined;
          const selectedOption = selectedAnswers[qIdx];
          const isCorrect = selectedOption === q.correctIndex;

          return (
            <div 
              key={qIdx}
              className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm dark:border-white/5 dark:bg-[#0c0c0c]"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-xs font-bold text-zinc-700 dark:bg-white/10 dark:text-white">
                  {qIdx + 1}
                </span>
                <p className="text-sm font-semibold leading-relaxed text-zinc-900 dark:text-zinc-100">
                  {q.question}
                </p>
              </div>

              {/* Options */}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt, optIdx) => {
                  const isThisSelected = selectedOption === optIdx;
                  const isThisCorrect = q.correctIndex === optIdx;

                  let style = "border-zinc-200 bg-zinc-50/50 hover:bg-zinc-100 dark:border-white/5 dark:bg-white/[0.02] dark:hover:bg-white/5 text-zinc-700 dark:text-zinc-300";

                  if (isAnswered) {
                    if (isThisCorrect) {
                      style = "border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-semibold ring-1 ring-emerald-500/20";
                    } else if (isThisSelected && !isCorrect) {
                      style = "border-rose-500/50 bg-rose-500/10 text-rose-700 dark:text-rose-400 font-semibold ring-1 ring-rose-500/20";
                    } else {
                      style = "opacity-50 border-zinc-200 dark:border-white/5 text-zinc-400 dark:text-white/30";
                    }
                  }

                  const letters = ["A", "B", "C", "D"];

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelect(qIdx, optIdx)}
                      className={`flex items-center justify-between rounded-xl border p-3 text-left text-xs transition-all duration-200 ${style}`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-current text-[10px] font-bold">
                          {letters[optIdx] || optIdx + 1}
                        </span>
                        <span className="leading-snug">{opt}</span>
                      </div>

                      {isAnswered && isThisCorrect && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                      )}
                      {isAnswered && isThisSelected && !isCorrect && (
                        <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation Dropdown / Box */}
              {isAnswered && (
                <div className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-xs text-zinc-700 dark:border-white/5 dark:bg-white/[0.03] dark:text-zinc-300 animate-in fade-in duration-300">
                  <div className="flex items-center gap-1.5 font-bold text-zinc-900 dark:text-white mb-1">
                    <HelpCircle className="h-3.5 w-3.5 text-[#946E1E] dark:text-orbitus-gold" />
                    Explanation
                  </div>
                  <p className="leading-relaxed text-zinc-600 dark:text-white/70">
                    {q.explanation}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
