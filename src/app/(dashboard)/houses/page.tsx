"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Trophy, Award, Flame, Sparkles, Shield, Star, Plus, 
  ChevronRight, Calendar, Users, CheckCircle2, X, Filter
} from "lucide-react";

interface SchoolHouse {
  id: string;
  name: string;
  motto: string;
  colorName: string;
  badgeBg: string;
  borderColor: string;
  textColor: string;
  glowColor: string;
  points: number;
  rank: number;
  captain: string;
  symbol: string;
}

interface PointLog {
  id: string;
  houseId: string;
  houseName: string;
  points: number;
  category: "Academics" | "Athletics" | "Arts & Culture" | "Discipline" | "Community";
  awardedTo: string;
  awardedBy: string;
  reason: string;
  timeAgo: string;
}

const INITIAL_HOUSES: SchoolHouse[] = [
  {
    id: "phoenix",
    name: "Phoenix House",
    motto: "Rise Through Valor & Leadership",
    colorName: "Crimson & Gold",
    badgeBg: "bg-rose-500/10",
    borderColor: "border-rose-500/30",
    textColor: "text-rose-400",
    glowColor: "rgba(244,63,94,0.15)",
    points: 1420,
    rank: 1,
    captain: "Devika Menon (Class 12-A)",
    symbol: "🦅",
  },
  {
    id: "pegasus",
    name: "Pegasus House",
    motto: "Wisdom, Innovation & Soaring Intellect",
    colorName: "Sapphire & Silver",
    badgeBg: "bg-blue-500/10",
    borderColor: "border-blue-500/30",
    textColor: "text-blue-400",
    glowColor: "rgba(59,130,246,0.15)",
    points: 1380,
    rank: 2,
    captain: "Aditya Nair (Class 12-B)",
    symbol: "🐎",
  },
  {
    id: "orion",
    name: "Orion House",
    motto: "Unyielding Integrity & Sportsmanship",
    colorName: "Emerald & Bronze",
    badgeBg: "bg-emerald-500/10",
    borderColor: "border-emerald-500/30",
    textColor: "text-emerald-400",
    glowColor: "rgba(16,185,129,0.15)",
    points: 1290,
    rank: 3,
    captain: "Karan Johar (Class 12-C)",
    symbol: "🏹",
  },
  {
    id: "centaur",
    name: "Centaur House",
    motto: "Service, Unity & Steadfast Courage",
    colorName: "Amber & Charcoal",
    badgeBg: "bg-amber-500/10",
    borderColor: "border-amber-500/30",
    textColor: "text-orbitus-gold",
    glowColor: "rgba(212,175,55,0.15)",
    points: 1210,
    rank: 4,
    captain: "Zara Siddiqui (Class 12-A)",
    symbol: "🛡️",
  },
];

const INITIAL_LOGS: PointLog[] = [
  {
    id: "log-1",
    houseId: "phoenix",
    houseName: "Phoenix House",
    points: 25,
    category: "Academics",
    awardedTo: "Aarav Sharma & Team",
    awardedBy: "Dr. K. Ramanathan (Physics HOD)",
    reason: "1st Place in Inter-House Science & Robotics Exhibition",
    timeAgo: "25 mins ago",
  },
  {
    id: "log-2",
    houseId: "pegasus",
    houseName: "Pegasus House",
    points: 15,
    category: "Athletics",
    awardedTo: "Rohan Varma",
    awardedBy: "Coach Mahendra Singh",
    reason: "Gold Medal in 400m Senior Boys Athletics Sprint Heats",
    timeAgo: "1 hour ago",
  },
  {
    id: "log-3",
    houseId: "centaur",
    houseName: "Centaur House",
    points: 20,
    category: "Community",
    awardedTo: "Centaur Eco-Squad",
    awardedBy: "Mrs. Gayatri Nair",
    reason: "Zero-plastic school cleanup drive & herbal garden cultivation",
    timeAgo: "3 hours ago",
  },
  {
    id: "log-4",
    houseId: "orion",
    houseName: "Orion House",
    points: 10,
    category: "Arts & Culture",
    awardedTo: "Ananya Iyer",
    awardedBy: "Mrs. Meenakshi Sundaram",
    reason: "Outstanding Carnatic vocal solo in Annual Music Prelims",
    timeAgo: "Yesterday",
  },
];

export default function HousesPage() {
  const [houses, setHouses] = useState<SchoolHouse[]>(INITIAL_HOUSES);
  const [logs, setLogs] = useState<PointLog[]>(INITIAL_LOGS);
  const [isAwardModalOpen, setIsAwardModalOpen] = useState(false);

  // Form State
  const [selectedHouseId, setSelectedHouseId] = useState("phoenix");
  const [pointsValue, setPointsValue] = useState(15);
  const [category, setCategory] = useState<PointLog["category"]>("Academics");
  const [recipient, setRecipient] = useState("");
  const [reason, setReason] = useState("");

  const handleAwardPoints = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipient || !reason) return;

    const targetHouse = houses.find((h) => h.id === selectedHouseId);
    if (!targetHouse) return;

    // Update house points and sort
    const updatedHouses = houses.map((h) =>
      h.id === selectedHouseId ? { ...h, points: h.points + pointsValue } : h
    );
    updatedHouses.sort((a, b) => b.points - a.points);
    const reRanked = updatedHouses.map((h, idx) => ({ ...h, rank: idx + 1 }));

    const newLog: PointLog = {
      id: `log-${Date.now()}`,
      houseId: selectedHouseId,
      houseName: targetHouse.name,
      points: pointsValue,
      category,
      awardedTo: recipient,
      awardedBy: "Faculty / Staff Desk",
      reason,
      timeAgo: "Just now",
    };

    setHouses(reRanked);
    setLogs([newLog, ...logs]);
    setIsAwardModalOpen(false);
    setRecipient("");
    setReason("");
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
              Tradition &amp; School Spirit
            </span>
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl font-light tracking-tight text-white">
            School House Cup &amp; <span className="font-serif italic font-light text-orbitus-gold">Merit Leaderboard</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400 font-light">
            Live points tally for academics, sportsmanship, and good deeds. Term 2 House Trophy race.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsAwardModalOpen(true)}
            className="flex items-center gap-2 rounded-2xl bg-orbitus-gold text-black px-5 py-3 text-xs font-bold uppercase tracking-wider shadow-lg shadow-amber-500/10 hover:opacity-90 active:scale-98 transition-all"
          >
            <Plus className="h-4 w-4" />
            <span>Award House Points</span>
          </button>
        </div>
      </motion.div>

      {/* Houses Podium Grid (4 Columns) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {houses.map((house) => {
          const isFirst = house.rank === 1;

          return (
            <div
              key={house.id}
              className={`rounded-3xl border ${house.borderColor} bg-[#0A0A0E] p-6 shadow-xl relative overflow-hidden flex flex-col justify-between transition-all hover:scale-[1.02]`}
              style={{ boxShadow: `0 15px 35px ${house.glowColor}` }}
            >
              {isFirst && (
                <div className="absolute top-0 right-0 bg-orbitus-gold text-black text-[9px] font-bold uppercase tracking-widest px-3 py-1 rounded-bl-xl shadow-sm flex items-center gap-1">
                  <Trophy className="h-3 w-3" />
                  <span>Leader</span>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-4xl p-2.5 rounded-2xl bg-white/[0.03] border border-white/5">
                    {house.symbol}
                  </span>
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-xs font-mono font-bold text-zinc-300">
                    <span>Rank #{house.rank}</span>
                  </div>
                </div>

                <span className={`text-[11px] font-bold uppercase tracking-wider ${house.textColor} block mb-0.5`}>
                  {house.colorName}
                </span>
                <h3 className="text-xl font-bold tracking-tight text-white">
                  {house.name}
                </h3>
                <p className="text-xs text-zinc-400 italic mt-1 font-serif leading-relaxed">
                  &ldquo;{house.motto}&rdquo;
                </p>

                {/* Points Tally Big Block */}
                <div className="my-6 p-4 rounded-2xl bg-white/[0.03] border border-white/5 text-center">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 block mb-1">Total Merits</span>
                  <span className="text-4xl font-bold font-mono text-white tracking-tight">{house.points}</span>
                  <span className="text-xs text-zinc-500 font-mono block mt-0.5">pts accumulated</span>
                </div>
              </div>

              {/* House Captain Footer */}
              <div className="pt-4 border-t border-white/5 text-xs text-zinc-400">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block mb-0.5">House Captain</span>
                <strong className="text-zinc-200">{house.captain}</strong>
              </div>

            </div>
          );
        })}
      </div>

      {/* Main Bottom Section: Recent Point Feed */}
      <div className="rounded-3xl border border-white/[0.08] bg-[#0A0A0E] p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.5)] space-y-6">
        
        <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-xl bg-orbitus-gold/10 text-orbitus-gold border border-orbitus-gold/25 flex items-center justify-center">
              <Award className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Live Merit Points Activity</h3>
              <span className="text-xs text-zinc-400">Real-time achievements recognized by teachers</span>
            </div>
          </div>
          <span className="text-xs text-zinc-500 font-mono hidden sm:block">Term 2 Trophy Race</span>
        </div>

        {/* Activity Logs */}
        <div className="space-y-4">
          {logs.map((log) => (
            <div
              key={log.id}
              className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 hover:border-orbitus-gold/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <div className="h-10 w-10 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center font-bold text-xs text-orbitus-gold shrink-0">
                  +{log.points}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-white">{log.awardedTo}</h4>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-300">
                      {log.houseName}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-orbitus-gold/10 text-orbitus-gold border border-orbitus-gold/20">
                      {log.category}
                    </span>
                  </div>

                  <p className="text-xs text-zinc-300 mt-1 leading-relaxed">{log.reason}</p>
                  
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-zinc-500 font-mono">
                    <span>Awarded by: {log.awardedBy}</span>
                    <span>•</span>
                    <span>{log.timeAgo}</span>
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="text-lg font-mono font-bold text-emerald-400">+{log.points} pts</span>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Award Points Modal */}
      <AnimatePresence>
        {isAwardModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0c0c10] p-6 shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <h3 className="text-base font-bold text-white">Award House Points</h3>
                <button onClick={() => setIsAwardModalOpen(false)} className="text-zinc-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleAwardPoints} className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Target House</label>
                  <select
                    value={selectedHouseId}
                    onChange={(e) => setSelectedHouseId(e.target.value)}
                    className="w-full h-9 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs text-white outline-none focus:border-orbitus-gold/50 cursor-pointer"
                  >
                    {houses.map((h) => (
                      <option key={h.id} value={h.id} className="bg-[#0f0f13]">{h.name}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as PointLog["category"])}
                      className="w-full h-9 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 text-xs text-white outline-none focus:border-orbitus-gold/50 cursor-pointer"
                    >
                      <option value="Academics" className="bg-[#0f0f13]">Academics</option>
                      <option value="Athletics" className="bg-[#0f0f13]">Athletics</option>
                      <option value="Arts & Culture" className="bg-[#0f0f13]">Arts &amp; Culture</option>
                      <option value="Community" className="bg-[#0f0f13]">Community</option>
                      <option value="Discipline" className="bg-[#0f0f13]">Discipline</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Points</label>
                    <select
                      value={pointsValue}
                      onChange={(e) => setPointsValue(Number(e.target.value))}
                      className="w-full h-9 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 text-xs text-white outline-none focus:border-orbitus-gold/50 cursor-pointer"
                    >
                      <option value={5} className="bg-[#0f0f13]">+5 Points</option>
                      <option value={10} className="bg-[#0f0f13]">+10 Points</option>
                      <option value={15} className="bg-[#0f0f13]">+15 Points</option>
                      <option value={25} className="bg-[#0f0f13]">+25 Points</option>
                      <option value={50} className="bg-[#0f0f13]">+50 Points</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Student / Team Recognized</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Diya Patel & Grade 9 Debate Team"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    className="w-full h-9 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs text-white outline-none focus:border-orbitus-gold/50"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Reason / Citation</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Outstanding performance in inter-school quiz finals"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full h-9 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs text-white outline-none focus:border-orbitus-gold/50"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setIsAwardModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-orbitus-gold text-black text-xs font-bold uppercase tracking-wider hover:opacity-90"
                  >
                    Award +{pointsValue} Pts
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
