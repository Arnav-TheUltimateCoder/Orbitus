"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, Sparkles, Calendar, Clock, MapPin, CheckCircle2, 
  ArrowUpRight, Award, Compass, Music, Cpu, Globe2, 
  Leaf, Trophy, Search, X, Check
} from "lucide-react";

interface SchoolClub {
  id: string;
  name: string;
  category: "STEM" | "Humanities" | "Arts & Music" | "Environment" | "Strategy";
  description: string;
  facultyMentor: string;
  meetingSchedule: string;
  room: string;
  activeMembers: number;
  upcomingEvent: string;
  emoji: string;
  isMember: boolean;
}

const INITIAL_CLUBS: SchoolClub[] = [
  {
    id: "club-1",
    name: "Robotics & Hardware Guild",
    category: "STEM",
    description: "Designing Arduino automation rovers, line-following bots, and participating in national FIRST LEGO Leagues.",
    facultyMentor: "Dr. K. Ramanathan (Physics HOD)",
    meetingSchedule: "Tuesdays & Thursdays • 03:30 PM",
    room: "Robotics Innovation Lab (Wing B)",
    activeMembers: 34,
    upcomingEvent: "State Inter-School Rover Challenge (Nov 18)",
    emoji: "🤖",
    isMember: true,
  },
  {
    id: "club-2",
    name: "Model UN & Parliamentary Debate Society",
    category: "Humanities",
    description: "Diplomatic debate, geopolitical crisis simulations, public speaking, and draft resolution writing.",
    facultyMentor: "Mrs. Anjali Sen (English Department)",
    meetingSchedule: "Wednesdays • 03:30 PM",
    room: "Main Lecture Theater 1",
    activeMembers: 48,
    upcomingEvent: "Annual Orbitus Invitational MUN Conference (Dec 02)",
    emoji: "🏛️",
    isMember: false,
  },
  {
    id: "club-3",
    name: "Astronomy & Night Sky Club",
    category: "STEM",
    description: "Telescope celestial tracking, planetary observation nights, astrophotography, and rocket mechanics workshops.",
    facultyMentor: "Mr. David Prakash (Science Faculty)",
    meetingSchedule: "Alternate Fridays • 06:00 PM",
    room: "Rooftop Observatory Dome",
    activeMembers: 28,
    upcomingEvent: "Leonids Meteor Shower Night Watch (Nov 15)",
    emoji: "🔭",
    isMember: true,
  },
  {
    id: "club-4",
    name: "Eco-Green Warriors Society",
    category: "Environment",
    description: "Managing school botanical gardens, solar energy audits, rainwater harvesting monitors, and plastic-free drives.",
    facultyMentor: "Mrs. Gayatri Nair (Social Science)",
    meetingSchedule: "Mondays • 03:30 PM",
    room: "Botanical Greenhouse & Grounds",
    activeMembers: 42,
    upcomingEvent: "Urban Micro-Forest Tree Plantation Drive (Nov 10)",
    emoji: "🌱",
    isMember: false,
  },
  {
    id: "club-5",
    name: "Classical Orchestra & Choir Ensemble",
    category: "Arts & Music",
    description: "Fusion instrumental performances, Hindustani & Western vocal training, and annual choir concerts.",
    facultyMentor: "Mrs. Meenakshi Sundaram",
    meetingSchedule: "Tuesdays & Fridays • 03:30 PM",
    room: "Performing Arts Auditorium",
    activeMembers: 36,
    upcomingEvent: "Winter Inter-School Carol Symphony (Dec 12)",
    emoji: "🎻",
    isMember: false,
  },
  {
    id: "club-6",
    name: "Grandmasters Chess & Logic Circle",
    category: "Strategy",
    description: "Opening repertoire workshops, endgame tactics, blindfold exhibitions, and rated tournament prep.",
    facultyMentor: "Mr. Suresh Kulkarni (Math Department)",
    meetingSchedule: "Thursdays • 03:30 PM",
    room: "Senior Common Room",
    activeMembers: 30,
    upcomingEvent: "District Rapid Chess Championship (Nov 26)",
    emoji: "♟️",
    isMember: false,
  },
];

export default function ClubsPage() {
  const [clubs, setClubs] = useState<SchoolClub[]>(INITIAL_CLUBS);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [joinedToast, setJoinedToast] = useState<string | null>(null);

  const filteredClubs = clubs.filter((c) => {
    const matchesCat = selectedCategory === "All" || c.category === selectedCategory;
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleToggleMembership = (clubId: string) => {
    setClubs((prev) =>
      prev.map((c) => {
        if (c.id === clubId) {
          const willBeMember = !c.isMember;
          if (willBeMember) {
            setJoinedToast(`Welcome to ${c.name}! Meeting details saved to your schedule.`);
            setTimeout(() => setJoinedToast(null), 3500);
          }
          return {
            ...c,
            isMember: willBeMember,
            activeMembers: willBeMember ? c.activeMembers + 1 : c.activeMembers - 1,
          };
        }
        return c;
      })
    );
  };

  const myClubsCount = clubs.filter((c) => c.isMember).length;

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
              Student Life &amp; Passion Projects
            </span>
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl font-light tracking-tight text-white">
            School Clubs &amp; <span className="font-serif italic font-light text-orbitus-gold">Extracurriculars</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400 font-light">
            Join student societies, practice schedules after 3:30 PM, faculty mentors, and inter-school competitions.
          </p>
        </div>

        {/* Member Counter */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-2xl border border-orbitus-gold/30 bg-orbitus-gold/10 px-4 py-2.5 text-xs text-orbitus-gold">
            <Users className="h-4 w-4" />
            <span>My Active Memberships: <strong className="text-white font-mono">{myClubsCount} Clubs</strong></span>
          </div>
        </div>
      </motion.div>

      {/* Success Notification */}
      <AnimatePresence>
        {joinedToast && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-300 flex items-center justify-between shadow-lg"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>{joinedToast}</span>
            </div>
            <button onClick={() => setJoinedToast(null)} className="text-zinc-400 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 hide-scrollbar">
          {["All", "STEM", "Humanities", "Arts & Music", "Environment", "Strategy"].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                selectedCategory === cat
                  ? "bg-orbitus-gold text-black font-bold shadow-sm"
                  : "bg-white/[0.04] text-zinc-400 border border-white/10 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
          <input
            type="text"
            placeholder="Search clubs or mentors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 rounded-full border border-white/10 bg-white/[0.03] pl-9 pr-3 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-orbitus-gold/50"
          />
        </div>
      </div>

      {/* Clubs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredClubs.map((club) => (
          <div
            key={club.id}
            className={`rounded-3xl border p-6 flex flex-col justify-between transition-all hover:scale-[1.01] ${
              club.isMember
                ? "border-orbitus-gold/40 bg-orbitus-gold/[0.03] shadow-[0_15px_35px_rgba(212,175,55,0.12)]"
                : "border-white/[0.08] bg-[#0A0A0E] shadow-[0_15px_35px_rgba(0,0,0,0.5)] hover:border-white/20"
            }`}
          >
            <div>
              {/* Header with Emoji & Category */}
              <div className="flex items-center justify-between mb-4">
                <span className="text-3xl p-2.5 rounded-2xl bg-white/[0.04] border border-white/5">
                  {club.emoji}
                </span>

                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-300">
                  {club.category}
                </span>
              </div>

              <h3 className="text-base font-bold text-white tracking-tight">
                {club.name}
              </h3>

              <p className="mt-2 text-xs text-zinc-300 leading-relaxed font-sans">
                {club.description}
              </p>

              {/* Schedule and Mentor Details */}
              <div className="mt-4 pt-3 border-t border-white/5 space-y-2 text-xs text-zinc-400">
                <div className="flex items-center gap-1.5 font-mono">
                  <Clock className="h-3.5 w-3.5 text-orbitus-gold" />
                  <span>{club.meetingSchedule}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-zinc-500" />
                  <span>{club.room}</span>
                </div>
                <div className="text-[11px] text-zinc-500">
                  Faculty Mentor: <strong className="text-zinc-300 font-medium">{club.facultyMentor}</strong>
                </div>
              </div>

              {/* Next Showcase Event */}
              <div className="mt-3 p-2.5 rounded-xl bg-white/[0.02] border border-white/5 text-[11px] text-zinc-300">
                <div className="flex items-center gap-1 text-orbitus-gold font-semibold mb-0.5">
                  <Trophy className="h-3 w-3" />
                  <span>Upcoming Milestone:</span>
                </div>
                <p className="text-zinc-400">{club.upcomingEvent}</p>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
              <span className="text-[11px] text-zinc-500 font-mono">
                {club.activeMembers} Members
              </span>

              <button
                onClick={() => handleToggleMembership(club.id)}
                className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-all shadow-sm ${
                  club.isMember
                    ? "bg-white/10 text-zinc-300 hover:bg-rose-500/10 hover:text-rose-400 hover:border-rose-500/20 border border-transparent"
                    : "bg-orbitus-gold text-black hover:opacity-90 active:scale-95"
                }`}
              >
                {club.isMember ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Joined</span>
                  </>
                ) : (
                  <>
                    <span>Join Club</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
}
