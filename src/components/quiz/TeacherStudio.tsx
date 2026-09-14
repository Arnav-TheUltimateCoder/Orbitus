"use client";

import React, { useState } from "react";
import { useCampusStore } from "@/context/CampusContext";
import { Quiz, QuizQuestion } from "@/types";
import {
  Sparkles,
  UploadCloud,
  FileText,
  Image as ImageIcon,
  CheckCircle2,
  BookOpen,
  Send,
  Loader2,
  AlertCircle,
  HelpCircle,
  Trash2,
} from "lucide-react";

export default function TeacherStudio() {
  const { addQuiz } = useCampusStore();

  const [subject, setSubject] = useState<string>("Biology");
  const [topic, setTopic] = useState<string>("Photosynthesis & Light Reactions");
  const [grade, setGrade] = useState<string>("Grade 9-B");
  const [textExcerpt, setTextExcerpt] = useState<string>("");
  const [uploadedImage, setUploadedImage] = useState<{ base64: string; name: string } | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [generatedQuestions, setGeneratedQuestions] = useState<QuizQuestion[] | null>(null);
  const [generationNotice, setGenerationNotice] = useState<string | null>(null);
  const [publishSuccess, setPublishSuccess] = useState<boolean>(false);

  // Sample curriculum presets for instant hackathon testing
  const samplePresets = [
    {
      title: "Biology: Photosynthesis",
      subject: "Biology",
      topic: "Thylakoid Photolysis & Calvin Cycle",
      text: "Photosynthesis occurs in chloroplasts. In the light-dependent reactions within thylakoid membranes, chlorophyll absorbs photons, splitting water molecules into oxygen, protons, and high-energy electrons (photolysis). These electrons move through Photosystem II and I to generate ATP and NADPH. The dark reaction (Calvin-Benson cycle) operates in the stroma, utilizing RuBisCO to fix atmospheric carbon dioxide into carbohydrates.",
    },
    {
      title: "Physics: Newton's Laws",
      subject: "Physics",
      topic: "Kinematics & Conservation of Momentum",
      text: "Newton's First Law states that an object continues in its state of rest or uniform motion unless an unbalanced net external force acts upon it. Newton's Second Law quantifies this: Force equals the time rate of change of momentum (F = dp/dt = m*a). Newton's Third Law establishes that whenever object A exerts a force on object B, object B simultaneously exerts an equal and opposite reaction force on object A. In isolated systems, total linear momentum is strictly conserved.",
    },
    {
      title: "Civics: Constitution",
      subject: "Social Science",
      topic: "Indian Federalism & Fundamental Rights",
      text: "The Constitution of India establishes a sovereign, socialist, secular, democratic republic. Part III guarantees Fundamental Rights enforceable through judicial review under Article 32 (Right to Constitutional Remedies). The Seventh Schedule divides legislative powers into Union, State, and Concurrent Lists, embodying an asymmetric quasi-federal structure with a strong central bias in emergency situations.",
    },
  ];

  const handleApplyPreset = (preset: (typeof samplePresets)[0]) => {
    setSubject(preset.subject);
    setTopic(preset.topic);
    setTextExcerpt(preset.text);
    setUploadedImage(null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setUploadedImage({
        base64: reader.result as string,
        name: file.name,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateQuiz = async () => {
    if (!textExcerpt && !uploadedImage) {
      alert("Please enter a textbook text excerpt, select a sample preset, or upload a textbook photo.");
      return;
    }

    setIsLoading(true);
    setGeneratedQuestions(null);
    setGenerationNotice(null);
    setPublishSuccess(false);

    try {
      const res = await fetch("/api/quiz/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: textExcerpt,
          imageBase64: uploadedImage?.base64,
          subject,
          topic,
        }),
      });

      const data = await res.json();
      if (data.success && data.questions) {
        setGeneratedQuestions(data.questions);
        if (data.notice) {
          setGenerationNotice(data.notice);
        }
      } else {
        alert("Generation error: " + (data.error || "Unknown error"));
      }
    } catch (err) {
      console.error(err);
      alert("Failed to connect to quiz generation API");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePublishQuiz = () => {
    if (!generatedQuestions || generatedQuestions.length === 0) return;

    const newQuiz: Quiz = {
      id: `quiz-${Date.now()}`,
      title: `${subject}: ${topic}`,
      subject,
      grade,
      topic,
      createdAt: "Just now",
      assignedClass: grade,
      questions: generatedQuestions,
    };

    addQuiz(newQuiz);
    setPublishSuccess(true);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Studio Banner */}
      <div className="glass-panel-elevated rounded-3xl p-6 border border-white/60">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-purple-600/30">
              <Sparkles className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">Educator GenAI Studio</h1>
                <span className="text-xs uppercase font-bold tracking-widest px-2.5 py-1 rounded-full bg-purple-100 text-purple-800 border border-purple-300">
                  Gemini Multimodal
                </span>
              </div>
              <p className="text-sm text-slate-500 mt-0.5">
                Convert textbook photos, worksheets, or lesson excerpts into auto-graded, Bloom-aligned quizzes in seconds.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium bg-slate-100 px-3 py-1.5 rounded-xl">
            <span>Teacher: Mrs. Nandini Rao</span>
            <span>·</span>
            <span>Science Dept</span>
          </div>
        </div>

        {/* 1-Click Sample Curriculum Presets */}
        <div className="mt-6 pt-5 border-t border-slate-200/60">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            1-Click Sample Curriculum Excerpts (Instant Test):
          </p>
          <div className="flex flex-wrap gap-2">
            {samplePresets.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => handleApplyPreset(preset)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-purple-50 hover:text-purple-700 hover:border-purple-200 border border-slate-200 text-xs font-semibold text-slate-700 transition-colors flex items-center gap-1.5"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{preset.title}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Input Configuration Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Biology, Physics"
              className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Topic / Unit</label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Cellular Respiration"
              className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Target Classroom</label>
            <select
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="Grade 9-B">Grade 9-B (Aarav's Class)</option>
              <option value="Grade 9-A">Grade 9-A</option>
              <option value="Grade 10-A">Grade 10-A</option>
            </select>
          </div>
        </div>

        {/* Multimodal Upload & Text Dropzone */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {/* Text Excerpt Box */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Textbook Excerpt / Chapter Notes
            </label>
            <textarea
              rows={6}
              value={textExcerpt}
              onChange={(e) => setTextExcerpt(e.target.value)}
              placeholder="Paste textbook paragraph or question bank excerpt here..."
              className="w-full p-3.5 rounded-2xl bg-white border border-slate-200 text-xs font-normal text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {/* Photo Upload Dropzone */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Multimodal Photo / Worksheet Scan
            </label>
            <div className="relative border-2 border-dashed border-slate-300 hover:border-purple-400 rounded-2xl p-5 flex flex-col items-center justify-center min-h-[148px] bg-slate-50/60 transition-colors">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />

              {uploadedImage ? (
                <div className="flex flex-col items-center text-center">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center mb-1">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-800 max-w-[200px] truncate">
                    {uploadedImage.name}
                  </span>
                  <span className="text-[10px] text-emerald-600 font-semibold">Image loaded ready for OCR</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setUploadedImage(null);
                    }}
                    className="mt-2 text-[11px] text-rose-600 hover:underline flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" /> Remove image
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center text-center pointer-events-none">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-1">
                    <UploadCloud className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-700">Click or drag textbook photo here</span>
                  <span className="text-[10px] text-slate-400 mt-0.5">Supports PNG, JPG, scanned worksheets</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Generate Button */}
        <div className="mt-5 flex items-center justify-end">
          <button
            onClick={handleGenerateQuiz}
            disabled={isLoading}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold text-sm shadow-lg shadow-purple-600/25 transition-all disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Synthesizing Exam Questions via Gemini...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Auto-Graded Quiz</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Generated Quiz Review Section */}
      {generatedQuestions && (
        <div className="glass-panel-elevated rounded-3xl p-6 border border-white/60 space-y-4 animate-fadeIn">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/60">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">Extracted Quiz: {topic}</h2>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                  3 Questions
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Assigned to: <strong>{grade}</strong> · Includes Bloom's Taxonomy tags and pedagogical explanations
              </p>
            </div>

            <div className="flex items-center gap-3">
              {publishSuccess ? (
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3.5 py-2 rounded-xl border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Published to Student Dashboard!</span>
                </div>
              ) : (
                <button
                  onClick={handlePublishQuiz}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all active:scale-95"
                >
                  <Send className="w-4 h-4" />
                  <span>Publish & Assign to Class 9-B</span>
                </button>
              )}
            </div>
          </div>

          {generationNotice && (
            <div className="px-3.5 py-2 rounded-xl bg-purple-50 border border-purple-200 text-xs text-purple-800 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600 flex-shrink-0" />
              <span>{generationNotice}</span>
            </div>
          )}

          {/* Question Cards List */}
          <div className="space-y-4 mt-4">
            {generatedQuestions.map((q, qIndex) => (
              <div key={q.id || qIndex} className="p-4 rounded-2xl bg-white/80 border border-slate-200/80 shadow-sm">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-bold text-slate-400">Question {qIndex + 1}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                    Bloom: {q.bloomsTaxonomy}
                  </span>
                </div>

                <p className="text-sm font-semibold text-slate-900 mb-3">{q.question}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, optIndex) => {
                    const isCorrect = optIndex === q.correctAnswer;
                    return (
                      <div
                        key={optIndex}
                        className={`p-2.5 rounded-xl text-xs flex items-center gap-2 border ${
                          isCorrect
                            ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-semibold"
                            : "bg-slate-50 border-slate-200 text-slate-600"
                        }`}
                      >
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] ${
                            isCorrect ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {String.fromCharCode(65 + optIndex)}
                        </span>
                        <span>{opt}</span>
                        {isCorrect && (
                          <span className="ml-auto text-[10px] uppercase font-bold text-emerald-700">Correct Key</span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {q.explanation && (
                  <div className="mt-3 p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/60 text-xs text-amber-900">
                    <strong>Pedagogical Explanation: </strong>
                    <span>{q.explanation}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
