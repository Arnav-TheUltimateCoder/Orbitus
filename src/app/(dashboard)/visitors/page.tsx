"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ShieldCheck, QrCode, Plus, UserCheck, Clock, CheckCircle2, 
  MapPin, PhoneCall, Building2, UserX, Search, X, Check, ArrowUpRight
} from "lucide-react";

interface VisitorPass {
  id: string;
  visitorName: string;
  phone: string;
  category: "Parent" | "Vendor / Delivery" | "Guest Speaker" | "Official / Inspector";
  hostStaff: string;
  purpose: string;
  vehicleNumber?: string;
  checkInTime?: string;
  checkOutTime?: string;
  status: "Pre-Approved" | "On Grounds" | "Checked Out";
}

const INITIAL_VISITORS: VisitorPass[] = [
  {
    id: "PASS-9102",
    visitorName: "Mrs. Kavita Deshmukh",
    phone: "+91 98201 44812",
    category: "Parent",
    hostStaff: "Principal Office & Accounts",
    purpose: "Submission of original transfer certificate and fee receipt copy.",
    vehicleNumber: "DL-3C-AZ-4412",
    checkInTime: "10:15 AM",
    status: "On Grounds",
  },
  {
    id: "PASS-9103",
    visitorName: "Mr. Sunil Agarwal",
    phone: "+91 97112 88201",
    category: "Vendor / Delivery",
    hostStaff: "Science Laboratories HOD",
    purpose: "Delivery of borosilicate glassware and optics prism sets.",
    vehicleNumber: "DL-1L-M-8819",
    checkInTime: "10:40 AM",
    status: "On Grounds",
  },
  {
    id: "PASS-9104",
    visitorName: "Prof. N. K. Swaminathan",
    phone: "+91 99401 22390",
    category: "Guest Speaker",
    hostStaff: "Dr. K. Ramanathan (Physics)",
    purpose: "Keynote presentation on Chandrayaan missions for Class 10 & 11.",
    vehicleNumber: "HR-26-BQ-1102",
    checkInTime: "09:00 AM",
    checkOutTime: "11:15 AM",
    status: "Checked Out",
  },
  {
    id: "PASS-9105",
    visitorName: "Mr. Harish Chandra",
    phone: "+91 98100 55123",
    category: "Parent",
    hostStaff: "Mrs. Anjali Sen (Grade 9-B)",
    purpose: "Consultation regarding mid-term English essay performance.",
    status: "Pre-Approved",
  },
];

export default function VisitorsPage() {
  const [visitors, setVisitors] = useState<VisitorPass[]>(INITIAL_VISITORS);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPassForQR, setSelectedPassForQR] = useState<VisitorPass | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Form State
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState<VisitorPass["category"]>("Parent");
  const [hostStaff, setHostStaff] = useState("");
  const [purpose, setPurpose] = useState("");
  const [vehicle, setVehicle] = useState("");

  const filteredVisitors = visitors.filter((v) => {
    return (
      v.visitorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.hostStaff.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.purpose.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const onGroundsCount = visitors.filter((v) => v.status === "On Grounds").length;

  const handleCreatePass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !hostStaff) return;

    const newPass: VisitorPass = {
      id: `PASS-${Math.floor(9000 + Math.random() * 1000)}`,
      visitorName: name,
      phone,
      category,
      hostStaff,
      purpose: purpose || "School visit with prior appointment.",
      vehicleNumber: vehicle || undefined,
      status: "Pre-Approved",
    };

    setVisitors([newPass, ...visitors]);
    setIsCreateModalOpen(false);
    setSelectedPassForQR(newPass);
    setName("");
    setPhone("");
    setHostStaff("");
    setPurpose("");
    setVehicle("");
  };

  const handleToggleCheckIn = (passId: string) => {
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setVisitors((prev) =>
      prev.map((v) => {
        if (v.id === passId) {
          if (v.status === "Pre-Approved") {
            return { ...v, status: "On Grounds", checkInTime: timeNow };
          }
          if (v.status === "On Grounds") {
            return { ...v, status: "Checked Out", checkOutTime: timeNow };
          }
        }
        return v;
      })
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
              Front Gate Security &amp; Hospitality
            </span>
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl font-light tracking-tight text-white">
            Visitor &amp; Guest <span className="font-serif italic font-light text-orbitus-gold">Gate Pass</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400 font-light">
            Pre-registered digital gate entry passes, host staff verification, and real-time visitor presence logs.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>On School Grounds: <strong className="text-white font-mono">{onGroundsCount} Guests</strong></span>
          </div>

          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 rounded-2xl bg-orbitus-gold text-black px-5 py-3 text-xs font-bold uppercase tracking-wider shadow-lg shadow-amber-500/10 hover:opacity-90 active:scale-98 transition-all"
          >
            <Plus className="h-4 w-4" />
            <span>Generate Visitor Pass</span>
          </button>
        </div>
      </motion.div>

      {/* Search and Filters */}
      <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
          <input
            type="text"
            placeholder="Search visitor, host staff, or pass #..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 rounded-full border border-white/10 bg-white/[0.03] pl-9 pr-3 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-orbitus-gold/50"
          />
        </div>

        <span className="text-xs text-zinc-500 font-mono hidden sm:block">
          Main Gate Security Post 1
        </span>
      </div>

      {/* Visitor Cards Roster */}
      <div className="space-y-4">
        {filteredVisitors.map((pass) => (
          <div
            key={pass.id}
            className={`rounded-2xl border p-5 sm:p-6 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
              pass.status === "On Grounds"
                ? "border-emerald-500/30 bg-emerald-500/[0.02]"
                : pass.status === "Pre-Approved"
                ? "border-amber-500/30 bg-amber-500/[0.02]"
                : "border-white/[0.08] bg-[#0A0A0E] opacity-75"
            }`}
          >
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 rounded-2xl bg-white/[0.04] border border-white/10 flex flex-col items-center justify-center shrink-0">
                <QrCode className="h-6 w-6 text-orbitus-gold" />
              </div>

              <div>
                <div className="flex items-center gap-2.5">
                  <h3 className="text-base font-bold text-white">{pass.visitorName}</h3>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-300">
                    {pass.category}
                  </span>
                  <span className="text-xs font-mono text-zinc-500 font-bold">{pass.id}</span>
                </div>

                <p className="text-xs text-zinc-300 mt-1 leading-relaxed">
                  Purpose: {pass.purpose}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-zinc-400 font-mono">
                  <span>Host: <strong className="text-zinc-200">{pass.hostStaff}</strong></span>
                  <span>•</span>
                  <span>Contact: {pass.phone}</span>
                  {pass.vehicleNumber && (
                    <>
                      <span>•</span>
                      <span>Vehicle: {pass.vehicleNumber}</span>
                    </>
                  )}
                  {pass.checkInTime && (
                    <>
                      <span>•</span>
                      <span className="text-emerald-400">In: {pass.checkInTime}</span>
                    </>
                  )}
                  {pass.checkOutTime && (
                    <>
                      <span>•</span>
                      <span className="text-zinc-500">Out: {pass.checkOutTime}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Status & Guard Scan Actions */}
            <div className="flex items-center gap-3 shrink-0">
              <span
                className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${
                  pass.status === "On Grounds"
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/25"
                    : pass.status === "Pre-Approved"
                    ? "bg-amber-500/10 text-amber-400 border-amber-500/25"
                    : "bg-white/5 text-zinc-400 border-white/10"
                }`}
              >
                {pass.status}
              </span>

              <button
                onClick={() => setSelectedPassForQR(pass)}
                className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-white px-3 py-1.5 text-xs font-semibold"
              >
                <QrCode className="h-3.5 w-3.5 text-orbitus-gold" />
                <span>View QR</span>
              </button>

              {pass.status !== "Checked Out" && (
                <button
                  onClick={() => handleToggleCheckIn(pass.id)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-all ${
                    pass.status === "Pre-Approved"
                      ? "bg-orbitus-gold text-black hover:opacity-90"
                      : "bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20"
                  }`}
                >
                  {pass.status === "Pre-Approved" ? "Scan In" : "Scan Out"}
                </button>
              )}
            </div>

          </div>
        ))}
      </div>

      {/* QR Pass View Modal */}
      <AnimatePresence>
        {selectedPassForQR && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm rounded-3xl border border-white/10 bg-[#0c0c10] p-6 text-center shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-[10px] font-bold uppercase tracking-widest text-orbitus-gold font-mono">
                  Gate Entry Pass
                </span>
                <button onClick={() => setSelectedPassForQR(null)} className="text-zinc-400 hover:text-white">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div>
                <h3 className="text-lg font-bold text-white">{selectedPassForQR.visitorName}</h3>
                <span className="text-xs text-zinc-400">{selectedPassForQR.category}</span>
              </div>

              {/* QR Mockup */}
              <div className="p-4 bg-white rounded-2xl w-44 h-44 mx-auto flex items-center justify-center shadow-md">
                <div className="text-center font-mono">
                  <QrCode className="h-28 w-28 text-black mx-auto" />
                  <span className="text-[10px] text-zinc-900 font-bold block mt-1">{selectedPassForQR.id}</span>
                </div>
              </div>

              <div className="text-xs text-zinc-400 font-mono space-y-1">
                <div>Visiting: <strong className="text-zinc-200">{selectedPassForQR.hostStaff}</strong></div>
                <div>Status: <strong className="text-orbitus-gold">{selectedPassForQR.status}</strong></div>
              </div>

              <p className="text-[10px] text-zinc-500">
                Present this QR code to the security guard at the school entrance gate.
              </p>

              <button
                onClick={() => setSelectedPassForQR(null)}
                className="w-full py-2.5 rounded-xl bg-white text-black text-xs font-bold uppercase tracking-wider hover:opacity-90"
              >
                Close Pass
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Create Pre-Registration Modal */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0c0c10] p-6 shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <h3 className="text-base font-bold text-white">Generate Visitor Gate Pass</h3>
                <button onClick={() => setIsCreateModalOpen(false)} className="text-zinc-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleCreatePass} className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Visitor Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Chandra"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-9 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs text-white outline-none focus:border-orbitus-gold/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Mobile Number</label>
                    <input
                      type="text"
                      required
                      placeholder="+91 98..."
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full h-9 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs text-white outline-none focus:border-orbitus-gold/50"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as VisitorPass["category"])}
                      className="w-full h-9 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 text-xs text-white outline-none focus:border-orbitus-gold/50 cursor-pointer"
                    >
                      <option value="Parent" className="bg-[#0f0f13]">Parent</option>
                      <option value="Vendor / Delivery" className="bg-[#0f0f13]">Vendor / Delivery</option>
                      <option value="Guest Speaker" className="bg-[#0f0f13]">Guest Speaker</option>
                      <option value="Official / Inspector" className="bg-[#0f0f13]">Official Inspector</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Staff / Host Being Visited</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Ramanathan or Accounts Desk"
                    value={hostStaff}
                    onChange={(e) => setHostStaff(e.target.value)}
                    className="w-full h-9 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs text-white outline-none focus:border-orbitus-gold/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Purpose of Visit</label>
                    <input
                      type="text"
                      placeholder="e.g. PTM consultation"
                      value={purpose}
                      onChange={(e) => setPurpose(e.target.value)}
                      className="w-full h-9 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs text-white outline-none focus:border-orbitus-gold/50"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Vehicle No. (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. DL-3C-AZ-1234"
                      value={vehicle}
                      onChange={(e) => setVehicle(e.target.value)}
                      className="w-full h-9 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs text-white outline-none focus:border-orbitus-gold/50"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setIsCreateModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-orbitus-gold text-black text-xs font-bold uppercase tracking-wider hover:opacity-90 shadow-md"
                  >
                    Generate &amp; Pre-Approve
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
