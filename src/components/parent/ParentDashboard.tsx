"use client";

import React, { useState } from "react";
import ParentTransitCard from "@/components/transit/ParentTransitCard";
import AcademicFeedCard from "@/components/parent/AcademicFeedCard";
import FeeLedgerCard from "@/components/billing/FeeLedgerCard";
import NoticeBulletinCard from "@/components/parent/NoticeBulletinCard";
import GateActivityCard from "@/components/parent/GateActivityCard";
import { ReportCardModal } from "@/components/admin/StudentModals";
import { FileText, Calendar, MessageCircle, CheckCircle2, X, Send } from "lucide-react";
import { PremiumCard } from "@/components/ui/PremiumCard";
import { motion, AnimatePresence } from "framer-motion";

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

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.32, 0.72, 0, 1] as const } }
  };

  return (
    <div className="max-w-[1600px] mx-auto space-y-8 p-4 md:p-8 lg:px-12 xl:px-16 animate-in fade-in duration-1000">
      {/* Welcome Banner */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200/50 dark:border-white/5 pb-8">
        <div>
          <h1 className="text-4xl sm:text-5xl font-black text-zinc-950 dark:text-white tracking-tight">
            Parent Central Command
          </h1>
          <p className="text-base text-zinc-500 dark:text-white/50 mt-2">
            Student: <strong className="text-zinc-900 dark:text-white/80">Aarav Sharma</strong> · Grade 9-B · Green Valley Public School
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setShowReportCard(true)}
            className="px-5 py-3 rounded-2xl bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 shadow-sm text-sm font-bold text-zinc-700 dark:text-white/80 hover:text-emerald-700 dark:hover:text-emerald-400 hover:border-emerald-300 dark:hover:border-emerald-500/50 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 flex items-center gap-2 transition-all"
          >
            <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Download Report Card</span>
          </button>

          <button
            onClick={() => setShowLeaveModal(true)}
            className="px-5 py-3 rounded-2xl bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 shadow-sm text-sm font-bold text-zinc-700 dark:text-white/80 hover:text-orbitus-gold hover:border-orbitus-gold/50 hover:bg-orbitus-gold/10 flex items-center gap-2 transition-all"
          >
            <Calendar className="w-4 h-4 text-orbitus-gold" />
            <span>Apply Leave</span>
          </button>

          <div className="px-4 py-2.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 shadow-sm text-xs text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span className="font-bold tracking-wide uppercase">Live Sync</span>
          </div>
        </div>
      </div>

      {/* 4-Panel Bento Grid */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
      >
        {/* Bento Panel A: Live Transit & Bus Radar */}
        <motion.div variants={itemVariants} className="lg:col-span-7 flex flex-col h-full">
          <ParentTransitCard />
        </motion.div>

        {/* Bento Panel C: Zero-Fee Checkout Card */}
        <motion.div variants={itemVariants} className="lg:col-span-5 flex flex-col h-full">
          <FeeLedgerCard />
        </motion.div>

        {/* Bento Panel B: Academic Feed & Daily Timetable */}
        <motion.div variants={itemVariants} className="lg:col-span-5 flex flex-col h-full">
          <AcademicFeedCard />
        </motion.div>

        {/* Bento Panel D: School Notice Bulletin & Attendance */}
        <motion.div variants={itemVariants} className="lg:col-span-7 flex flex-col h-full">
          <NoticeBulletinCard />
        </motion.div>

        {/* Bento Panel E: Gate Activity (IoT Sync) */}
        <motion.div variants={itemVariants} className="lg:col-span-5 flex flex-col h-full">
          <GateActivityCard />
        </motion.div>
      </motion.div>

      {/* Report Card Modal */}
      <AnimatePresence>
        {showReportCard && (
          <ReportCardModal student={studentData} onClose={() => setShowReportCard(false)} />
        )}
      </AnimatePresence>

      {/* Leave Application Modal */}
      <AnimatePresence>
        {showLeaveModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-white/10 rounded-[2rem] max-w-md w-full p-8 shadow-2xl space-y-6"
            >
              <div className="flex justify-between items-center border-b border-zinc-100 dark:border-white/5 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orbitus-gold/20 flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-orbitus-gold" />
                  </div>
                  <h3 className="font-black text-lg text-zinc-950 dark:text-white tracking-tight">Leave Application</h3>
                </div>
                <button onClick={() => setShowLeaveModal(false)} className="p-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/10 rounded-xl transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {leaveSubmitted ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-8"
                >
                  <CheckCircle2 className="w-16 h-16 text-emerald-600 dark:text-emerald-400 mx-auto mb-4" />
                  <h4 className="font-black text-xl text-zinc-950 dark:text-white">Leave Submitted</h4>
                  <p className="text-sm font-medium text-zinc-500 dark:text-white/50 mt-2">Notification sent to Class Teacher Mrs. Nandini Rao.</p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmitLeave} className="space-y-5">
                  <div className="p-4 bg-zinc-50 dark:bg-white/[0.02] border border-zinc-200 dark:border-white/5 rounded-2xl text-sm space-y-2">
                    <p className="text-zinc-600 dark:text-white/60"><span className="font-semibold text-zinc-400 dark:text-white/40 w-24 inline-block">Student:</span> <strong className="text-zinc-900 dark:text-white">Aarav Sharma</strong> (Grade 9-B)</p>
                    <p className="text-zinc-600 dark:text-white/60"><span className="font-semibold text-zinc-400 dark:text-white/40 w-24 inline-block">Teacher:</span> <strong className="text-zinc-900 dark:text-white">Mrs. Nandini Rao</strong></p>
                  </div>

                  <div>
                    <label className="text-sm font-bold text-zinc-700 dark:text-white/80 block mb-2">Leave Date / Period</label>
                    <input
                      type="date"
                      value={leaveDate}
                      onChange={e => setLeaveDate(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white text-sm font-medium outline-none focus:ring-2 focus:ring-orbitus-gold/50 focus:border-orbitus-gold transition-all"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-sm font-bold text-zinc-700 dark:text-white/80 block mb-2">Reason for Absence</label>
                    <textarea
                      rows={3}
                      placeholder="Medical reason, family event, personal..."
                      value={leaveReason}
                      onChange={e => setLeaveReason(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white text-sm font-medium resize-none outline-none focus:ring-2 focus:ring-orbitus-gold/50 focus:border-orbitus-gold transition-all placeholder:text-zinc-400 dark:placeholder:text-white/30"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-orbitus-gold hover:bg-orbitus-gold/90 text-zinc-950 font-bold text-sm transition-all flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" /> Submit to School Office
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
