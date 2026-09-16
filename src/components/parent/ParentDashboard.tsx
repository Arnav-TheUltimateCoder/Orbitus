"use client";

import React, { useState } from "react";
import ParentTransitCard from "@/components/transit/ParentTransitCard";
import AcademicFeedCard from "@/components/parent/AcademicFeedCard";
import FeeLedgerCard from "@/components/billing/FeeLedgerCard";
import NoticeBulletinCard from "@/components/parent/NoticeBulletinCard";
import { ReportCardModal } from "@/components/admin/StudentModals";
import { FileText, Calendar, MessageCircle, CheckCircle2, X, Send } from "lucide-react";

export default function ParentDashboard() {
  const [showReportCard, setShowReportCard] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [leaveSubmitted, setLeaveSubmitted] = useState(false);
  const [leaveReason, setLeaveReason] = useState("");
  const [leaveDate, setLeaveDate] = useState("2026-09-18");

  const studentData = {
    id: "s1",
    admission_no: "GR-2024-418",
    full_name: "Aarav Sharma",
    section: "Grade 9-B",
    roll_no: 18,
    gender: "male",
  };

  const handleSubmitLeave = (e: React.FormEvent) => {
    e.preventDefault();
    setLeaveSubmitted(true);
    setTimeout(() => {
      setLeaveSubmitted(false);
      setShowLeaveModal(false);
      setLeaveReason("");
    }, 2000);
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Parent Central Command
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Student: <strong>Aarav Sharma</strong> · Grade 9-B · Green Valley Public School
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowReportCard(true)}
            className="px-3.5 py-2 rounded-2xl bg-white border border-slate-200/80 shadow-sm text-xs font-bold text-slate-700 hover:text-emerald-700 hover:border-emerald-300 flex items-center gap-2 transition-all"
          >
            <FileText className="w-3.5 h-3.5 text-emerald-600" />
            <span>Download Report Card</span>
          </button>

          <button
            onClick={() => setShowLeaveModal(true)}
            className="px-3.5 py-2 rounded-2xl bg-white border border-slate-200/80 shadow-sm text-xs font-bold text-slate-700 hover:text-emerald-700 hover:border-emerald-300 flex items-center gap-2 transition-all"
          >
            <Calendar className="w-3.5 h-3.5 text-purple-600" />
            <span>Apply Student Leave</span>
          </button>

          <div className="px-3 py-1.5 rounded-2xl bg-white border border-slate-200/80 shadow-sm text-xs text-slate-600 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span className="font-semibold text-slate-800">Campus Live Sync Active</span>
          </div>
        </div>
      </div>

      {/* 4-Panel Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Bento Panel A: Live Transit & Bus Radar */}
        <div className="lg:col-span-7 flex flex-col">
          <ParentTransitCard />
        </div>

        {/* Bento Panel C: Zero-Fee Checkout Card */}
        <div className="lg:col-span-5 flex flex-col">
          <FeeLedgerCard />
        </div>

        {/* Bento Panel B: Academic Feed & Daily Timetable */}
        <div className="lg:col-span-5 flex flex-col">
          <AcademicFeedCard />
        </div>

        {/* Bento Panel D: School Notice Bulletin & Attendance */}
        <div className="lg:col-span-7 flex flex-col">
          <NoticeBulletinCard />
        </div>
      </div>

      {/* Report Card Modal */}
      {showReportCard && (
        <ReportCardModal student={studentData} onClose={() => setShowReportCard(false)} />
      )}

      {/* Leave Application Modal */}
      {showLeaveModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-purple-600" />
                <h3 className="font-bold text-slate-900">Student Leave Application</h3>
              </div>
              <button onClick={() => setShowLeaveModal(false)} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl">
                <X className="w-5 h-5" />
              </button>
            </div>

            {leaveSubmitted ? (
              <div className="text-center py-6">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-2 animate-bounce" />
                <h4 className="font-black text-slate-900">Leave Application Submitted</h4>
                <p className="text-xs text-slate-500 mt-1">Notification sent to Class Teacher Mrs. Nandini Rao.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmitLeave} className="space-y-3">
                <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
                  <p><span className="text-slate-500">Student:</span> <strong>Aarav Sharma</strong> (Grade 9-B)</p>
                  <p><span className="text-slate-500">Class Teacher:</span> <strong>Mrs. Nandini Rao</strong></p>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Leave Date / Period</label>
                  <input
                    type="date"
                    value={leaveDate}
                    onChange={e => setLeaveDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Reason for Absence</label>
                  <textarea
                    rows={3}
                    placeholder="Medical reason, family event, personal..."
                    value={leaveReason}
                    onChange={e => setLeaveReason(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs resize-none focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-purple-600 text-white font-bold text-xs hover:bg-purple-700 transition-all flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" /> Submit to School Office
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
