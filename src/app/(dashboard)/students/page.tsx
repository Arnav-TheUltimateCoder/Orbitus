"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCampusStore } from "@/context/CampusContext";
import { isDevMode } from "@/lib/auth";
import {
  Users, UserPlus, Search, Phone, Bus, Award,
  Trash2, QrCode, X, ClipboardCheck, Printer,
  Upload, Download, ArrowLeftRight
} from "lucide-react";
import Link from "next/link";
import {
  ReportCardModal,
  TransferDivisionModal,
  WithdrawalModal,
  type AcademicYearOption,
  type ClassOption,
  type SectionOption,
  type StudentData,
} from "@/components/admin/StudentModals";
import { QRCodeSVG } from "qrcode.react";

type DirectoryStudent = {
  id: string;
  name: string;
  grade: string;
  section_id?: string | null;
  stopName: string;
  status: "waiting" | "boarded" | "dropped";
  guardianPhone: string;
  admissionNo: string;
  rollNo: string;
  gender: string;
};

export default function StudentsPage() {
  const { students: contextStudents, addStudent, deleteStudent, updateStudentStatus, currentSchool, schoolId } = useCampusStore();

  const [apiStudents, setApiStudents] = useState<DirectoryStudent[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYearOption[]>([]);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [sections, setSections] = useState<SectionOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState("");

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGrade, setSelectedGrade] = useState("all");

  // Modals state
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [bulkFile, setBulkFile] = useState<File | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkReport, setBulkReport] = useState<{
    dryRun: boolean;
    totalRows: number;
    validCount?: number;
    importedCount?: number;
    skippedCount: number;
    errorCount: number;
    errorCsv?: string;
  } | null>(null);
  const [selectedReportStudent, setSelectedReportStudent] = useState<StudentData | null>(null);
  const [selectedIdCardStudent, setSelectedIdCardStudent] = useState<DirectoryStudent | null>(null);
  const [selectedTransferStudent, setSelectedTransferStudent] = useState<StudentData | null>(null);
  const [selectedWithdrawStudent, setSelectedWithdrawStudent] = useState<StudentData | null>(null);

  // New Student Form
  const [newName, setNewName] = useState("");
  const [newSectionId, setNewSectionId] = useState("");
  const [newRollNo, setNewRollNo] = useState("");
  const [newAdmissionNo, setNewAdmissionNo] = useState("");
  const [newStopName, setNewStopName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadDirectory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/students");
      if (res.ok) {
        const json = await res.json();
        const mapped: DirectoryStudent[] = (json.students || []).map((row: any, idx: number) => ({
          id: row.id,
          name: row.full_name || "Student",
          grade: row.grade || "Unassigned",
          section_id: row.section_id || null,
          stopName: row.stop_name || "School Transit",
          status: "waiting",
          guardianPhone: row.guardian_phone || "Registered Guardian",
          admissionNo: row.admission_no || `ADM-${idx + 1}`,
          rollNo: String(row.roll_no || idx + 1),
          gender: row.gender || "other",
        }));
        setApiStudents(mapped);
        setAcademicYears(json.academicYears || []);
        setClasses(json.classes || []);
        setSections(json.sections || []);
      }
    } catch {
      // Fallback handled below when dev mode is active
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDirectory();
  }, [loadDirectory, schoolId]);

  const displayedStudents: DirectoryStudent[] = useMemo(() => {
    if (apiStudents.length > 0) return apiStudents;
    if (isDevMode() && contextStudents.length > 0) {
      return contextStudents.map((s, idx) => ({
        id: s.id,
        name: s.name,
        grade: s.grade,
        stopName: s.stopName,
        status: s.status,
        guardianPhone: s.guardianPhone,
        admissionNo: `ADM-${idx + 100}`,
        rollNo: String(idx + 1),
        gender: "other",
      }));
    }
    return [];
  }, [apiStudents, contextStudents]);

  const gradePills = useMemo(() => {
    const unique = Array.from(new Set(displayedStudents.map((s) => s.grade).filter(Boolean)));
    return ["all", ...unique];
  }, [displayedStudents]);

  const filteredStudents = useMemo(() => {
    return displayedStudents.filter((s) => {
      const matchesSearch =
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.grade.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.admissionNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.guardianPhone.includes(searchQuery);

      const matchesGrade = selectedGrade === "all" || s.grade === selectedGrade;
      return matchesSearch && matchesGrade;
    });
  }, [displayedStudents, searchQuery, selectedGrade]);

  const classById = useMemo(() => new Map(classes.map((c) => [c.id, c.name])), [classes]);

  const handleEnrollSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const admissionNum = newAdmissionNo.trim() || `ADM-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

    setSubmitting(true);
    try {
      const res = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: newName.trim(),
          admission_no: admissionNum,
          section_id: newSectionId || null,
          roll_no: newRollNo ? Number(newRollNo) : null,
        }),
      });
      if (res.ok) {
        setBanner(`Enrolled ${newName.trim()} (${admissionNum}) into the database.`);
        await loadDirectory();
      } else if (isDevMode()) {
        addStudent({
          name: newName.trim(),
          grade: newSectionId || "Grade 9-B",
          stopName: newStopName || "Main Stop",
          status: "waiting",
          guardianPhone: newPhone.trim(),
          admissionNo: admissionNum,
          rollNo: newRollNo || String(displayedStudents.length + 1),
        });
      } else {
        const err = await res.json().catch(() => ({}));
        setBanner(err.error || "Could not enroll student.");
      }
    } finally {
      setSubmitting(false);
      setNewName("");
      setNewAdmissionNo("");
      setNewRollNo("");
      setNewPhone("");
      setIsEnrollModalOpen(false);
    }
  };

  const handleBulkSubmit = async (dryRun = false) => {
    if (!bulkFile) return;
    if (!bulkFile.name.toLowerCase().endsWith(".csv") && !bulkFile.name.toLowerCase().endsWith(".txt")) {
      setBanner("Please upload a CSV (.csv) file.");
      return;
    }
    setBulkBusy(true);
    try {
      const csvText = await bulkFile.text();
      const res = await fetch("/api/students/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csv: csvText, dryRun }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Import failed");
      setBulkReport({
        dryRun: Boolean(json.dryRun),
        totalRows: json.totalRows ?? 0,
        validCount: json.validCount,
        importedCount: json.importedCount,
        skippedCount: json.skippedCount ?? 0,
        errorCount: json.errorCount ?? 0,
        errorCsv: json.errorCsv || "",
      });
      if (!dryRun) {
        const importedTotal = json.importedCount ?? (Array.isArray(json.imported) ? json.imported.length : 0);
        setBanner(`Imported ${importedTotal} students from ${bulkFile.name}.`);
        if ((json.errorCount ?? 0) === 0 && (json.skippedCount ?? 0) === 0) {
          setBulkFile(null);
          setIsBulkModalOpen(false);
          setBulkReport(null);
        }
        await loadDirectory();
      }
    } catch (err) {
      setBanner(err instanceof Error ? err.message : "CSV import failed");
    } finally {
      setBulkBusy(false);
    }
  };

  const downloadBulkErrorCsv = () => {
    if (!bulkReport?.errorCsv) return;
    const blob = new Blob([bulkReport.errorCsv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "orbitus_student_import_errors.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleRemoveStudent = async (student: DirectoryStudent) => {
    if (!confirm(`Remove ${student.name} from directory?`)) return;
    const res = await fetch(`/api/students?id=${encodeURIComponent(student.id)}`, { method: "DELETE" });
    if (res.ok) {
      setBanner(`${student.name} marked inactive.`);
      await loadDirectory();
    } else if (isDevMode()) {
      deleteStudent(student.id);
    }
  };

  const busRidersCount = displayedStudents.filter((s) => s.status === "boarded").length;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 pb-24 pt-4">
      {banner && (
        <div className="flex items-center justify-between rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-3 text-xs font-semibold text-emerald-300">
          <span>{banner}</span>
          <button onClick={() => setBanner("")} className="text-zinc-400 hover:text-white"><X className="h-4 w-4" /></button>
        </div>
      )}

      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] }}
        className="flex flex-col md:flex-row md:items-end md:justify-between border-b border-white/[0.08] pb-8 gap-4"
      >
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-orbitus-gold/30 bg-orbitus-gold/10 px-3.5 py-1 text-[11px] font-semibold tracking-widest uppercase text-orbitus-gold mb-3 shadow-[0_0_20px_rgba(212,175,55,0.15)]">
            <Users className="h-3.5 w-3.5" />
            <span>STUDENT DIRECTORY • {currentSchool.name}</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-medium tracking-tight text-white leading-[0.95]">
            Student <span className="italic font-serif font-light text-orbitus-gold">Directory</span>
          </h1>
          <p className="mt-3 text-sm text-zinc-400 max-w-xl leading-relaxed">
            Manage student admissions, bulk CSV onboarding, mid-year section transfers, and official student records.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/attendance"
            className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-white/10 hover:border-orbitus-gold/40 transition-all shadow-sm"
          >
            <ClipboardCheck className="h-4 w-4 text-emerald-400" />
            <span>Mark Attendance</span>
          </Link>

          <button
            onClick={() => setIsBulkModalOpen(true)}
            className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-white/10 hover:border-orbitus-gold/40 transition-all shadow-sm"
          >
            <Upload className="h-4 w-4 text-orbitus-gold" />
            <span>Import CSV</span>
          </button>

          <button
            onClick={() => setIsEnrollModalOpen(true)}
            className="flex items-center gap-2 rounded-full border border-orbitus-gold/40 bg-orbitus-gold text-black px-6 py-2.5 text-xs font-bold uppercase tracking-wider hover:scale-105 active:scale-95 transition-all shadow-[0_0_25px_rgba(212,175,55,0.25)]"
          >
            <UserPlus className="h-4 w-4 text-black" />
            <span>Enroll Student</span>
          </button>
        </div>
      </motion.div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-white/[0.08] bg-[#0A0A0E] p-5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
          <div className="text-xs font-bold tracking-widest uppercase text-zinc-400">Total Enrolled</div>
          <div className="mt-2 text-3xl font-semibold tracking-tight text-white font-mono">
            {displayedStudents.length}
          </div>
          <div className="mt-1 text-[11px] text-emerald-400 font-medium">Active Profiles</div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#0A0A0E] p-5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
          <div className="text-xs font-bold tracking-widest uppercase text-zinc-400">Transit Riders</div>
          <div className="mt-2 text-3xl font-semibold tracking-tight text-orbitus-gold font-mono">
            {busRidersCount} <span className="text-xs text-zinc-400 font-sans font-normal">boarded</span>
          </div>
          <div className="mt-1 text-[11px] text-zinc-500">Assigned Fleet</div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#0A0A0E] p-5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
          <div className="text-xs font-bold tracking-widest uppercase text-zinc-400">Active Classes</div>
          <div className="mt-2 text-3xl font-semibold tracking-tight text-emerald-400 font-mono">
            {classes.length || Math.max(0, gradePills.length - 1)}
          </div>
          <div className="mt-1 text-[11px] text-zinc-500">{sections.length} Sections</div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#0A0A0E] p-5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
          <div className="text-xs font-bold tracking-widest uppercase text-zinc-400">Session</div>
          <div className="mt-2 text-2xl font-semibold tracking-tight text-white font-mono">
            {academicYears.find((y) => y.is_current)?.name || "2026-27"}
          </div>
          <div className="mt-1 text-[11px] text-emerald-400 font-medium">Direct Enrollment Ledger</div>
        </div>
      </div>

      {/* Search and Filters Dock */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between rounded-2xl border border-white/[0.08] bg-[#0A0A0E] p-4 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by student name or admission no..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-white/10 bg-white/[0.03] text-white placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-orbitus-gold focus:border-orbitus-gold/50"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {gradePills.map((grade) => (
            <button
              key={grade}
              onClick={() => setSelectedGrade(grade)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shrink-0 ${
                selectedGrade === grade
                  ? "border border-orbitus-gold/40 bg-orbitus-gold/15 text-orbitus-gold shadow-[0_0_15px_rgba(212,175,55,0.15)]"
                  : "border border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white hover:bg-white/[0.06]"
              }`}
            >
              {grade === "all" ? "All Grades" : grade}
            </button>
          ))}
        </div>
      </div>

      {/* Students Directory Grid */}
      {loading && displayedStudents.length === 0 ? (
        <div className="rounded-3xl border border-white/[0.08] bg-[#0A0A0E] p-12 text-center text-sm text-zinc-400">
          Loading student directory...
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="rounded-3xl border border-white/[0.08] bg-[#0A0A0E] p-12 text-center space-y-2">
          <p className="text-base font-semibold text-white">No enrolled students found</p>
          <p className="text-xs text-zinc-400">Enroll a student individually or import your school roster via CSV.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredStudents.map((student, idx) => (
            <motion.div
              key={student.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.03 }}
              className="rounded-3xl border border-white/[0.08] bg-[#0A0A0E] p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)] hover:border-orbitus-gold/40 hover:shadow-[0_0_30px_rgba(212,175,55,0.1)] transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orbitus-gold/10 border border-orbitus-gold/30 text-orbitus-gold font-bold text-base shadow-[0_0_15px_rgba(212,175,55,0.15)]">
                      {student.name.split(" ").map((n) => n[0]).join("")}
                    </div>
                    <div>
                      <h3 className="font-semibold text-base text-white">{student.name}</h3>
                      <div className="text-[11px] font-medium text-zinc-400">
                        {student.admissionNo} • {student.grade}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      const nextStatus = student.status === "waiting" ? "boarded" : student.status === "boarded" ? "dropped" : "waiting";
                      updateStudentStatus(student.id, nextStatus);
                    }}
                    title="Click to cycle transit status"
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-all ${
                      student.status === "boarded"
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                        : student.status === "dropped"
                        ? "bg-white/[0.05] text-zinc-400 border-white/10"
                        : "bg-amber-500/10 text-orbitus-gold border-amber-500/30"
                    }`}
                  >
                    {student.status}
                  </button>
                </div>

                <div className="mt-5 space-y-2.5 text-xs text-zinc-400 border-t border-white/[0.06] pt-4">
                  <div className="flex items-center gap-2">
                    <Bus className="h-3.5 w-3.5 text-orbitus-gold shrink-0" />
                    <span className="truncate">{student.stopName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                    <span>{student.guardianPhone}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
                <button
                  onClick={() => setSelectedReportStudent({
                    id: student.id,
                    full_name: student.name,
                    admission_no: student.admissionNo,
                    section: student.grade,
                    roll_no: Number(student.rollNo) || idx + 1,
                    gender: student.gender,
                  })}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-white/10 bg-white/[0.03] text-[11px] font-bold text-zinc-200 hover:border-orbitus-gold/40 hover:bg-white/[0.08] hover:text-orbitus-gold transition-colors"
                >
                  <Award className="h-3.5 w-3.5 text-orbitus-gold" />
                  <span>Report</span>
                </button>

                <button
                  onClick={() => setSelectedIdCardStudent(student)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-white/10 bg-white/[0.03] text-[11px] font-bold text-zinc-200 hover:border-orbitus-gold/40 hover:bg-white/[0.08] hover:text-white transition-colors"
                >
                  <QrCode className="h-3.5 w-3.5 text-zinc-300" />
                  <span>ID</span>
                </button>

                <button
                  onClick={() => setSelectedTransferStudent({
                    id: student.id,
                    full_name: student.name,
                    admission_no: student.admissionNo,
                    section: student.grade,
                    roll_no: Number(student.rollNo) || idx + 1,
                    gender: student.gender,
                  })}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-white/10 bg-white/[0.03] text-[11px] font-bold text-zinc-200 hover:border-blue-400/40 hover:bg-white/[0.08] transition-colors"
                  title="Transfer Division"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5 text-blue-400" />
                  <span>Transfer</span>
                </button>

                <button
                  onClick={() => handleRemoveStudent(student)}
                  className="p-1.5 rounded-xl text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                  title="Remove Student"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* ENROLL STUDENT MODAL */}
      <AnimatePresence>
        {isEnrollModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg rounded-3xl border border-white/15 bg-[#0C0C10] p-8 shadow-2xl space-y-6 text-white"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orbitus-gold/10 text-orbitus-gold border border-orbitus-gold/20">
                    <UserPlus className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-base text-white">Enroll New Student</h3>
                    <p className="text-[11px] text-zinc-400">Creates student record and active enrollment segment.</p>
                  </div>
                </div>
                <button onClick={() => setIsEnrollModalOpen(false)} className="p-1 rounded-lg text-zinc-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleEnrollSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                      Student Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="e.g. Riya Nair"
                      className="w-full px-4 py-2.5 text-xs rounded-xl border border-white/10 bg-white/[0.03] text-white placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-orbitus-gold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                      Admission No
                    </label>
                    <input
                      type="text"
                      value={newAdmissionNo}
                      onChange={(e) => setNewAdmissionNo(e.target.value)}
                      placeholder="Auto if blank"
                      className="w-full px-4 py-2.5 text-xs rounded-xl border border-white/10 bg-white/[0.03] text-white placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-orbitus-gold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 mb-1.5">
                      Class &amp; Section
                    </label>
                    <select
                      value={newSectionId}
                      onChange={(e) => setNewSectionId(e.target.value)}
                      className="w-full px-4 py-2.5 text-xs rounded-xl border border-white/10 bg-[#121214] text-white focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                    >
                      <option value="">Select Section</option>
                      {sections.map((sec) => {
                        const clsName = sec.class_id ? classById.get(sec.class_id) : "";
                        return (
                          <option key={sec.id} value={sec.id}>
                            {clsName ? `${clsName}-${sec.name}` : sec.name}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 mb-1.5">
                      Roll Number
                    </label>
                    <input
                      type="number"
                      value={newRollNo}
                      onChange={(e) => setNewRollNo(e.target.value)}
                      placeholder="e.g. 12"
                      className="w-full px-4 py-2.5 text-xs rounded-xl border border-white/10 bg-white/5 text-white focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 mb-1.5">
                      Pickup Stop
                    </label>
                    <input
                      type="text"
                      value={newStopName}
                      onChange={(e) => setNewStopName(e.target.value)}
                      placeholder="Optional bus stop"
                      className="w-full px-4 py-2.5 text-xs rounded-xl border border-white/10 bg-white/5 text-white focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 mb-1.5">
                      Guardian Phone
                    </label>
                    <input
                      type="tel"
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      placeholder="+91 98450 12345"
                      className="w-full px-4 py-2.5 text-xs rounded-xl border border-white/10 bg-white/5 text-white focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                    />
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-end gap-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setIsEnrollModalOpen(false)}
                    className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider text-zinc-400 hover:bg-white/5"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 rounded-full bg-white text-black text-xs font-bold uppercase tracking-wider shadow-md hover:opacity-90 active:scale-95 transition-all disabled:opacity-50"
                  >
                    {submitting ? "Saving..." : "Save & Enroll"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* BULK CSV MODAL */}
      <AnimatePresence>
        {isBulkModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#0C0C10] p-6 text-white space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="font-semibold text-base">Bulk Import Students (CSV)</h3>
                <button onClick={() => setIsBulkModalOpen(false)} className="text-zinc-400 hover:text-white"><X className="h-5 w-5" /></button>
              </div>
              <a
                href="/api/students/import"
                download="orbitus-student-import-template.csv"
                className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 py-2.5 text-xs font-bold hover:bg-white/10"
              >
                <Download className="h-4 w-4" /> Download CSV Template
              </a>
              <input
                type="file"
                accept=".csv,.txt"
                onChange={(e) => {
                  setBulkFile(e.target.files?.[0] || null);
                  setBulkReport(null);
                }}
                className="w-full text-xs text-zinc-300"
              />
              {bulkReport && (
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs space-y-2">
                  <div className="flex items-center justify-between text-zinc-300">
                    <span>{bulkReport.dryRun ? "Dry-Run Validation" : "Import Result"}</span>
                    <span className="font-mono">{bulkReport.totalRows} rows</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-emerald-500/10 py-1.5 text-emerald-300 font-mono">
                      {bulkReport.dryRun ? bulkReport.validCount ?? 0 : bulkReport.importedCount ?? 0}{" "}
                      <span className="block text-[10px] font-sans uppercase opacity-80">
                        {bulkReport.dryRun ? "Valid" : "Imported"}
                      </span>
                    </div>
                    <div className="rounded-lg bg-amber-500/10 py-1.5 text-amber-300 font-mono">
                      {bulkReport.skippedCount}
                      <span className="block text-[10px] font-sans uppercase opacity-80">Duplicates</span>
                    </div>
                    <div className="rounded-lg bg-rose-500/10 py-1.5 text-rose-300 font-mono">
                      {bulkReport.errorCount}
                      <span className="block text-[10px] font-sans uppercase opacity-80">Errors</span>
                    </div>
                  </div>
                  {bulkReport.errorCsv && (bulkReport.errorCount > 0 || bulkReport.skippedCount > 0) && (
                    <button
                      type="button"
                      onClick={downloadBulkErrorCsv}
                      className="w-full flex items-center justify-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 py-2 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/20"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download Error CSV
                    </button>
                  )}
                </div>
              )}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleBulkSubmit(true)}
                  disabled={!bulkFile || bulkBusy}
                  className="w-full rounded-full border border-white/15 bg-white/[0.04] py-2.5 text-xs font-bold uppercase tracking-wider text-white disabled:opacity-50"
                >
                  {bulkBusy ? "Checking..." : "Validate"}
                </button>
                <button
                  onClick={() => handleBulkSubmit(false)}
                  disabled={!bulkFile || bulkBusy}
                  className="w-full rounded-full bg-orbitus-gold py-2.5 text-xs font-bold uppercase tracking-wider text-black disabled:opacity-50"
                >
                  {bulkBusy ? "Importing..." : "Import Valid"}
                </button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* DIGITAL ID CARD MODAL */}
      <AnimatePresence>
        {selectedIdCardStudent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm rounded-3xl border border-white/20 bg-[#0c0c0e] p-6 shadow-2xl space-y-6 text-center"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs font-bold tracking-widest uppercase text-orbitus-gold">
                  Official Student ID
                </span>
                <button onClick={() => setSelectedIdCardStudent(null)} className="p-1 rounded-lg text-zinc-400 hover:text-zinc-200">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="border border-white/15 rounded-2xl p-6 bg-gradient-to-b from-[#111114] to-[#09090b] shadow-inner space-y-4">
                <div className="flex flex-col items-center">
                  <div className="h-16 w-16 rounded-full bg-amber-500/20 text-[#D4AF37] border border-amber-500/30 flex items-center justify-center text-xl font-bold font-mono shadow-sm mb-3">
                    {selectedIdCardStudent.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <h4 className="text-lg font-bold text-white">{selectedIdCardStudent.name}</h4>
                  <p className="text-xs text-zinc-500">{selectedIdCardStudent.grade} • {currentSchool.name}</p>
                </div>

                <div className="p-3 bg-white rounded-xl border border-zinc-200 inline-block shadow-sm">
                  <QRCodeSVG
                    value={`ORBITUS:STUDENT:${selectedIdCardStudent.admissionNo}:${selectedIdCardStudent.name}`}
                    size={140}
                    level="H"
                  />
                </div>

                <div className="text-[11px] font-mono text-zinc-500 space-y-1">
                  <div>GR NO: {selectedIdCardStudent.admissionNo}</div>
                  <div>Gate Pass: Verified Active</div>
                </div>
              </div>

              <button
                onClick={() => window.print()}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full bg-white text-black text-xs font-bold uppercase tracking-wider"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print Digital Badge</span>
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* REPORT CARD MODAL */}
      {selectedReportStudent && (
        <ReportCardModal
          student={selectedReportStudent}
          onClose={() => setSelectedReportStudent(null)}
        />
      )}

      {/* TRANSFER DIVISION MODAL */}
      {selectedTransferStudent && (
        <TransferDivisionModal
          student={selectedTransferStudent}
          academicYears={academicYears}
          classes={classes}
          sections={sections}
          onSuccess={loadDirectory}
          onClose={() => setSelectedTransferStudent(null)}
        />
      )}

      {/* WITHDRAWAL MODAL */}
      {selectedWithdrawStudent && (
        <WithdrawalModal
          student={selectedWithdrawStudent}
          onSuccess={loadDirectory}
          onClose={() => setSelectedWithdrawStudent(null)}
        />
      )}
    </div>
  );
}
