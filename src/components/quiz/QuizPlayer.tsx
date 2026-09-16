"use client";

import React, { useState } from "react";
import { Quiz } from "@/types";
import { useCampusStore } from "@/context/CampusContext";
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  Award,
  HelpCircle,
  RotateCcw,
  BookOpen,
} from "lucide-react";

interface QuizPlayerProps {
  quiz: Quiz;
  onClose?: () => void;
}

export default function QuizPlayer({ quiz, onClose }: QuizPlayerProps) {
  const { submitQuizScore } = useCampusStore();

  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>(
    quiz.userAnswers || {}
  );
  const [showExplanation, setShowExplanation] = useState<Record<number, boolean>>({});

  const handleSelectOption = (questionIndex: number, optionIndex: number) => {
    // If already answered, don't allow change in strict self-check or allow testing
    if (selectedAnswers[questionIndex] !== undefined) return;

    const newAnswers = { ...selectedAnswers, [questionIndex]: optionIndex };
    setSelectedAnswers(newAnswers);

    // If all questions are answered, submit score
    if (Object.keys(newAnswers).length === quiz.questions.length) {
      let score = 0;
      quiz.questions.forEach((q, idx) => {
        if (newAnswers[idx] === q.correctAnswer) {
          score++;
        }
      });
      submitQuizScore(quiz.id, score, quiz.questions.length, newAnswers);
    }
  };

  const handleToggleExplanation = (questionIndex: number) => {
    setShowExplanation((prev) => ({ ...prev, [questionIndex]: !prev[questionIndex] }));
  };

  const answeredCount = Object.keys(selectedAnswers).length;
  const isFinished = answeredCount === quiz.questions.length;

  let score = 0;
  quiz.questions.forEach((q, idx) => {
    if (selectedAnswers[idx] === q.correctAnswer) score++;
  });

  const handleReset = () => {
    setSelectedAnswers({});
    setShowExplanation({});
  };

  return (
    <div className="space-y-5">
      {/* Quiz Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/60">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900">{quiz.title}</h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
              {quiz.subject}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            {quiz.topic} · Assigned to {quiz.assignedClass}
          </p>
        </div>

        {/* Progress or Score Pill */}
        <div className="flex items-center gap-2">
          {isFinished ? (
            <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold">
              <Award className="w-4 h-4 text-emerald-600" />
              <span>
                Score: {score} / {quiz.questions.length} (
                {Math.round((score / quiz.questions.length) * 100)}%)
              </span>
            </div>
          ) : (
            <div className="text-xs text-slate-500 font-medium">
              Progress: <strong>{answeredCount}</strong> of {quiz.questions.length}
            </div>
          )}

          {isFinished && (
            <button
              onClick={handleReset}
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
              title="Retake Quiz"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Questions Stack */}
      <div className="space-y-4">
        {quiz.questions.map((q, qIndex) => {
          const userAnswer = selectedAnswers[qIndex];
          const hasAnswered = userAnswer !== undefined;
          const isUserCorrect = hasAnswered && userAnswer === q.correctAnswer;

          return (
            <div
              key={q.id || qIndex}
              className={`p-4 rounded-2xl border transition-all ${
                hasAnswered
                  ? isUserCorrect
                    ? "bg-emerald-50/40 border-emerald-200"
                    : "bg-rose-50/30 border-rose-200"
                  : "bg-white/80 border-slate-200/80"
              }`}
            >
              {/* Question metadata & taxonomy */}
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold text-slate-400">Question {qIndex + 1}</span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                    Bloom&apos;s: {q.bloomsTaxonomy}
                  </span>
                  {hasAnswered && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 ${
                        isUserCorrect
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {isUserCorrect ? (
                        <>
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Correct
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3 h-3 text-rose-600" /> Incorrect
                        </>
                      )}
                    </span>
                  )}
                </div>
              </div>

              {/* Question Text */}
              <p className="text-sm font-semibold text-slate-900 mb-3">{q.question}</p>

              {/* Options */}
              <div className="space-y-2">
                {q.options.map((opt, optIndex) => {
                  const isSelected = userAnswer === optIndex;
                  const isCorrect = optIndex === q.correctAnswer;

                  let optionStyle =
                    "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer";

                  if (hasAnswered) {
                    if (isCorrect) {
                      optionStyle =
                        "bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold shadow-sm";
                    } else if (isSelected && !isCorrect) {
                      optionStyle = "bg-rose-50 border-rose-300 text-rose-900 line-through";
                    } else {
                      optionStyle = "bg-slate-50/60 border-slate-200 text-slate-400 opacity-60";
                    }
                  }

                  return (
                    <button
                      key={optIndex}
                      onClick={() => handleSelectOption(qIndex, optIndex)}
                      disabled={hasAnswered}
                      className={`w-full p-2.5 rounded-xl text-xs text-left flex items-center justify-between gap-3 border transition-all ${optionStyle}`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] flex-shrink-0 ${
                            hasAnswered && isCorrect
                              ? "bg-emerald-600 text-white"
                              : hasAnswered && isSelected && !isCorrect
                              ? "bg-rose-600 text-white"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {String.fromCharCode(65 + optIndex)}
                        </span>
                        <span>{opt}</span>
                      </div>

                      {hasAnswered && isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      )}
                      {hasAnswered && isSelected && !isCorrect && (
                        <XCircle className="w-4 h-4 text-rose-500 flex-shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation trigger */}
              {hasAnswered && (
                <div className="mt-3 pt-2 border-t border-slate-200/50">
                  <button
                    onClick={() => handleToggleExplanation(qIndex)}
                    className="text-[11px] font-semibold text-purple-700 hover:text-purple-800 flex items-center gap-1"
                  >
                    <HelpCircle className="w-3 h-3" />
                    <span>
                      {showExplanation[qIndex] ? "Hide Pedagogical Rationale" : "Why is this the answer?"}
                    </span>
                  </button>

                  {showExplanation[qIndex] && (
                    <div className="mt-2 p-2.5 rounded-xl bg-purple-50/70 border border-purple-200/60 text-xs text-purple-900 animate-fadeIn">
                      <strong>Scientific Explanation: </strong>
                      {q.explanation}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
