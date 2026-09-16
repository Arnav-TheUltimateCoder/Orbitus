"use client";

import React, { useState } from "react";
import { useCampusStore } from "@/context/CampusContext";
import { isDevMode } from "@/lib/auth";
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
  Users,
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
      title: "Load NCERT Science Ch 5",
      subject: "Science",
      topic: "The Fundamental Unit of Life (Cell)",
      text: "The cell is the fundamental structural and functional unit of all living organisms. In eukaryotic cells, the nucleus contains chromosomes, which are composed of DNA and protein. The endoplasmic reticulum (ER) forms a network of membrane-bound tubes. Rough ER has ribosomes attached and synthesizes proteins, while Smooth ER manufactures fat molecules or lipids.",
    },
    {
      title: "Load Civics Ch 2",
      subject: "Social Science (Civics)",
      topic: "Constitutional Design",
      text: "A constitution is the supreme law that determines the relationship among people living in a territory and their relationship with the government. The Indian Constitution was drafted by an assembly of elected representatives called the Constituent Assembly. It guarantees equality, liberty, and justice, establishing India as a sovereign, socialist, secular, and democratic republic.",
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

  const handlePublishQuiz = async () => {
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

    try {
      const response = await fetch("/api/quizzes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newQuiz),
      });
      if (!response.ok) throw new Error("Publish failed");
      const { quiz } = await response.json();
      addQuiz({ ...newQuiz, id: quiz.id, createdAt: quiz.created_at });
      setPublishSuccess(true);
    } catch {
      if (!isDevMode()) {
        alert("Quiz publishing failed. Please try again.");
        return;
      }
      addQuiz(newQuiz);
      setPublishSuccess(true);
    }
  };

  const [activeTab, setActiveTab] = useState<"ai-studio" | "roll-call" | "comms">("ai-studio");

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Integrated HRMS Bar (F04, F05) */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-white/60 backdrop-blur-md rounded-2xl border border-slate-200/60 shadow-sm">
        <div className="flex items-center gap-4 text-xs font-semibold text-slate-700">
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" /> Geo-Punch In: 07:42 AM
          </span>
          <span className="hidden sm:flex items-center gap-1.5">
             Casual Leave: 8 remaining
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 text-xs font-bold transition-colors">
            <AlertCircle className="w-3.5 h-3.5" /> 1 Proxy Period Available (P3)
          </button>
        </div>
      </div>

      {/* Clean Tab Switcher */}
      <div className="flex items-center gap-2 p-1 bg-slate-200/60 backdrop-blur-md rounded-2xl border border-slate-300/40 w-max overflow-x-auto">
        <button
          onClick={() => setActiveTab("ai-studio")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
            activeTab === "ai-studio" ? "bg-white text-purple-700 shadow-sm" : "text-slate-600 hover:bg-white/40"
          }`}
        >
          <Sparkles className="w-4 h-4" /> NCERT AI Studio & CBSE Export
        </button>
        <button
          onClick={() => setActiveTab("roll-call")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
            activeTab === "roll-call" ? "bg-white text-emerald-700 shadow-sm" : "text-slate-600 hover:bg-white/40"
          }`}
        >
          <CheckCircle2 className="w-4 h-4" /> 1-Tap Class Roll Call
        </button>
        <button
          onClick={() => setActiveTab("comms")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
            activeTab === "comms" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:bg-white/40"
          }`}
        >
          <Send className="w-4 h-4" /> Unified School Comms
        </button>
      </div>

      {/* TAB A: AI STUDIO */}
      {activeTab === "ai-studio" && (
        <>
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
                      NEP 2020 Aligned
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 mt-0.5">
                    Convert textbook photos into auto-graded, Bloom-aligned quizzes. Synced to Competency Ledger (F20).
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
              <option value="Grade 9-B">Grade 9-B (Aarav&apos;s Class)</option>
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
                Assigned to: <strong>{grade}</strong> · Includes Bloom&apos;s Taxonomy tags and pedagogical explanations
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => alert("Downloading CBSE A4 Printable Exam format...")}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs shadow-sm border border-slate-200 transition-all active:scale-95"
              >
                <FileText className="w-4 h-4" />
                <span>Export CBSE A4 Printable</span>
              </button>
              
              {publishSuccess ? (
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3.5 py-2 rounded-xl border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Published to Student Dashboard!</span>
                </div>
              ) : (
                <button
                  onClick={() => void handlePublishQuiz()}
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
      </>
      )}

      {/* TAB B: 1-Tap Class Roll Call (F01) */}
      {activeTab === "roll-call" && (
        <div className="glass-panel-elevated rounded-3xl p-6 border border-white/60 animate-fadeIn">
          <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200/60">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">1-Tap Exception Grid</h2>
                <p className="text-xs text-slate-500">Grade 9-B • Auto-defaults to Present</p>
              </div>
            </div>
            <button
              onClick={() => alert("Roll call locked and synced to office.")}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all active:scale-95"
            >
              Submit to Office
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {/* Mock Students */}
            {[
              { id: 1, name: "Aarav S.", status: "present" },
              { id: 2, name: "Isha M.", status: "absent" },
              { id: 3, name: "Rohan K.", status: "present" },
              { id: 4, name: "Diya V.", status: "late" },
              { id: 5, name: "Kabir D.", status: "present" },
              { id: 6, name: "Ananya P.", status: "present" },
            ].map((s) => (
              <div
                key={s.id}
                className={`p-3 rounded-2xl border flex flex-col items-center justify-center text-center cursor-pointer transition-all active:scale-95 ${
                  s.status === "present"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : s.status === "absent"
                    ? "bg-rose-50 border-rose-200 text-rose-900"
                    : "bg-amber-50 border-amber-200 text-amber-900"
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm mb-2 shadow-sm ${
                    s.status === "present"
                      ? "bg-emerald-200 text-emerald-800"
                      : s.status === "absent"
                      ? "bg-rose-200 text-rose-800"
                      : "bg-amber-200 text-amber-800"
                  }`}
                >
                  {s.name.charAt(0)}
                </div>
                <span className="text-xs font-bold">{s.name}</span>
                <span className="text-[10px] font-semibold opacity-70 uppercase tracking-widest mt-0.5">
                  {s.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB C: Unified Comms (F06) */}
      {activeTab === "comms" && (
        <div className="glass-panel-elevated rounded-3xl p-6 border border-white/60 animate-fadeIn">
           <div className="flex flex-col items-center justify-center text-center py-10">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                <Send className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Tri-Directional Unified Comms</h2>
              <p className="text-sm text-slate-500 max-w-md mt-2">
                Connect with Parents, Students, and the Staff Room in isolated channels. 
                (F24) WhatsApp Digest triggers automatically at 4 PM.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 w-full max-w-3xl">
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col items-center gap-2">
                   <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
                     <Users className="w-5 h-5" />
                   </div>
                   <span className="font-bold text-sm text-slate-900">Parent Inquiries</span>
                   <span className="text-xs text-slate-500">2 Pending Tickets</span>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col items-center gap-2">
                   <div className="w-10 h-10 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center">
                     <BookOpen className="w-5 h-5" />
                   </div>
                   <span className="font-bold text-sm text-slate-900">Student Doubts</span>
                   <span className="text-xs text-slate-500">Chapter-linked Q&A</span>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col items-center gap-2">
                   <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center">
                     <Sparkles className="w-5 h-5" />
                   </div>
                   <span className="font-bold text-sm text-slate-900">Staff Circulars</span>
                   <span className="text-xs text-slate-500">Latest: Half-yearly duty</span>
                </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
