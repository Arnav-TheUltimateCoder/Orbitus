"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FileSpreadsheet, Sparkles, Download, Copy, Check, Printer, 
  BookOpen, Sliders, CheckCircle2, RefreshCw, Eye, EyeOff,
  Share2, Save, FileText, ChevronRight, HelpCircle
} from "lucide-react";

interface ExamQuestion {
  id: string;
  section: "A" | "B" | "C";
  number: number;
  marks: number;
  text: string;
  options?: string[];
  answerKey: string;
}

export default function ExamMakerPage() {
  const [subject, setSubject] = useState("Physics");
  const [grade, setGrade] = useState("Class 10");
  const [board, setBoard] = useState("CBSE");
  const [topic, setTopic] = useState("Electricity, Ohm's Law & Circuit Calculations");
  const [totalMarks, setTotalMarks] = useState(40);
  const [difficulty, setDifficulty] = useState<"standard" | "rigorous" | "foundational">("standard");
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  const [copied, setCopied] = useState(false);
  const [savedToVault, setSavedToVault] = useState(false);

  // Generated exam state
  const [examQuestions, setExamQuestions] = useState<ExamQuestion[]>([
    {
      id: "q1",
      section: "A",
      number: 1,
      marks: 1,
      text: "A cylindrical conductor of length 'l' and uniform cross-sectional area 'A' has resistance 'R'. Another conductor of length '2.5l' and resistance '0.5R' of the same material has area of cross-section:",
      options: ["5 A", "2.5 A", "0.2 A", "1.25 A"],
      answerKey: "Option (a): R = ρ(l/A). For new conductor: 0.5R = ρ(2.5l / A'). Solving gives A' = 5A.",
    },
    {
      id: "q2",
      section: "A",
      number: 2,
      marks: 1,
      text: "The resistivity of a metallic wire depends strictly on:",
      options: ["Its length", "Its shape", "Its thickness", "Nature of material and temperature"],
      answerKey: "Option (d): Resistivity is an intrinsic material property that depends on the nature of material and temperature, independent of dimensions.",
    },
    {
      id: "q3",
      section: "A",
      number: 3,
      marks: 1,
      text: "Assertion (A): In a series circuit, the current is constant throughout the electrical circuit. Reason (R): All components in series connect end-to-end providing a single continuous path for charge.",
      options: [
        "Both A and R are true and R is correct explanation of A",
        "Both A and R are true but R is NOT the correct explanation",
        "A is true but R is false",
        "A is false but R is true"
      ],
      answerKey: "Option (a): Both A and R are true, and R correctly explains why current cannot branch in a series path.",
    },
    {
      id: "q4",
      section: "B",
      number: 4,
      marks: 3,
      text: "State Joule's Law of Heating. An electric iron of resistance 20 Ω takes a current of 5 A. Calculate the heat developed in Joules in 30 seconds.",
      answerKey: "Statement (1 mark): Heat generated H = I²Rt. Calculation (2 marks): H = (5)² × 20 × 30 = 25 × 600 = 15,000 J (or 15 kJ).",
    },
    {
      id: "q5",
      section: "B",
      number: 5,
      marks: 3,
      text: "Three resistors of 4 Ω, 6 Ω, and 12 Ω are connected in parallel across a 6 V battery. Calculate: (i) Effective resistance of the combination, (ii) Total current drawn from the battery.",
      answerKey: "(i) 1/Rp = 1/4 + 1/6 + 1/12 = (3 + 2 + 1)/12 = 6/12 = 1/2 => Rp = 2 Ω (1.5 marks). (ii) Total current I = V / Rp = 6 V / 2 Ω = 3 A (1.5 marks).",
    },
    {
      id: "q6",
      section: "C",
      number: 6,
      marks: 5,
      text: "Derive the mathematical expression for the equivalent resistance of three resistors R1, R2, and R3 connected in series. Draw a neat circuit diagram including an ammeter, voltmeter across R2, battery of 3 cells, and a plug key.",
      answerKey: "Circuit Diagram (1.5 marks): Neat drawing with correct polarity of ammeter in series and voltmeter across R2. Derivation (3.5 marks): In series, V = V1 + V2 + V3. Applying Ohm's law V = IR, IRs = IR1 + IR2 + IR3 => Rs = R1 + R2 + R3.",
    },
  ]);

  const handleGenerate = () => {
    setIsGenerating(true);
    setSavedToVault(false);
    setTimeout(() => {
      setIsGenerating(false);
    }, 1200);
  };

  const handleCopy = () => {
    const text = examQuestions
      .map(
        (q) =>
          `Q${q.number} [${q.marks} Mark${q.marks > 1 ? "s" : ""}]\n${q.text}\n${
            q.options ? q.options.map((o, idx) => `  (${String.fromCharCode(97 + idx)}) ${o}`).join("\n") + "\n" : ""
          }${showAnswerKey ? `Answer/Marking: ${q.answerKey}\n` : ""}`
      )
      .join("\n");
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveVault = () => {
    setSavedToVault(true);
    setTimeout(() => setSavedToVault(false), 3000);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 pb-32 text-white">
      
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.6 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-6"
      >
        <div>
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-orbitus-gold" />
            <span className="text-[11px] font-bold tracking-[0.25em] uppercase text-orbitus-gold">
              Teacher Studio • Gemini 3.8
            </span>
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl font-light tracking-tight text-white">
            AI Exam Paper &amp; <span className="font-serif italic font-light text-orbitus-gold">Worksheet Maker</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400 font-light">
            Generate balanced question papers with syllabus-aligned sections, marking schemes, and print layouts in seconds.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowAnswerKey(!showAnswerKey)}
            className={`flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-semibold transition-all ${
              showAnswerKey
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                : "border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10"
            }`}
          >
            {showAnswerKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            <span>{showAnswerKey ? "Hide Answer Key" : "Show Answer Key"}</span>
          </button>

          <button
            onClick={handleCopy}
            className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 text-white px-4 py-2.5 text-xs font-semibold transition-all"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? "Copied" : "Copy Paper"}</span>
          </button>

          <button
            onClick={handleSaveVault}
            className="flex items-center gap-2 rounded-2xl border border-orbitus-gold/30 bg-orbitus-gold/10 hover:bg-orbitus-gold/20 text-orbitus-gold px-4 py-2.5 text-xs font-semibold transition-all"
          >
            {savedToVault ? <Check className="h-4 w-4 text-emerald-400" /> : <Save className="h-4 w-4" />}
            <span>{savedToVault ? "Saved in Vault" : "Save to Vault"}</span>
          </button>
        </div>
      </motion.div>

      {/* Main Grid: Form Builder (4 cols) + Paper Preview (8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Configuration Controls */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-3xl border border-white/[0.08] bg-[#0A0A0E] p-6 shadow-sm space-y-5">
            <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider border-b border-white/5 pb-3">
              <Sliders className="h-4 w-4 text-orbitus-gold" />
              <span>Syllabus &amp; Exam Blueprint</span>
            </div>

            {/* Subject & Grade */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Subject</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full h-9 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 text-xs text-white outline-none focus:border-orbitus-gold/50 cursor-pointer"
                >
                  <option value="Physics" className="bg-[#0f0f13]">Physics</option>
                  <option value="Mathematics" className="bg-[#0f0f13]">Mathematics</option>
                  <option value="Chemistry" className="bg-[#0f0f13]">Chemistry</option>
                  <option value="Biology" className="bg-[#0f0f13]">Biology</option>
                  <option value="Computer Science" className="bg-[#0f0f13]">Computer Science</option>
                  <option value="Social Science" className="bg-[#0f0f13]">Social Science</option>
                  <option value="English Literature" className="bg-[#0f0f13]">English</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Grade</label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full h-9 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 text-xs text-white outline-none focus:border-orbitus-gold/50 cursor-pointer"
                >
                  <option value="Class 8" className="bg-[#0f0f13]">Class 8</option>
                  <option value="Class 9" className="bg-[#0f0f13]">Class 9</option>
                  <option value="Class 10" className="bg-[#0f0f13]">Class 10</option>
                  <option value="Class 11" className="bg-[#0f0f13]">Class 11</option>
                  <option value="Class 12" className="bg-[#0f0f13]">Class 12</option>
                </select>
              </div>
            </div>

            {/* Board & Total Marks */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Board</label>
                <select
                  value={board}
                  onChange={(e) => setBoard(e.target.value)}
                  className="w-full h-9 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 text-xs text-white outline-none focus:border-orbitus-gold/50 cursor-pointer"
                >
                  <option value="CBSE" className="bg-[#0f0f13]">CBSE</option>
                  <option value="ICSE" className="bg-[#0f0f13]">ICSE</option>
                  <option value="Cambridge IGCSE" className="bg-[#0f0f13]">Cambridge</option>
                  <option value="State Board" className="bg-[#0f0f13]">State Board</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Marks Total</label>
                <select
                  value={totalMarks}
                  onChange={(e) => setTotalMarks(Number(e.target.value))}
                  className="w-full h-9 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 text-xs text-white outline-none focus:border-orbitus-gold/50 cursor-pointer"
                >
                  <option value={20} className="bg-[#0f0f13]">20 Marks (Unit Test)</option>
                  <option value={40} className="bg-[#0f0f13]">40 Marks (Periodic)</option>
                  <option value={80} className="bg-[#0f0f13]">80 Marks (Term Exam)</option>
                </select>
              </div>
            </div>

            {/* Topic Input */}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
                Chapter / Focus Topic
              </label>
              <textarea
                rows={2}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-xs text-white outline-none focus:border-orbitus-gold/50 resize-none"
                placeholder="e.g. Electric circuits, Ohm's law, heating effect..."
              />
            </div>

            {/* Difficulty Pills */}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1.5">
                Target Difficulty Balance
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["foundational", "standard", "rigorous"] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setDifficulty(lvl)}
                    className={`py-2 rounded-xl text-[11px] font-semibold capitalize border transition-all ${
                      difficulty === lvl
                        ? "border-orbitus-gold bg-orbitus-gold/20 text-orbitus-gold font-bold"
                        : "border-white/10 bg-white/5 text-zinc-400 hover:text-white"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* Generate Action */}
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-orbitus-gold text-black py-3.5 text-xs font-bold uppercase tracking-wider shadow-lg shadow-amber-500/10 hover:opacity-95 active:scale-98 transition-all disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Drafting with Gemini...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Generate Test Paper</span>
                </>
              )}
            </button>
          </div>

          {/* Quick Tips */}
          <div className="rounded-3xl border border-white/[0.06] bg-white/[0.02] p-5 text-xs text-zinc-400 space-y-2">
            <span className="font-bold text-white flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-orbitus-gold" />
              CBSE Blueprint Verified
            </span>
            <p className="text-[11px] leading-relaxed text-zinc-400">
              Questions adhere to National Curriculum Framework guidelines with section weights, Bloom&apos;s taxonomy distribution, and stepwise marking points.
            </p>
          </div>
        </div>

        {/* Right Column: Live Printable Paper Sheet */}
        <div className="lg:col-span-8">
          <div className="rounded-3xl border border-white/[0.1] bg-[#0c0c10] p-8 sm:p-10 shadow-2xl relative">
            
            {/* School Header Banner */}
            <div className="text-center border-b-2 border-white/10 pb-6 mb-8">
              <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-orbitus-gold block mb-1">
                ACADEMIC YEAR 2026-2027 • PERIODIC ASSESSMENT
              </span>
              <h2 className="text-xl sm:text-2xl font-serif tracking-tight text-white font-normal">
                DELHI PUBLIC ACADEMY &amp; SENIOR SECONDARY SCHOOL
              </h2>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-xs font-mono text-zinc-400">
                <span>Subject: <strong className="text-white">{subject}</strong></span>
                <span>•</span>
                <span>Grade: <strong className="text-white">{grade}</strong></span>
                <span>•</span>
                <span>Max Marks: <strong className="text-orbitus-gold">{totalMarks}</strong></span>
                <span>•</span>
                <span>Time Allowed: <strong className="text-white">1.5 Hours</strong></span>
              </div>
            </div>

            {/* General Instructions */}
            <div className="rounded-2xl bg-white/[0.03] border border-white/5 p-4 text-[11px] text-zinc-400 mb-8 space-y-1">
              <span className="font-bold uppercase tracking-wider text-white block mb-1">General Instructions:</span>
              <p>1. This question paper contains 6 questions divided across Sections A, B, and C.</p>
              <p>2. Section A contains 3 Multiple Choice &amp; Assertion questions of 1 mark each.</p>
              <p>3. Section B contains 2 Short Answer questions of 3 marks each.</p>
              <p>4. Section C contains 1 Long Answer question of 5 marks with internal derivation.</p>
            </div>

            {/* Questions List */}
            <div className="space-y-8">
              
              {/* Section A */}
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-4">
                  <h3 className="text-xs font-bold tracking-widest uppercase text-orbitus-gold font-mono">
                    SECTION A — Objective &amp; Reason (1 Mark Each)
                  </h3>
                </div>
                <div className="space-y-5">
                  {examQuestions
                    .filter((q) => q.section === "A")
                    .map((q) => (
                      <div key={q.id} className="text-xs space-y-2">
                        <div className="flex items-start justify-between gap-4">
                          <p className="text-zinc-200 leading-relaxed font-sans">
                            <strong className="text-white mr-1.5">{q.number}.</strong>
                            {q.text}
                          </p>
                          <span className="shrink-0 font-mono text-[10px] text-zinc-500 font-bold">[{q.marks}]</span>
                        </div>

                        {q.options && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-4 pt-1">
                            {q.options.map((opt, i) => (
                              <div key={i} className="text-zinc-400 font-sans">
                                <span className="font-mono text-zinc-500 mr-1.5">({String.fromCharCode(97 + i)})</span>
                                {opt}
                              </div>
                            ))}
                          </div>
                        )}

                        {showAnswerKey && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            className="mt-2 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-300 font-mono"
                          >
                            <strong>Marking Key:</strong> {q.answerKey}
                          </motion.div>
                        )}
                      </div>
                    ))}
                </div>
              </div>

              {/* Section B */}
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-4">
                  <h3 className="text-xs font-bold tracking-widest uppercase text-orbitus-gold font-mono">
                    SECTION B — Short Answer Questions (3 Marks Each)
                  </h3>
                </div>
                <div className="space-y-5">
                  {examQuestions
                    .filter((q) => q.section === "B")
                    .map((q) => (
                      <div key={q.id} className="text-xs space-y-2">
                        <div className="flex items-start justify-between gap-4">
                          <p className="text-zinc-200 leading-relaxed font-sans">
                            <strong className="text-white mr-1.5">{q.number}.</strong>
                            {q.text}
                          </p>
                          <span className="shrink-0 font-mono text-[10px] text-zinc-500 font-bold">[{q.marks}]</span>
                        </div>

                        {showAnswerKey && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            className="mt-2 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-300 font-mono"
                          >
                            <strong>Marking Key:</strong> {q.answerKey}
                          </motion.div>
                        )}
                      </div>
                    ))}
                </div>
              </div>

              {/* Section C */}
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-4">
                  <h3 className="text-xs font-bold tracking-widest uppercase text-orbitus-gold font-mono">
                    SECTION C — Long Answer &amp; Derivations (5 Marks Each)
                  </h3>
                </div>
                <div className="space-y-5">
                  {examQuestions
                    .filter((q) => q.section === "C")
                    .map((q) => (
                      <div key={q.id} className="text-xs space-y-2">
                        <div className="flex items-start justify-between gap-4">
                          <p className="text-zinc-200 leading-relaxed font-sans">
                            <strong className="text-white mr-1.5">{q.number}.</strong>
                            {q.text}
                          </p>
                          <span className="shrink-0 font-mono text-[10px] text-zinc-500 font-bold">[{q.marks}]</span>
                        </div>

                        {showAnswerKey && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            className="mt-2 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-300 font-mono"
                          >
                            <strong>Marking Key:</strong> {q.answerKey}
                          </motion.div>
                        )}
                      </div>
                    ))}
                </div>
              </div>

            </div>

            {/* Bottom Paper Signature Footer */}
            <div className="mt-12 pt-6 border-t border-white/10 flex items-center justify-between text-[11px] text-zinc-500 font-mono">
              <span>Prepared via Orbitus AI Exam Studio</span>
              <span>Checked by: HOD Science Department</span>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
