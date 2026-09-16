"use client";

import React, { useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useCampusStore } from "@/context/CampusContext";
import {
  UserPlus, Search, Upload, ArrowLeft, X, CheckCircle2,
  Calendar, User, Phone, Mail, GraduationCap, FileText,
  Download, ChevronRight, Filter, AlertCircle
} from "lucide-react";
import { ReportCardModal, StudentIdCardModal, TransferCertificateModal, StudentPromotionModal } from "./StudentModals";

interface AdmissionForm {
  full_name: string; date_of_birth: string; gender: string;
  admission_no: string; section_id: string; roll_no: string;
  blood_group: string; medical_notes: string;
  parent_name: string; parent_phone: string; parent_email: string;
  parent_relation: string; address: string;
}

const EMPTY_FORM: AdmissionForm = {
  full_name: "", date_of_birth: "", gender: "male", admission_no: "",
  section_id: "", roll_no: "", blood_group: "", medical_notes: "",
  parent_name: "", parent_phone: "", parent_email: "", parent_relation: "father",
  address: "",
};

const DEMO_STUDENTS = [
  { id: "1", admission_no: "GR-2024-418", full_name: "Aarav Sharma", section: "9-B", roll_no: 18, gender: "male", status: "active" },
  { id: "2", admission_no: "GR-2024-102", full_name: "Ananya Iyer", section: "9-A", roll_no: 4, gender: "female", status: "active" },
  { id: "3", admission_no: "GR-2023-315", full_name: "Rohan Varma", section: "9-B", roll_no: 24, gender: "male", status: "active" },
  { id: "4", admission_no: "GR-2024-089", full_name: "Meera Patel", section: "9-A", roll_no: 12, gender: "female", status: "active" },
  { id: "5", admission_no: "GR-2024-201", full_name: "Kabir Dewan", section: "9-A", roll_no: 8, gender: "male", status: "active" },
  { id: "6", admission_no: "GR-2024-156", full_name: "Diya Venkatesh", section: "10-A", roll_no: 6, gender: "female", status: "active" },
];

type View = "list" | "add" | "bulk" | "profile";

export default function StudentAdmission() {
  const { setRole } = useCampusStore();
  const [view, setView] = useState<View>("list");
  const [form, setForm] = useState<AdmissionForm>(EMPTY_FORM);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<typeof DEMO_STUDENTS[0] | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [bulkFile, setBulkFile] = useState<File | null>(null);
  const [filterSection, setFilterSection] = useState("all");
  const [activeModal, setActiveModal] = useState<"report_card" | "id_card" | "tc" | "promotion" | null>(null);

  const filtered = DEMO_STUDENTS.filter(s => {
    const matchesSearch = s.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.admission_no.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSection = filterSection === "all" || s.section === filterSection;
    return matchesSearch && matchesSection;
  });

  const handleSubmit = async () => {
    if (!form.full_name || !form.admission_no) return;
    setSubmitting(true);
    try {
      await supabase.from("students").insert({
        full_name: form.full_name, date_of_birth: form.date_of_birth || null,
        gender: form.gender, admission_no: form.admission_no,
        section_id: form.section_id || null, roll_no: parseInt(form.roll_no) || null,
        blood_group: form.blood_group || null, medical_notes: form.medical_notes || null,
      });
    } catch { /* demo fallback */ }
    setSuccess(true);
    setTimeout(() => { setSuccess(false); setForm(EMPTY_FORM); setView("list"); }, 2000);
    setSubmitting(false);
  };

  const updateField = (field: keyof AdmissionForm, value: string) => setForm(p => ({ ...p, [field]: value }));

  const genAdmissionNo = () => {
    const yr = new Date().getFullYear();
    const seq = Math.floor(100 + Math.random() * 900);
    updateField("admission_no", `GR-${yr}-${seq}`);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <button onClick={() => setRole("admin")} className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900 mb-3">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Command Center
          </button>
          <h1 className="text-3xl font-black tracking-tight text-slate-950">Student Management</h1>
          <p className="mt-1 text-sm text-slate-500">Admissions, profiles, and records</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setView("bulk")} className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-bold flex items-center gap-2 hover:bg-slate-50 transition-all">
            <Upload className="w-4 h-4" /> Bulk Import
          </button>
          <button onClick={() => { setForm(EMPTY_FORM); setView("add"); }} className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold flex items-center gap-2 transition-all active:scale-95">
            <UserPlus className="w-4 h-4" /> New Admission
          </button>
        </div>
      </div>

      {/* LIST VIEW */}
      {view === "list" && (
        <div className="space-y-4">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-3 w-4 h-4 text-slate-400" />
              <input type="text" placeholder="Search by name or admission number..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <select value={filterSection} onChange={e => setFilterSection(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium">
              <option value="all">All Sections</option>
              <option value="9-A">9-A</option><option value="9-B">9-B</option><option value="10-A">10-A</option>
            </select>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead><tr className="bg-slate-50 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                <th className="px-5 py-3">Student</th><th className="px-5 py-3">Admission No</th>
                <th className="px-5 py-3">Section</th><th className="px-5 py-3">Roll</th>
                <th className="px-5 py-3">Status</th><th className="px-5 py-3"></th>
              </tr></thead>
              <tbody>
                {filtered.map(s => (
                  <tr key={s.id} className="border-t border-slate-100 hover:bg-slate-50/50 cursor-pointer" onClick={() => { setSelectedStudent(s); setView("profile"); }}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">
                          {s.full_name.split(" ").map(n => n[0]).join("")}
                        </div>
                        <span className="font-medium text-slate-900">{s.full_name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-slate-600 font-mono text-xs">{s.admission_no}</td>
                    <td className="px-5 py-3 text-slate-600">{s.section}</td>
                    <td className="px-5 py-3 text-slate-600">{s.roll_no}</td>
                    <td className="px-5 py-3"><span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">Active</span></td>
                    <td className="px-5 py-3"><ChevronRight className="w-4 h-4 text-slate-300" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADD STUDENT */}
      {view === "add" && (
        <div className="max-w-2xl mx-auto space-y-6">
          {success ? (
            <div className="text-center py-16">
              <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
              <h2 className="text-2xl font-black text-slate-900">Student Registered!</h2>
              <p className="text-sm text-slate-500 mt-2">Admission number: {form.admission_no}</p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-slate-900">New Student Admission</h2>
                <button onClick={() => setView("list")} className="p-2 hover:bg-slate-100 rounded-xl"><X className="w-5 h-5" /></button>
              </div>

              {/* Student Info */}
              <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-4">
                <h3 className="font-bold text-slate-900 flex items-center gap-2"><User className="w-4 h-4 text-emerald-600" /> Student Information</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div><label className="text-xs font-bold text-slate-500 block mb-1">Full Name *</label>
                    <input type="text" value={form.full_name} onChange={e => updateField("full_name", e.target.value)} placeholder="Enter student name"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" /></div>
                  <div><label className="text-xs font-bold text-slate-500 block mb-1">Admission Number *</label>
                    <div className="flex gap-2">
                      <input type="text" value={form.admission_no} onChange={e => updateField("admission_no", e.target.value)} placeholder="GR-2026-XXX"
                        className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                      <button onClick={genAdmissionNo} className="px-3 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-600 hover:bg-slate-200">Auto</button>
                    </div></div>
                  <div><label className="text-xs font-bold text-slate-500 block mb-1">Date of Birth</label>
                    <input type="date" value={form.date_of_birth} onChange={e => updateField("date_of_birth", e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" /></div>
                  <div><label className="text-xs font-bold text-slate-500 block mb-1">Gender</label>
                    <select value={form.gender} onChange={e => updateField("gender", e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm">
                      <option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                    </select></div>
                  <div><label className="text-xs font-bold text-slate-500 block mb-1">Section</label>
                    <select value={form.section_id} onChange={e => updateField("section_id", e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm">
                      <option value="">Select Section</option>
                      <option value="9a">Grade 9 - A</option><option value="9b">Grade 9 - B</option><option value="10a">Grade 10 - A</option>
                    </select></div>
                  <div><label className="text-xs font-bold text-slate-500 block mb-1">Roll Number</label>
                    <input type="number" value={form.roll_no} onChange={e => updateField("roll_no", e.target.value)} placeholder="e.g. 18"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" /></div>
                  <div><label className="text-xs font-bold text-slate-500 block mb-1">Blood Group</label>
                    <select value={form.blood_group} onChange={e => updateField("blood_group", e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm">
                      <option value="">Select</option>
                      {["A+","A-","B+","B-","O+","O-","AB+","AB-"].map(bg => <option key={bg} value={bg}>{bg}</option>)}
                    </select></div>
                  <div><label className="text-xs font-bold text-slate-500 block mb-1">Medical Notes</label>
                    <input type="text" value={form.medical_notes} onChange={e => updateField("medical_notes", e.target.value)} placeholder="Allergies, conditions..."
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" /></div>
                </div>
              </div>

              {/* Parent Info */}
              <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-4">
                <h3 className="font-bold text-slate-900 flex items-center gap-2"><Phone className="w-4 h-4 text-emerald-600" /> Parent / Guardian</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div><label className="text-xs font-bold text-slate-500 block mb-1">Parent Name</label>
                    <input type="text" value={form.parent_name} onChange={e => updateField("parent_name", e.target.value)} placeholder="Parent full name"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" /></div>
                  <div><label className="text-xs font-bold text-slate-500 block mb-1">Relation</label>
                    <select value={form.parent_relation} onChange={e => updateField("parent_relation", e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm">
                      <option value="father">Father</option><option value="mother">Mother</option><option value="guardian">Guardian</option>
                    </select></div>
                  <div><label className="text-xs font-bold text-slate-500 block mb-1">Phone Number</label>
                    <input type="tel" value={form.parent_phone} onChange={e => updateField("parent_phone", e.target.value)} placeholder="+91 98765 43210"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" /></div>
                  <div><label className="text-xs font-bold text-slate-500 block mb-1">Email</label>
                    <input type="email" value={form.parent_email} onChange={e => updateField("parent_email", e.target.value)} placeholder="parent@email.com"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" /></div>
                </div>
              </div>

              <button onClick={handleSubmit} disabled={submitting || !form.full_name || !form.admission_no}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 text-white disabled:text-slate-400 text-sm font-bold transition-all active:scale-[0.98]">
                {submitting ? "Registering..." : "Complete Admission"}
              </button>
            </>
          )}
        </div>
      )}

      {/* BULK IMPORT */}
      {view === "bulk" && (
        <div className="max-w-xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black text-slate-900">Bulk Import Students</h2>
            <button onClick={() => setView("list")} className="p-2 hover:bg-slate-100 rounded-xl"><X className="w-5 h-5" /></button>
          </div>
          <div className="p-8 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 text-center">
            <Upload className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <p className="font-bold text-slate-700">Drop Excel file here or click to browse</p>
            <p className="text-xs text-slate-500 mt-2">Supports .xlsx and .csv files up to 5MB</p>
            <input type="file" accept=".xlsx,.csv" onChange={e => setBulkFile(e.target.files?.[0] || null)} className="hidden" id="bulk-upload" />
            <label htmlFor="bulk-upload" className="mt-4 inline-block px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold cursor-pointer hover:bg-emerald-700 transition-all">
              Select File
            </label>
            {bulkFile && <p className="mt-3 text-sm text-emerald-700 font-medium">Selected: {bulkFile.name}</p>}
          </div>
          <button className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm font-bold flex items-center justify-center gap-2 hover:bg-slate-50">
            <Download className="w-4 h-4" /> Download Template (.xlsx)
          </button>
          {bulkFile && (
            <button className="w-full py-3 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-all">
              Import {bulkFile.name}
            </button>
          )}
        </div>
      )}

      {/* STUDENT PROFILE */}
      {view === "profile" && selectedStudent && (
        <div className="max-w-3xl mx-auto space-y-6">
          <button onClick={() => { setSelectedStudent(null); setView("list"); }} className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Students
          </button>
          <div className="p-6 rounded-2xl bg-white border border-slate-200">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-xl font-black">
                {selectedStudent.full_name.split(" ").map(n => n[0]).join("")}
              </div>
              <div>
                <h2 className="text-2xl font-black text-slate-900">{selectedStudent.full_name}</h2>
                <p className="text-sm text-slate-500">{selectedStudent.admission_no} · Section {selectedStudent.section} · Roll {selectedStudent.roll_no}</p>
              </div>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-emerald-50">
                <p className="text-2xl font-black text-emerald-900">96.4%</p>
                <p className="text-xs text-emerald-700 font-bold">Attendance</p>
              </div>
              <div className="p-4 rounded-xl bg-blue-50">
                <p className="text-2xl font-black text-blue-900">82%</p>
                <p className="text-xs text-blue-700 font-bold">Avg. Score</p>
              </div>
              <div className="p-4 rounded-xl bg-purple-50">
                <p className="text-2xl font-black text-purple-900">₹35,500</p>
                <p className="text-xs text-purple-700 font-bold">Fee Due</p>
              </div>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <button onClick={() => setActiveModal("report_card")} className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-emerald-200 text-left transition-all hover:shadow-sm">
              <FileText className="w-5 h-5 text-emerald-700 mb-2" />
              <p className="font-bold text-sm text-slate-900">Generate Report Card</p>
              <p className="text-xs text-slate-500 mt-1">Auto-generate CBSE scholastic report</p>
            </button>
            <button onClick={() => setActiveModal("id_card")} className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-emerald-200 text-left transition-all hover:shadow-sm">
              <GraduationCap className="w-5 h-5 text-blue-700 mb-2" />
              <p className="font-bold text-sm text-slate-900">QR Student ID Card</p>
              <p className="text-xs text-slate-500 mt-1">Generate digital dual-sided ID card</p>
            </button>
            <button onClick={() => setActiveModal("promotion")} className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-emerald-200 text-left transition-all hover:shadow-sm">
              <Calendar className="w-5 h-5 text-purple-700 mb-2" />
              <p className="font-bold text-sm text-slate-900">Promote to Next Year</p>
              <p className="text-xs text-slate-500 mt-1">Move to next academic session</p>
            </button>
            <button onClick={() => setActiveModal("tc")} className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-emerald-200 text-left transition-all hover:shadow-sm">
              <Download className="w-5 h-5 text-amber-700 mb-2" />
              <p className="font-bold text-sm text-slate-900">Transfer Certificate</p>
              <p className="text-xs text-slate-500 mt-1">Generate official TC document</p>
            </button>
          </div>

          {/* Active Modals */}
          {activeModal === "report_card" && (
            <ReportCardModal student={selectedStudent} onClose={() => setActiveModal(null)} />
          )}
          {activeModal === "id_card" && (
            <StudentIdCardModal student={selectedStudent} onClose={() => setActiveModal(null)} />
          )}
          {activeModal === "tc" && (
            <TransferCertificateModal student={selectedStudent} onClose={() => setActiveModal(null)} />
          )}
          {activeModal === "promotion" && (
            <StudentPromotionModal student={selectedStudent} onClose={() => setActiveModal(null)} />
          )}
        </div>
      )}
    </div>
  );
}
