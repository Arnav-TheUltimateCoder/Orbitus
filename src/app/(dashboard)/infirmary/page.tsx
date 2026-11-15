"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Heart, Thermometer, ShieldAlert, Plus, CheckCircle2, Clock, 
  Search, AlertTriangle, PhoneCall, UserCheck, Stethoscope, 
  FileText, Activity, Bed, ChevronRight, X, Send
} from "lucide-react";

interface InfirmaryVisit {
  id: string;
  studentName: string;
  grade: string;
  timeIn: string;
  temperature: string;
  symptoms: string;
  treatment: string;
  status: "Resting" | "Discharged to Class" | "Picked Up";
  parentNotified: boolean;
  notes: string;
}

const INITIAL_VISITS: InfirmaryVisit[] = [
  {
    id: "inf-101",
    studentName: "Aarav Sharma",
    grade: "Class 9-B",
    timeIn: "10:15 AM",
    temperature: "99.8 °F",
    symptoms: "Mild fever & headache post morning assembly",
    treatment: "Cold compress & oral rehydration fluids. Resting in Bay 1.",
    status: "Resting",
    parentNotified: true,
    notes: "Mother Mrs. Priya Sharma contacted via app alert. Agreed to monitor till 12:30 PM.",
  },
  {
    id: "inf-102",
    studentName: "Ananya Iyer",
    grade: "Class 7-A",
    timeIn: "09:40 AM",
    temperature: "98.4 °F",
    symptoms: "Minor knee scrape during basketball warm-up",
    treatment: "Antiseptic wash, sterile gauze dressing, tetanus record verified.",
    status: "Discharged to Class",
    parentNotified: true,
    notes: "Returned to classroom with stairs exemption pass for today.",
  },
  {
    id: "inf-103",
    studentName: "Rohan Varma",
    grade: "Class 11-C",
    timeIn: "11:05 AM",
    temperature: "98.6 °F",
    symptoms: "Exercise-induced asthma wheezing during 400m sprint",
    treatment: "Personal Salbutamol inhaler (2 puffs) administered from medical locker.",
    status: "Resting",
    parentNotified: true,
    notes: "Peak flow recovered to 380 L/min. Breathing normal. Resting in Bay 2.",
  },
];

export default function InfirmaryPage() {
  const [visits, setVisits] = useState<InfirmaryVisit[]>(INITIAL_VISITS);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);

  // Form State
  const [newStudent, setNewStudent] = useState("");
  const [newGrade, setNewGrade] = useState("Class 9-A");
  const [newTemp, setNewTemp] = useState("98.6 °F");
  const [newSymptoms, setNewSymptoms] = useState("");
  const [newTreatment, setNewTreatment] = useState("");
  const [notifyParent, setNotifyParent] = useState(true);

  const filteredVisits = visits.filter((v) => {
    const matchesSearch = v.studentName.toLowerCase().includes(searchQuery.toLowerCase()) || v.symptoms.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "All" || v.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleAddVisit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudent || !newSymptoms) return;

    const newRecord: InfirmaryVisit = {
      id: `inf-${Math.floor(100 + Math.random() * 900)}`,
      studentName: newStudent,
      grade: newGrade,
      timeIn: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      temperature: newTemp,
      symptoms: newSymptoms,
      treatment: newTreatment || "Rest and observation under medical staff supervision.",
      status: "Resting",
      parentNotified: notifyParent,
      notes: notifyParent ? "Instant parent mobile notification dispatched via Orbitus." : "Logged in internal register.",
    };

    setVisits([newRecord, ...visits]);
    setIsLogModalOpen(false);
    setNewStudent("");
    setNewSymptoms("");
    setNewTreatment("");
  };

  const handleStatusChange = (id: string, newStatus: InfirmaryVisit["status"]) => {
    setVisits((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: newStatus } : v))
    );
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
              Student Health &amp; Sick Bay
            </span>
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl font-light tracking-tight text-white">
            School Health &amp; <span className="font-serif italic font-light text-orbitus-gold">Clinic Log</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400 font-light">
            Real-time medical visits, temperature logs, parent notifications, and allergy protocols.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsLogModalOpen(true)}
            className="flex items-center gap-2 rounded-2xl bg-orbitus-gold text-black px-5 py-3 text-xs font-bold uppercase tracking-wider shadow-lg shadow-amber-500/10 hover:opacity-90 active:scale-98 transition-all"
          >
            <Plus className="h-4 w-4" />
            <span>Log Clinic Visit</span>
          </button>
        </div>
      </motion.div>

      {/* Metrics Row: Sick Bay Beds + On-Duty Nurse */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="rounded-3xl border border-white/[0.08] bg-[#0A0A0E] p-6 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">Bed Occupancy</span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-3xl font-mono font-bold text-white">2 <span className="text-sm font-normal text-zinc-500">/ 5 Beds</span></span>
            </div>
            <span className="text-[11px] text-emerald-400 mt-1 block">3 Beds Empty &amp; Sanitized</span>
          </div>
          <div className="h-12 w-12 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-orbitus-gold">
            <Bed className="h-6 w-6" strokeWidth={1.5} />
          </div>
        </div>

        <div className="rounded-3xl border border-white/[0.08] bg-[#0A0A0E] p-6 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">On-Duty Health Officer</span>
            <div className="mt-1 text-base font-bold text-white">Sister Mary Verghese</div>
            <span className="text-[11px] text-zinc-400 mt-0.5 block">Staff Reg #MH-8812 • On Duty till 4:30 PM</span>
          </div>
          <div className="h-12 w-12 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-emerald-400">
            <Stethoscope className="h-6 w-6" strokeWidth={1.5} />
          </div>
        </div>

        <div className="rounded-3xl border border-white/[0.08] bg-[#0A0A0E] p-6 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">Parent Alerts Sent</span>
            <div className="mt-1 text-3xl font-mono font-bold text-white">3 / 3</div>
            <span className="text-[11px] text-emerald-400 mt-1 block">100% Verified Delivery</span>
          </div>
          <div className="h-12 w-12 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-blue-400">
            <PhoneCall className="h-6 w-6" strokeWidth={1.5} />
          </div>
        </div>
      </div>

      {/* Visits List Section */}
      <div className="rounded-3xl border border-white/[0.08] bg-[#0A0A0E] p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
        
        {/* Filter bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 border-b border-white/[0.06] mb-6">
          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
            {["All", "Resting", "Discharged to Class", "Picked Up"].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  statusFilter === status
                    ? "bg-orbitus-gold text-black font-bold shadow-sm"
                    : "bg-white/[0.04] text-zinc-400 border border-white/10 hover:text-white"
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
            <input
              type="text"
              placeholder="Search student or symptom..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 rounded-full border border-white/10 bg-white/[0.03] pl-9 pr-3 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-orbitus-gold/50"
            />
          </div>
        </div>

        {/* Table / List */}
        <div className="space-y-4">
          {filteredVisits.map((visit) => (
            <div
              key={visit.id}
              className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 hover:border-orbitus-gold/30 transition-all space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center font-bold text-xs text-orbitus-gold">
                    {visit.studentName.split(" ").map(n => n[0]).join("")}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-white">{visit.studentName}</h4>
                      <span className="text-[11px] font-mono text-zinc-400">({visit.grade})</span>
                    </div>
                    <span className="text-[11px] text-zinc-500 font-mono">Admitted at: {visit.timeIn}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 font-mono text-xs text-zinc-300">
                    <Thermometer className="h-3.5 w-3.5 text-rose-400" />
                    <span>{visit.temperature}</span>
                  </div>

                  <select
                    value={visit.status}
                    onChange={(e) => handleStatusChange(visit.id, e.target.value as InfirmaryVisit["status"])}
                    className="h-8 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 text-xs font-semibold text-white outline-none focus:border-orbitus-gold/50 cursor-pointer"
                  >
                    <option value="Resting" className="bg-[#0f0f13]">Resting in Bay</option>
                    <option value="Discharged to Class" className="bg-[#0f0f13]">Discharged to Class</option>
                    <option value="Picked Up" className="bg-[#0f0f13]">Picked Up by Guardian</option>
                  </select>
                </div>
              </div>

              {/* Symptoms & Action Taken */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-white/5 text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block mb-0.5">Reported Symptoms</span>
                  <p className="text-zinc-300 leading-relaxed">{visit.symptoms}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block mb-0.5">Clinical Care &amp; Treatment</span>
                  <p className="text-zinc-300 leading-relaxed">{visit.treatment}</p>
                </div>
              </div>

              {/* Parent Alert Status Ribbon */}
              <div className="pt-2 flex items-center justify-between text-[11px] text-zinc-400 border-t border-white/5">
                <div className="flex items-center gap-1.5 text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{visit.notes}</span>
                </div>
                <span className="font-mono text-zinc-500">Case ID: {visit.id}</span>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Log Visit Modal */}
      <AnimatePresence>
        {isLogModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#0c0c10] p-6 shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center justify-center">
                    <Heart className="h-4 w-4" />
                  </div>
                  <h3 className="text-base font-bold text-white">Log Student Clinic Visit</h3>
                </div>
                <button onClick={() => setIsLogModalOpen(false)} className="text-zinc-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleAddVisit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Student Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Diya Patel"
                      value={newStudent}
                      onChange={(e) => setNewStudent(e.target.value)}
                      className="w-full h-9 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs text-white outline-none focus:border-orbitus-gold/50"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Class / Section</label>
                    <select
                      value={newGrade}
                      onChange={(e) => setNewGrade(e.target.value)}
                      className="w-full h-9 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 text-xs text-white outline-none focus:border-orbitus-gold/50 cursor-pointer"
                    >
                      <option value="Class 7-A" className="bg-[#0f0f13]">Class 7-A</option>
                      <option value="Class 8-B" className="bg-[#0f0f13]">Class 8-B</option>
                      <option value="Class 9-A" className="bg-[#0f0f13]">Class 9-A</option>
                      <option value="Class 9-B" className="bg-[#0f0f13]">Class 9-B</option>
                      <option value="Class 10-A" className="bg-[#0f0f13]">Class 10-A</option>
                      <option value="Class 11-Science" className="bg-[#0f0f13]">Class 11-Science</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Temperature Reading</label>
                  <input
                    type="text"
                    value={newTemp}
                    onChange={(e) => setNewTemp(e.target.value)}
                    className="w-full h-9 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs text-white outline-none focus:border-orbitus-gold/50"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Chief Symptoms / Complaint</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dizziness, nausea, mild stomach pain"
                    value={newSymptoms}
                    onChange={(e) => setNewSymptoms(e.target.value)}
                    className="w-full h-9 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs text-white outline-none focus:border-orbitus-gold/50"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Clinical Treatment / Action Taken</label>
                  <input
                    type="text"
                    placeholder="e.g. Glucose water given, 30 min bed rest advised"
                    value={newTreatment}
                    onChange={(e) => setNewTreatment(e.target.value)}
                    className="w-full h-9 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs text-white outline-none focus:border-orbitus-gold/50"
                  />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="notifyParentCheck"
                    checked={notifyParent}
                    onChange={(e) => setNotifyParent(e.target.checked)}
                    className="accent-[#D4AF37] h-4 w-4 rounded cursor-pointer"
                  />
                  <label htmlFor="notifyParentCheck" className="text-xs text-zinc-300 cursor-pointer">
                    Dispatch immediate notification to parent&apos;s mobile app
                  </label>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setIsLogModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-orbitus-gold text-black text-xs font-bold uppercase tracking-wider hover:opacity-90"
                  >
                    Log &amp; Notify
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
