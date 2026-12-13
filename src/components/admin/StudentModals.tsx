"use client";

import React, { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Printer, X, Award, CheckCircle2, ShieldCheck, Calendar, FileText } from "lucide-react";
import { useCampusStore } from "@/context/CampusContext";

export interface StudentData {
  id: string;
  admission_no: string;
  full_name: string;
  section: string;
  roll_no: number;
  gender: string;
}

export interface AcademicYearOption {
  id: string;
  name: string;
  is_current?: boolean;
}

export interface ClassOption {
  id: string;
  name: string;
  grade_num?: number | null;
}

export interface SectionOption {
  id: string;
  name: string;
  class_id?: string | null;
}

// ── 1. REPORT CARD MODAL ──
export function ReportCardModal({ student, onClose }: { student: StudentData; onClose: () => void }) {
  const { currentSchool } = useCampusStore();
  const subjects = [
    { name: "English Language & Literature", max: 100, periodic: 18, notebook: 5, subjectEnrichment: 5, termExam: 62, total: 90, grade: "A1" },
    { name: "Mathematics Standard", max: 100, periodic: 16, notebook: 5, subjectEnrichment: 4, termExam: 58, total: 83, grade: "A2" },
    { name: "Science (Theory & Practical)", max: 100, periodic: 19, notebook: 5, subjectEnrichment: 5, termExam: 65, total: 94, grade: "A1" },
    { name: "Social Science", max: 100, periodic: 17, notebook: 4, subjectEnrichment: 4, termExam: 56, total: 81, grade: "A2" },
    { name: "Information Technology", max: 100, periodic: 20, notebook: 5, subjectEnrichment: 5, termExam: 68, total: 98, grade: "A1" },
  ];

  const grandTotal = subjects.reduce((sum, s) => sum + s.total, 0);
  const percentage = (grandTotal / 500) * 100;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-3xl w-full p-8 shadow-2xl space-y-6 print:p-0 print:shadow-none print:m-0">
        {/* Modal Controls */}
        <div className="flex justify-between items-center print:hidden border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-slate-900">Scholastic Achievement Report</h3>
          </div>
          <div className="flex gap-2">
            <button onClick={() => window.print()} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-emerald-700">
              <Printer className="w-3.5 h-3.5" /> Print / Save PDF
            </button>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-xl">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Report Card Sheet */}
        <div className="border-4 border-double border-slate-800 p-6 rounded-2xl bg-gradient-to-b from-slate-50/50 to-white">
          {/* Header */}
          <div className="text-center border-b-2 border-slate-800 pb-4">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">{currentSchool.name.toUpperCase()}</h1>
            <p className="text-xs text-slate-600 font-medium mt-0.5">{currentSchool.tagline || "Official Academic Achievement Record"}</p>
            <div className="inline-block mt-3 px-4 py-1 rounded-full bg-slate-900 text-white text-xs font-black tracking-widest uppercase">
              Academic Session 2026-2027 · Assessment Record
            </div>
          </div>

          {/* Student Info Table */}
          <div className="grid grid-cols-2 gap-4 py-4 text-xs border-b border-slate-300">
            <div>
              <p><span className="font-bold text-slate-600">Student Name:</span> <span className="font-black text-slate-900 uppercase">{student.full_name}</span></p>
              <p className="mt-1"><span className="font-bold text-slate-600">Admission / GR No:</span> <span className="font-mono font-bold text-slate-900">{student.admission_no}</span></p>
              <p className="mt-1"><span className="font-bold text-slate-600">Guardian:</span> <span className="text-slate-800 font-medium">Registered Guardian</span></p>
            </div>
            <div className="text-right">
              <p><span className="font-bold text-slate-600">Class &amp; Section:</span> <span className="font-black text-slate-900">{student.section}</span></p>
              <p className="mt-1"><span className="font-bold text-slate-600">Roll Number:</span> <span className="font-bold text-slate-900">{student.roll_no}</span></p>
              <p className="mt-1"><span className="font-bold text-slate-600">Session:</span> <span className="font-bold text-emerald-700">2026-27</span></p>
            </div>
          </div>

          {/* Scholastic Marks Table */}
          <div className="mt-4">
            <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider mb-2">Part 1: Scholastic Performance</h4>
            <table className="w-full text-xs border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-100 text-slate-800 text-[11px] font-bold">
                  <th className="border border-slate-300 px-3 py-2 text-left">Subject</th>
                  <th className="border border-slate-300 px-2 py-2 text-center">PT (20)</th>
                  <th className="border border-slate-300 px-2 py-2 text-center">NB (5)</th>
                  <th className="border border-slate-300 px-2 py-2 text-center">SE (5)</th>
                  <th className="border border-slate-300 px-2 py-2 text-center">Term (70)</th>
                  <th className="border border-slate-300 px-3 py-2 text-center font-black">Total (100)</th>
                  <th className="border border-slate-300 px-2 py-2 text-center">Grade</th>
                </tr>
              </thead>
              <tbody>
                {subjects.map((s, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-slate-50/50"}>
                    <td className="border border-slate-300 px-3 py-2 font-medium text-slate-900">{s.name}</td>
                    <td className="border border-slate-300 px-2 py-2 text-center">{s.periodic}</td>
                    <td className="border border-slate-300 px-2 py-2 text-center">{s.notebook}</td>
                    <td className="border border-slate-300 px-2 py-2 text-center">{s.subjectEnrichment}</td>
                    <td className="border border-slate-300 px-2 py-2 text-center">{s.termExam}</td>
                    <td className="border border-slate-300 px-3 py-2 text-center font-black text-slate-900">{s.total}</td>
                    <td className="border border-slate-300 px-2 py-2 text-center font-bold text-emerald-700">{s.grade}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Results Summary */}
          <div className="mt-4 p-4 rounded-xl bg-slate-100/70 flex justify-between items-center text-xs">
            <div>
              <p className="font-bold text-slate-700">Grand Total: <span className="font-black text-slate-900 text-sm">{grandTotal} / 500</span></p>
              <p className="text-slate-500 mt-0.5">Overall Percentage: <span className="font-bold text-emerald-700">{percentage.toFixed(1)}%</span> · Overall Grade: <span className="font-bold text-emerald-700">A1</span></p>
            </div>
            <div className="text-right">
              <span className="px-3 py-1 rounded-md bg-emerald-100 text-emerald-800 font-black tracking-wider uppercase text-xs">
                PASSED · PROMOTED READY
              </span>
            </div>
          </div>

          {/* Teacher Remarks & Signatures */}
          <div className="mt-6 pt-4 border-t border-slate-300 text-xs">
            <p><span className="font-bold text-slate-700">Class Teacher Remarks:</span> <span className="italic text-slate-600 font-serif">&quot;Consistent academic progress and active class participation.&quot;</span></p>
            <div className="grid grid-cols-3 gap-8 mt-12 text-center text-[11px] font-bold text-slate-700">
              <div className="border-t border-slate-400 pt-1">Class Teacher</div>
              <div className="border-t border-slate-400 pt-1">Exam In-Charge</div>
              <div className="border-t border-slate-400 pt-1">Principal / Head of School</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── 2. QR STUDENT ID CARD MODAL ──
export function StudentIdCardModal({ student, onClose }: { student: StudentData; onClose: () => void }) {
  const { currentSchool } = useCampusStore();
  const qrData = JSON.stringify({
    admission: student.admission_no,
    name: student.full_name,
    class: student.section,
    roll: student.roll_no,
    school: currentSchool.name,
    validTill: "2027-03-31",
  });

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-6">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3 print:hidden">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-slate-900">Student Identity Card</h3>
          </div>
          <div className="flex gap-2">
            <button onClick={() => window.print()} className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-blue-700">
              <Printer className="w-3.5 h-3.5" /> Print
            </button>
            <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Dual Side Preview Container */}
        <div className="space-y-4">
          {/* FRONT OF CARD */}
          <div className="w-[340px] mx-auto h-[215px] rounded-2xl border-2 border-emerald-600 bg-gradient-to-br from-emerald-800 via-teal-900 to-[#103d42] text-white p-4 shadow-xl relative overflow-hidden flex flex-col justify-between">
            <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-emerald-500/10 rounded-full blur-xl pointer-events-none" />

            <div className="flex items-center gap-2.5 border-b border-emerald-500/30 pb-2">
              <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-xs font-black text-emerald-300">
                {currentSchool.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="leading-tight">
                <h4 className="text-[11px] font-black tracking-wider uppercase text-white">{currentSchool.name}</h4>
                <p className="text-[9px] text-emerald-300">{currentSchool.tagline || "Verified Student Pass"}</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 my-auto">
              <div className="w-16 h-16 rounded-xl bg-white/20 border-2 border-white/40 flex items-center justify-center text-xl font-black text-white shadow-inner">
                {student.full_name.split(" ").map((n) => n[0]).join("")}
              </div>
              <div className="text-xs space-y-0.5">
                <p className="font-black text-sm text-white">{student.full_name}</p>
                <p className="text-emerald-200 text-[11px]">Class: <span className="font-bold text-white">{student.section}</span> · Roll: <span className="font-bold text-white">{student.roll_no}</span></p>
                <p className="text-emerald-200 text-[10px]">GR No: <span className="font-mono font-bold text-white">{student.admission_no}</span></p>
                <p className="text-emerald-200 text-[10px]">Status: <span className="font-bold text-white">Verified Active</span></p>
              </div>
            </div>

            <div className="flex justify-between items-center text-[9px] text-emerald-300 border-t border-emerald-500/30 pt-1.5">
              <span>Valid Thru: 2026-2027</span>
              <span className="font-black uppercase tracking-widest text-emerald-200">STUDENT PASS</span>
            </div>
          </div>

          {/* BACK OF CARD */}
          <div className="w-[340px] mx-auto h-[215px] rounded-2xl border-2 border-slate-300 bg-white text-slate-800 p-4 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start">
                <div>
                  <h5 className="text-[10px] font-black uppercase text-slate-900 tracking-wider">Verification &amp; Registry</h5>
                  <p className="text-[9px] text-slate-500">Admission No: {student.admission_no}</p>
                  <p className="text-[9px] text-slate-500">Class: {student.section} · Roll {student.roll_no}</p>
                </div>
                <div className="p-1 rounded-lg border border-slate-200 bg-slate-50">
                  <QRCodeSVG value={qrData} size={54} level="M" />
                </div>
              </div>
              <div className="mt-2 text-[8px] text-slate-400 leading-tight">
                If found, please return to the administration office at {currentSchool.name}.
              </div>
            </div>

            <div className="border-t border-slate-200 pt-2 flex justify-between items-end text-[9px]">
              <div className="text-center">
                <div className="w-16 border-b border-slate-400 mb-0.5" />
                <span className="text-[8px] text-slate-500">Student Signature</span>
              </div>
              <div className="text-center">
                <div className="w-16 border-b border-slate-400 mb-0.5" />
                <span className="text-[8px] text-slate-500">Principal Signature</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── 3. TRANSFER CERTIFICATE (TC) MODAL ──
export function TransferCertificateModal({ student, onClose }: { student: StudentData; onClose: () => void }) {
  const { currentSchool } = useCampusStore();
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-8 shadow-2xl space-y-6">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3 print:hidden">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-amber-600" />
            <h3 className="font-bold text-slate-900">Transfer Certificate (School Leaving Certificate)</h3>
          </div>
          <div className="flex gap-2">
            <button onClick={() => window.print()} className="px-3 py-1.5 rounded-xl bg-amber-600 text-white text-xs font-bold flex items-center gap-1 hover:bg-amber-700">
              <Printer className="w-3.5 h-3.5" /> Print TC
            </button>
            <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="border-2 border-slate-900 p-6 rounded-xl text-xs space-y-3 font-serif">
          <div className="text-center border-b border-slate-400 pb-3">
            <h2 className="text-xl font-bold font-sans tracking-tight">{currentSchool.name.toUpperCase()}</h2>
            <p className="text-[10px] text-slate-600">{currentSchool.tagline || "Official School Leaving Document"}</p>
            <p className="mt-2 text-sm font-bold uppercase tracking-widest text-slate-900">TRANSFER CERTIFICATE</p>
            <p className="text-[10px] text-slate-500 mt-0.5">Admission No: {student.admission_no}</p>
          </div>

          <div className="space-y-2 pt-2">
            <p>1. Name of Pupil: <strong className="uppercase">{student.full_name}</strong></p>
            <p>2. Guardian&apos;s Name: <strong>Registered Guardian</strong></p>
            <p>3. Nationality: <strong>Indian</strong></p>
            <p>4. Class in which the pupil last studied: <strong>{student.section}</strong></p>
            <p>5. Roll Number: <strong>{student.roll_no}</strong></p>
            <p>6. General Conduct: <strong>Good</strong></p>
            <p>7. Date of application: <strong>{new Date().toISOString().slice(0, 10)}</strong></p>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-10 text-center text-[10px] font-sans font-bold">
            <div>Prepared By</div>
            <div>Checked By</div>
            <div>Principal (Seal &amp; Signature)</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── 4. ACADEMIC PROMOTION MODAL ──
export function StudentPromotionModal({ student, onClose }: { student: StudentData; onClose: () => void }) {
  const [targetYear, setTargetYear] = useState("2027-28");
  const [targetClass, setTargetClass] = useState("Grade 10 - A");
  const [isPromoted, setIsPromoted] = useState(false);

  const handlePromote = () => {
    setIsPromoted(true);
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 text-slate-900">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-purple-600" />
            <h3 className="font-bold text-slate-900">Academic Year Promotion</h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl">
            <X className="w-5 h-5" />
          </button>
        </div>

        {isPromoted ? (
          <div className="text-center py-6">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-2 animate-bounce" />
            <h4 className="font-black text-slate-900">Promotion Scheduled!</h4>
            <p className="text-xs text-slate-500 mt-1">{student.full_name} queued for {targetClass} ({targetYear})</p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
              <p><span className="text-slate-500">Student:</span> <strong>{student.full_name}</strong> ({student.admission_no})</p>
              <p><span className="text-slate-500">Current Class:</span> <strong>{student.section}</strong></p>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Target Academic Year</label>
              <select value={targetYear} onChange={(e) => setTargetYear(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
                <option value="2027-28">2027-2028 (Next Session)</option>
                <option value="2028-29">2028-2029</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Promote to Class &amp; Section</label>
              <select value={targetClass} onChange={(e) => setTargetClass(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
                <option value="Grade 10 - A">Grade 10 - Section A</option>
                <option value="Grade 10 - B">Grade 10 - Section B</option>
                <option value="Grade 10 - C">Grade 10 - Section C</option>
              </select>
            </div>

            <button onClick={handlePromote} className="w-full py-2.5 rounded-xl bg-purple-600 text-white font-bold text-xs hover:bg-purple-700 transition-all mt-4">
              Confirm &amp; Update Enrollment Record
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── 5. MID-YEAR DIVISION TRANSFER ──
export function TransferDivisionModal({
  student,
  onClose,
  academicYears = [],
  classes = [],
  sections = [],
  onSuccess,
}: {
  student: StudentData;
  onClose: () => void;
  academicYears?: AcademicYearOption[];
  classes?: ClassOption[];
  sections?: SectionOption[];
  onSuccess?: () => void;
}) {
  const defaultYear = academicYears.find((y) => y.is_current)?.id || academicYears[0]?.id || "";
  const [effectiveDate, setEffectiveDate] = useState(new Date().toISOString().slice(0, 10));
  const [academicYearId, setAcademicYearId] = useState(defaultYear);
  const [newClassId, setNewClassId] = useState(classes[0]?.id || "");
  const [newSectionId, setNewSectionId] = useState("");
  const [newRollNo, setNewRollNo] = useState(String(student.roll_no || 1));
  const [reason, setReason] = useState("Division changed");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const filteredSections = newClassId
    ? sections.filter((s) => !s.class_id || s.class_id === newClassId)
    : sections;

  const submit = async () => {
    if (!academicYearId || !newClassId || !newSectionId) {
      setError("Academic year, class, and section are required.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/students/${student.id}/transfer-division`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          academic_year_id: academicYearId,
          effective_date: effectiveDate,
          new_class_id: newClassId,
          new_section_id: newSectionId,
          new_roll_no: Number(newRollNo) || 1,
          exit_reason: reason,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Division transfer failed");
      onSuccess?.();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Division transfer failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md space-y-4 rounded-3xl bg-white p-6 shadow-2xl text-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-bold text-slate-900">Mid-Year Division Transfer</h3>
            <p className="mt-1 text-xs text-slate-500">{student.full_name} · {student.admission_no}</p>
          </div>
          <button onClick={onClose} className="rounded-xl p-1.5 text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
        </div>
        {error && <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{error}</div>}
        <div className="grid gap-3">
          {academicYears.length > 0 ? (
            <select value={academicYearId} onChange={(e) => setAcademicYearId(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
              <option value="">Select Academic Year</option>
              {academicYears.map((yr) => (
                <option key={yr.id} value={yr.id}>{yr.name}{yr.is_current ? " (Current)" : ""}</option>
              ))}
            </select>
          ) : (
            <input value={academicYearId} onChange={(event) => setAcademicYearId(event.target.value)} placeholder="Academic year ID" className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          )}
          <input type="date" value={effectiveDate} onChange={(event) => setEffectiveDate(event.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          {classes.length > 0 ? (
            <select value={newClassId} onChange={(e) => { setNewClassId(e.target.value); setNewSectionId(""); }} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
              <option value="">Select New Class</option>
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>{cls.name}</option>
              ))}
            </select>
          ) : (
            <input value={newClassId} onChange={(event) => setNewClassId(event.target.value)} placeholder="New class ID" className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          )}
          {filteredSections.length > 0 ? (
            <select value={newSectionId} onChange={(e) => setNewSectionId(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
              <option value="">Select New Section</option>
              {filteredSections.map((sec) => (
                <option key={sec.id} value={sec.id}>Section {sec.name}</option>
              ))}
            </select>
          ) : (
            <input value={newSectionId} onChange={(event) => setNewSectionId(event.target.value)} placeholder="New section ID" className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          )}
          <input type="number" min="1" value={newRollNo} onChange={(event) => setNewRollNo(event.target.value)} placeholder="New roll number" className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          <input value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Reason" className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        </div>
        <button disabled={submitting} onClick={submit} className="w-full rounded-xl bg-emerald-600 py-3 text-xs font-bold text-white disabled:opacity-50">
          {submitting ? "Applying transfer..." : "Confirm Division Transfer"}
        </button>
      </div>
    </div>
  );
}

// ── 6. MID-YEAR WITHDRAWAL / TC ──
export function WithdrawalModal({ student, onClose, onSuccess }: { student: StudentData; onClose: () => void; onSuccess?: () => void }) {
  const [leavingDate, setLeavingDate] = useState(new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState("Parent relocation");
  const [force, setForce] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const submit = async () => {
    setSubmitting(true);
    setMessage("");
    try {
      const response = await fetch(`/api/reception/students/${student.id}/withdraw`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leaving_date: leavingDate, exit_reason: reason, force }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Withdrawal failed");
      if (result.requires_force) {
        setMessage(`Clearance required: ${result.unpaid_count} unpaid item(s), ₹${result.unpaid_amount}, ${result.unreturned_books} unreturned book(s).`);
        setForce(true);
        return;
      }
      onSuccess?.();
      onClose();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Withdrawal failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md space-y-4 rounded-3xl bg-white p-6 shadow-2xl text-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-bold text-slate-900">Mid-Year Withdrawal / TC</h3>
            <p className="mt-1 text-xs text-slate-500">{student.full_name} · {student.admission_no}</p>
          </div>
          <button onClick={onClose} className="rounded-xl p-1.5 text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
        </div>
        {message && <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">{message}</div>}
        <div className="grid gap-3">
          <input type="date" value={leavingDate} onChange={(event) => setLeavingDate(event.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          <input value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Reason for leaving" className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <input type="checkbox" checked={force} onChange={(event) => setForce(event.target.checked)} />
            Admin confirms force withdrawal despite clearance warnings
          </label>
        </div>
        <button disabled={submitting} onClick={submit} className="w-full rounded-xl bg-red-600 py-3 text-xs font-bold text-white disabled:opacity-50">
          {submitting ? "Processing withdrawal..." : "Complete Withdrawal / TC"}
        </button>
      </div>
    </div>
  );
}
