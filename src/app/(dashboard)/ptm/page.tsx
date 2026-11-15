"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Calendar, Clock, UserCheck, Video, MapPin, CheckCircle2, 
  MessageSquare, Sparkles, ChevronRight, X, AlertCircle, 
  PhoneCall, Building2, Check, User
} from "lucide-react";

interface TeacherSlot {
  id: string;
  teacherName: string;
  department: string;
  room: string;
  avatarText: string;
  availableSlots: string[];
  bookedSlots: string[];
}

interface BookedMeeting {
  id: string;
  teacherName: string;
  department: string;
  room: string;
  timeSlot: string;
  mode: "In-Person" | "Video Call";
  agenda: string;
  date: string;
}

const TEACHERS: TeacherSlot[] = [
  {
    id: "t-1",
    teacherName: "Dr. K. Ramanathan",
    department: "Physics & Science HOD",
    room: "Science Wing • Room 204",
    avatarText: "KR",
    availableSlots: ["09:00 AM", "09:30 AM", "10:15 AM", "11:00 AM", "11:30 AM"],
    bookedSlots: ["09:15 AM", "09:45 AM", "10:30 AM"],
  },
  {
    id: "t-2",
    teacherName: "Mrs. Anjali Sen",
    department: "English & Literature",
    room: "Senior Wing • Room 108",
    avatarText: "AS",
    availableSlots: ["09:15 AM", "10:00 AM", "10:45 AM", "11:15 AM"],
    bookedSlots: ["09:00 AM", "09:30 AM", "11:00 AM"],
  },
  {
    id: "t-3",
    teacherName: "Mr. Suresh Kulkarni",
    department: "Mathematics",
    room: "Mathematics Lab • 2nd Floor",
    avatarText: "SK",
    availableSlots: ["09:30 AM", "10:15 AM", "11:00 AM", "11:45 AM"],
    bookedSlots: ["09:00 AM", "09:45 AM", "10:30 AM"],
  },
  {
    id: "t-4",
    teacherName: "Mrs. Gayatri Nair",
    department: "Social Science & History",
    room: "Humanities Wing • Room 112",
    avatarText: "GN",
    availableSlots: ["09:00 AM", "09:45 AM", "10:30 AM", "11:15 AM"],
    bookedSlots: ["09:15 AM", "10:00 AM"],
  },
];

export default function PTMPage() {
  const [selectedTeacher, setSelectedTeacher] = useState<TeacherSlot>(TEACHERS[0]);
  const [selectedSlot, setSelectedSlot] = useState<string>("");
  const [mode, setMode] = useState<"In-Person" | "Video Call">("In-Person");
  const [agenda, setAgenda] = useState("");
  const [bookedMeetings, setBookedMeetings] = useState<BookedMeeting[]>([
    {
      id: "meet-1",
      teacherName: "Dr. K. Ramanathan",
      department: "Physics & Science HOD",
      room: "Science Wing • Room 204",
      timeSlot: "09:45 AM",
      mode: "In-Person",
      agenda: "Review Term 1 numericals and upcoming laboratory practicals.",
      date: "Saturday, Nov 07, 2026",
    },
  ]);
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);

  const handleBookSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) return;

    const newBooking: BookedMeeting = {
      id: `meet-${Date.now()}`,
      teacherName: selectedTeacher.teacherName,
      department: selectedTeacher.department,
      room: selectedTeacher.room,
      timeSlot: selectedSlot,
      mode,
      agenda: agenda || "General academic progress review & guidance.",
      date: "Saturday, Nov 07, 2026",
    };

    setBookedMeetings([...bookedMeetings, newBooking]);
    setBookingSuccess(`Confirmed slot with ${selectedTeacher.teacherName} at ${selectedSlot}.`);
    setSelectedSlot("");
    setAgenda("");
    setTimeout(() => setBookingSuccess(null), 4000);
  };

  const handleCancelMeeting = (id: string) => {
    setBookedMeetings((prev) => prev.filter((m) => m.id !== id));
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
              Family &amp; Teacher Consultations
            </span>
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl font-light tracking-tight text-white">
            Parent-Teacher Meeting <span className="font-serif italic font-light text-orbitus-gold">(PTM) Booker</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400 font-light">
            Guaranteed 10-minute private consultation slots with subject teachers. Zero physical corridor waiting queues.
          </p>
        </div>

        {/* PTM Date Pill */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-3 text-xs">
            <Calendar className="h-4 w-4 text-orbitus-gold" />
            <div>
              <span className="text-[10px] uppercase font-semibold text-zinc-400 block leading-tight">Next PTM Day</span>
              <strong className="text-white">Saturday, Nov 07, 2026</strong>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Success Notification */}
      <AnimatePresence>
        {bookingSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-300 flex items-center justify-between shadow-lg"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>{bookingSuccess}</span>
            </div>
            <button onClick={() => setBookingSuccess(null)} className="text-zinc-400 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Confirmed Consultations List (If any) */}
      {bookedMeetings.length > 0 && (
        <div className="rounded-3xl border border-white/[0.08] bg-[#0A0A0E] p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <div className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-orbitus-gold" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                My Booked PTM Appointments ({bookedMeetings.length})
              </h3>
            </div>
            <span className="text-[11px] text-zinc-500 font-mono">Present slot pass on phone</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bookedMeetings.map((meeting) => (
              <div
                key={meeting.id}
                className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.02] p-4 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white">{meeting.teacherName}</span>
                    <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-0.5 rounded-full">
                      {meeting.timeSlot}
                    </span>
                  </div>
                  <span className="text-xs text-zinc-400 block mt-0.5">{meeting.department}</span>

                  <div className="mt-2.5 flex items-center gap-3 text-[11px] text-zinc-400 font-mono">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-zinc-500" /> {meeting.room}
                    </span>
                    <span>•</span>
                    <span className="text-zinc-300">{meeting.mode}</span>
                  </div>

                  <p className="mt-2 text-xs text-zinc-300 italic bg-white/[0.02] p-2.5 rounded-xl border border-white/5 font-sans">
                    Agenda: &ldquo;{meeting.agenda}&rdquo;
                  </p>
                </div>

                <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                  <span className="text-[10px] text-zinc-500 font-mono">{meeting.date}</span>
                  <button
                    onClick={() => handleCancelMeeting(meeting.id)}
                    className="text-[11px] font-semibold text-rose-400 hover:text-rose-300 transition-colors"
                  >
                    Cancel Slot
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Grid: Teacher Selection (4 cols) + Slot Picker (8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Subject Teacher Selection */}
        <div className="lg:col-span-5 space-y-3">
          <div className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
            Select Subject Teacher
          </div>

          {TEACHERS.map((teacher) => {
            const isSelected = selectedTeacher.id === teacher.id;

            return (
              <button
                key={teacher.id}
                onClick={() => {
                  setSelectedTeacher(teacher);
                  setSelectedSlot("");
                }}
                className={`w-full rounded-2xl border p-4 text-left transition-all flex items-center justify-between ${
                  isSelected
                    ? "border-orbitus-gold/50 bg-orbitus-gold/10 text-white shadow-[0_0_20px_rgba(212,175,55,0.15)]"
                    : "border-white/[0.08] bg-[#0A0A0E] text-zinc-300 hover:border-white/20 hover:bg-white/[0.02]"
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`h-11 w-11 rounded-2xl flex items-center justify-center font-bold text-xs ${
                      isSelected
                        ? "bg-orbitus-gold text-black font-extrabold"
                        : "bg-white/5 text-zinc-400 border border-white/10"
                    }`}
                  >
                    {teacher.avatarText}
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-white tracking-tight">{teacher.teacherName}</h4>
                    <span className="text-xs text-zinc-400 block">{teacher.department}</span>
                    <span className="text-[10px] text-zinc-500 font-mono mt-0.5 block">{teacher.room}</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] font-bold font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full block">
                    {teacher.availableSlots.length} Free
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Column: Time Slot Picker & Booking Form */}
        <div className="lg:col-span-7">
          <div className="rounded-3xl border border-white/[0.08] bg-[#0A0A0E] p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.5)] space-y-6">
            
            <div className="border-b border-white/[0.06] pb-4">
              <span className="text-[10px] font-bold uppercase tracking-widest text-orbitus-gold">
                Available Consultation Windows
              </span>
              <h3 className="text-lg font-bold text-white mt-1">
                Select Slot with {selectedTeacher.teacherName}
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Each meeting is allocated 10 minutes strictly to maintain timely flow.
              </p>
            </div>

            {/* Time Slots Grid */}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-2.5">
                Morning Consultation Slots (Saturday, Nov 07)
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {selectedTeacher.availableSlots.map((slot) => {
                  const isChosen = selectedSlot === slot;

                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`py-3 px-3 rounded-xl border text-xs font-mono font-bold transition-all flex items-center justify-between ${
                        isChosen
                          ? "border-orbitus-gold bg-orbitus-gold text-black shadow-md font-extrabold"
                          : "border-white/10 bg-white/[0.03] text-zinc-200 hover:border-orbitus-gold/40 hover:bg-white/[0.06]"
                      }`}
                    >
                      <span>{slot}</span>
                      <Check className={`h-3 w-3 ${isChosen ? "opacity-100" : "opacity-0"}`} />
                    </button>
                  );
                })}

                {/* Show Booked Slots as Disabled */}
                {selectedTeacher.bookedSlots.map((slot) => (
                  <div
                    key={slot}
                    className="py-3 px-3 rounded-xl border border-white/5 bg-white/[0.01] text-zinc-600 text-xs font-mono line-through flex items-center justify-between cursor-not-allowed"
                  >
                    <span>{slot}</span>
                    <span className="text-[9px] uppercase font-sans text-zinc-600">Booked</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Meeting Mode Switcher */}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-2">
                Consultation Preference
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setMode("In-Person")}
                  className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-xs font-semibold transition-all ${
                    mode === "In-Person"
                      ? "border-orbitus-gold bg-orbitus-gold/20 text-orbitus-gold font-bold"
                      : "border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white"
                  }`}
                >
                  <MapPin className="h-4 w-4" />
                  <span>In-Person (Room 204)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMode("Video Call")}
                  className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-xs font-semibold transition-all ${
                    mode === "Video Call"
                      ? "border-orbitus-gold bg-orbitus-gold/20 text-orbitus-gold font-bold"
                      : "border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white"
                  }`}
                >
                  <Video className="h-4 w-4" />
                  <span>Online Video Link</span>
                </button>
              </div>
            </div>

            {/* Discussion Notes / Agenda */}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
                Parent Discussion Notes / Questions (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Would like to discuss recent exam marks, focus during practical sessions, or homework load..."
                value={agenda}
                onChange={(e) => setAgenda(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs text-white outline-none focus:border-orbitus-gold/50 resize-none placeholder:text-zinc-500"
              />
            </div>

            {/* Confirm Button */}
            <button
              onClick={handleBookSlot}
              disabled={!selectedSlot}
              className="w-full py-3.5 rounded-2xl bg-orbitus-gold text-black text-xs font-bold uppercase tracking-wider shadow-lg shadow-amber-500/10 hover:opacity-95 active:scale-98 transition-all disabled:opacity-40 disabled:pointer-events-none"
            >
              Confirm 10-Min Appointment {selectedSlot ? `at ${selectedSlot}` : ""}
            </button>

          </div>
        </div>

      </div>

    </div>
  );
}
