"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FileCheck, Calendar, Clock, MapPin, CheckCircle2, ShieldCheck, 
  QrCode, UserCheck, AlertCircle, ArrowUpRight, Bus, Download, 
  ChevronRight, CreditCard, Sparkles, X, Check
} from "lucide-react";

interface PermissionSlip {
  id: string;
  title: string;
  destination: string;
  date: string;
  departureTime: string;
  returnTime: string;
  gradesEligible: string;
  feeAmount: number;
  teacherInCharge: string;
  itinerary: string;
  dressCode: string;
  totalStudents: number;
  signedStudents: number;
  isParentSigned: boolean;
  isFeePaid: boolean;
}

const INITIAL_SLIPS: PermissionSlip[] = [
  {
    id: "trip-01",
    title: "National Science Centre & Planetarium Astronomy Excursion",
    destination: "Pragati Maidan Science Complex, New Delhi",
    date: "Nov 04, 2026",
    departureTime: "08:30 AM",
    returnTime: "03:30 PM",
    gradesEligible: "Classes 9 & 10",
    feeAmount: 350,
    teacherInCharge: "Dr. K. Ramanathan (Physics HOD)",
    itinerary: "Interactive 3D Galaxy Dome presentation, Robotics demonstration gallery, and live optics lab experiment.",
    dressCode: "School Formal Uniform with ID Card & walking shoes.",
    totalStudents: 42,
    signedStudents: 38,
    isParentSigned: true,
    isFeePaid: true,
  },
  {
    id: "trip-02",
    title: "Annual Inter-School Athletics & Track Meet 2026",
    destination: "Jawaharlal Nehru Sports Stadium",
    date: "Nov 12, 2026",
    departureTime: "07:45 AM",
    returnTime: "04:30 PM",
    gradesEligible: "Selected School Athletes (Grades 8–12)",
    feeAmount: 0,
    teacherInCharge: "Coach Mahendra Singh (Physical Education)",
    itinerary: "100m, 400m sprint heats, long jump finals, and inter-school 4x100m relay championship.",
    dressCode: "House Sports Tracksuit & School Athletics Jersey.",
    totalStudents: 28,
    signedStudents: 21,
    isParentSigned: false,
    isFeePaid: true,
  },
  {
    id: "trip-03",
    title: "Heritage Walk & Archaeological Survey of Qutb Complex",
    destination: "Mehrauli Archaeological Park",
    date: "Nov 22, 2026",
    departureTime: "09:00 AM",
    returnTime: "02:00 PM",
    gradesEligible: "Class 9 Social Science Batches",
    feeAmount: 200,
    teacherInCharge: "Mrs. Gayatri Nair (History Department)",
    itinerary: "Guided architectural walkthrough, medieval calligraphy inscription analysis, and field sketching workshop.",
    dressCode: "Regular School Uniform & Sun Hat.",
    totalStudents: 45,
    signedStudents: 14,
    isParentSigned: false,
    isFeePaid: false,
  },
];

export default function PermissionSlipsPage() {
  const [slips, setSlips] = useState<PermissionSlip[]>(INITIAL_SLIPS);
  const [selectedSlip, setSelectedSlip] = useState<PermissionSlip | null>(null);
  const [emergencyAcknowledged, setEmergencyAcknowledged] = useState(false);
  const [guardianName, setGuardianName] = useState("Mr. Rajesh Sharma");
  const [signSuccess, setSignSuccess] = useState<string | null>(null);

  const handleSignAndPay = (slipId: string) => {
    setSlips((prev) =>
      prev.map((s) =>
        s.id === slipId
          ? { ...s, isParentSigned: true, isFeePaid: true, signedStudents: s.signedStudents + 1 }
          : s
      )
    );
    setSignSuccess("Digital consent signed & verified. Copy saved in your School Vault.");
    setSelectedSlip(null);
    setEmergencyAcknowledged(false);
    setTimeout(() => setSignSuccess(null), 4000);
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
              Excursions &amp; Outdoor Safety
            </span>
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl font-light tracking-tight text-white">
            Digital Field Trip &amp; <span className="font-serif italic font-light text-orbitus-gold">Permission Slips</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400 font-light">
            1-tap parental electronic signatures, verified emergency contacts, and zero-fee activity settlements.
          </p>
        </div>

        {/* Status Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs text-zinc-300">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>Digital Consent Legal Compliance: CBSE 2026 Guidelines</span>
          </div>
        </div>
      </motion.div>

      {/* Toast Notification */}
      <AnimatePresence>
        {signSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-300 flex items-center justify-between shadow-lg"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>{signSuccess}</span>
            </div>
            <button onClick={() => setSignSuccess(null)} className="text-zinc-400 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Excursions Cards Grid */}
      <div className="space-y-6">
        {slips.map((slip) => {
          const consentPercent = Math.round((slip.signedStudents / slip.totalStudents) * 100);

          return (
            <div
              key={slip.id}
              className="rounded-3xl border border-white/[0.08] bg-[#0A0A0E] p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.5)] space-y-6 hover:border-orbitus-gold/30 transition-all"
            >
              {/* Trip Header Banner */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/[0.06] pb-5">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-orbitus-gold font-mono">
                      {slip.gradesEligible}
                    </span>
                    <span className="text-zinc-500">•</span>
                    <span className="text-xs text-zinc-400 flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-zinc-500" /> {slip.date}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white tracking-tight">
                    {slip.title}
                  </h3>

                  <div className="mt-1 flex items-center gap-2 text-xs text-zinc-400">
                    <MapPin className="h-3.5 w-3.5 text-zinc-500" />
                    <span>Destination: <strong className="text-zinc-300">{slip.destination}</strong></span>
                  </div>
                </div>

                {/* Status Indicator */}
                <div className="flex items-center gap-3">
                  {slip.isParentSigned ? (
                    <div className="flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Consent Signed &amp; Approved</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => setSelectedSlip(slip)}
                      className="flex items-center gap-2 rounded-full bg-orbitus-gold text-black px-5 py-2 text-xs font-bold uppercase tracking-wider hover:opacity-90 active:scale-95 shadow-md"
                    >
                      <FileCheck className="h-4 w-4" />
                      <span>Review &amp; Sign Consent</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Trip Logistics & Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                
                {/* Schedule & Transportation */}
                <div className="space-y-2 p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
                    Timing &amp; Transport
                  </span>
                  <div className="text-zinc-300 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-orbitus-gold" />
                      <span>Departure: {slip.departureTime}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-zinc-500" />
                      <span>Return: {slip.returnTime}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Bus className="h-3.5 w-3.5 text-emerald-400" />
                      <span>AC School Fleet Transport</span>
                    </div>
                  </div>
                </div>

                {/* Itinerary & Teacher */}
                <div className="space-y-2 p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
                    Learning Itinerary
                  </span>
                  <p className="text-zinc-300 leading-relaxed font-sans line-clamp-3">
                    {slip.itinerary}
                  </p>
                  <span className="text-[11px] text-zinc-500 block pt-1">
                    In Charge: <strong className="text-zinc-400">{slip.teacherInCharge}</strong>
                  </span>
                </div>

                {/* Fee & Consent Progress */}
                <div className="space-y-3 p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Activity Fee</span>
                    <span className="font-mono font-bold text-sm text-orbitus-gold">
                      {slip.feeAmount > 0 ? `₹${slip.feeAmount}` : "Included in Tuition (Free)"}
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-1">
                      <span>Class Response Rate</span>
                      <span className="font-mono text-white">{consentPercent}% ({slip.signedStudents}/{slip.totalStudents})</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-orbitus-gold rounded-full transition-all duration-500"
                        style={{ width: `${consentPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

              </div>

              {/* Dress Code Notice */}
              <div className="text-[11px] text-zinc-400 flex items-center justify-between pt-1">
                <span>Dress Code: <strong className="text-zinc-300">{slip.dressCode}</strong></span>
                <span className="font-mono text-zinc-500">Slip #{slip.id}</span>
              </div>

            </div>
          );
        })}
      </div>

      {/* Consent Sign Modal */}
      <AnimatePresence>
        {selectedSlip && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#0c0c10] p-6 sm:p-8 shadow-2xl space-y-6"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-orbitus-gold">Electronic Consent Form</span>
                  <h3 className="text-base font-bold text-white mt-0.5">{selectedSlip.title}</h3>
                </div>
                <button onClick={() => setSelectedSlip(null)} className="text-zinc-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Guardian Identification */}
              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
                    Signing Guardian Name
                  </label>
                  <input
                    type="text"
                    value={guardianName}
                    onChange={(e) => setGuardianName(e.target.value)}
                    className="w-full h-9 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs text-white outline-none focus:border-orbitus-gold/50"
                  />
                </div>

                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/5 space-y-2 text-[11px] text-zinc-300">
                  <span className="font-bold text-white block">Parent / Guardian Undertaking:</span>
                  <p className="leading-relaxed">
                    I hereby grant permission for my ward to participate in this educational trip. I understand that the school will take reasonable precautions for student safety, medical readiness, and continuous supervision.
                  </p>
                </div>

                <div className="flex items-start gap-2.5 pt-2">
                  <input
                    type="checkbox"
                    id="emergencyAck"
                    checked={emergencyAcknowledged}
                    onChange={(e) => setEmergencyAcknowledged(e.target.checked)}
                    className="accent-[#D4AF37] h-4 w-4 rounded mt-0.5 cursor-pointer shrink-0"
                  />
                  <label htmlFor="emergencyAck" className="text-xs text-zinc-300 cursor-pointer leading-snug">
                    I authorize the teacher-in-charge to seek immediate medical treatment from licensed healthcare practitioners in the event of an emergency.
                  </label>
                </div>

                {selectedSlip.feeAmount > 0 && (
                  <div className="flex items-center justify-between p-3 rounded-xl bg-orbitus-gold/10 border border-orbitus-gold/20 text-xs">
                    <span className="text-zinc-300">Activity Fee (Direct Settlement):</span>
                    <strong className="font-mono text-orbitus-gold">₹{selectedSlip.feeAmount}</strong>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setSelectedSlip(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!emergencyAcknowledged}
                  onClick={() => handleSignAndPay(selectedSlip.id)}
                  className="px-5 py-2.5 rounded-xl bg-orbitus-gold text-black text-xs font-bold uppercase tracking-wider hover:opacity-90 disabled:opacity-40 disabled:pointer-events-none transition-all shadow-md"
                >
                  {selectedSlip.feeAmount > 0 ? `Sign Consent & Pay ₹${selectedSlip.feeAmount}` : "Sign Consent Form"}
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
