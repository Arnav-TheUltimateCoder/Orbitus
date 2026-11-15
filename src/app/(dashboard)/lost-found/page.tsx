"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  PackageSearch, Plus, Search, CheckCircle2, Clock, MapPin, 
  Tag, Filter, Check, ShieldCheck, X, Camera, ArrowUpRight
} from "lucide-react";

interface LostItem {
  id: string;
  title: string;
  category: "Uniform" | "Stationery" | "Electronics" | "Lunch & Bottles" | "Sports";
  locationFound: string;
  dateFound: string;
  status: "In Office Locker" | "Claim Under Review" | "Returned to Student";
  emoji: string;
  identifyingHint: string;
}

const INITIAL_ITEMS: LostItem[] = [
  {
    id: "lf-201",
    title: "Navy Blue School Woolen Blazer (Size 36)",
    category: "Uniform",
    locationFound: "Assembly Ground Pavilion",
    dateFound: "Oct 19, 2026",
    status: "In Office Locker",
    emoji: "🧥",
    identifyingHint: "School brass crest on breast pocket, white tailor tag inside collar.",
  },
  {
    id: "lf-202",
    title: "Milton Thermosteel 750ml Water Bottle (Matte Grey)",
    category: "Lunch & Bottles",
    locationFound: "Physics Lab 2 (Workbench 4)",
    dateFound: "Oct 20, 2026",
    status: "In Office Locker",
    emoji: "🧴",
    identifyingHint: "Small dent on base rim, yellow silicon loop strap.",
  },
  {
    id: "lf-203",
    title: "Casio Scientific Calculator fx-991CW",
    category: "Electronics",
    locationFound: "Library Silent Study Hall",
    dateFound: "Oct 18, 2026",
    status: "Claim Under Review",
    emoji: "🔢",
    identifyingHint: "Has subtle sticker residue on the sliding back cover.",
  },
  {
    id: "lf-204",
    title: "Hardcover NCERT Mathematics Exemplar Class 10",
    category: "Stationery",
    locationFound: "Bus 14 Express (Seat 12)",
    dateFound: "Oct 17, 2026",
    status: "In Office Locker",
    emoji: "📚",
    identifyingHint: "Brown paper cover with transparent tape along the spine.",
  },
  {
    id: "lf-205",
    title: "Yonex Carbonex Badminton Racket with Full Cover",
    category: "Sports",
    locationFound: "Indoor Badminton Court 1",
    dateFound: "Oct 16, 2026",
    status: "Returned to Student",
    emoji: "🏸",
    identifyingHint: "Neon green grip wrap with orange end-cap tape.",
  },
];

export default function LostFoundPage() {
  const [items, setItems] = useState<LostItem[]>(INITIAL_ITEMS);
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  
  // Claim modal
  const [selectedItemForClaim, setSelectedItemForClaim] = useState<LostItem | null>(null);
  const [claimProof, setClaimProof] = useState("");
  const [claimSuccess, setClaimSuccess] = useState<string | null>(null);

  // New item modal
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<LostItem["category"]>("Uniform");
  const [newLocation, setNewLocation] = useState("");
  const [newHint, setNewHint] = useState("");

  const filteredItems = items.filter((item) => {
    const matchesCat = categoryFilter === "All" || item.category === categoryFilter;
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.locationFound.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemForClaim || !claimProof) return;

    setItems((prev) =>
      prev.map((i) =>
        i.id === selectedItemForClaim.id ? { ...i, status: "Claim Under Review" } : i
      )
    );

    const ticketId = `CLM-${Math.floor(1000 + Math.random() * 9000)}`;
    setClaimSuccess(ticketId);
    setSelectedItemForClaim(null);
    setClaimProof("");
  };

  const handleRegisterFound = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newLocation) return;

    const newItem: LostItem = {
      id: `lf-${Math.floor(200 + Math.random() * 800)}`,
      title: newTitle,
      category: newCategory,
      locationFound: newLocation,
      dateFound: "Today",
      status: "In Office Locker",
      emoji: newCategory === "Uniform" ? "🧥" : newCategory === "Electronics" ? "📱" : newCategory === "Lunch & Bottles" ? "🍱" : newCategory === "Sports" ? "⚽" : "📝",
      identifyingHint: newHint || "Stored at Front Desk Lost & Found Enclave.",
    };

    setItems([newItem, ...items]);
    setIsRegisterModalOpen(false);
    setNewTitle("");
    setNewLocation("");
    setNewHint("");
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
              Student Belongings &amp; Care
            </span>
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl font-light tracking-tight text-white">
            Photo Lost &amp; <span className="font-serif italic font-light text-orbitus-gold">Found Board</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400 font-light">
            Visual lost property registry. Claim missing blazers, bottles, books, and electronics with desk verification.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsRegisterModalOpen(true)}
            className="flex items-center gap-2 rounded-2xl bg-orbitus-gold text-black px-5 py-3 text-xs font-bold uppercase tracking-wider shadow-lg shadow-amber-500/10 hover:opacity-90 active:scale-98 transition-all"
          >
            <Plus className="h-4 w-4" />
            <span>Register Found Item</span>
          </button>
        </div>
      </motion.div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 hide-scrollbar">
          {["All", "Uniform", "Lunch & Bottles", "Electronics", "Stationery", "Sports"].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                categoryFilter === cat
                  ? "bg-orbitus-gold text-black shadow-sm font-bold"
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
            placeholder="Search items or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 rounded-full border border-white/10 bg-white/[0.03] pl-9 pr-3 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-orbitus-gold/50"
          />
        </div>
      </div>

      {/* Claim Success Banner */}
      <AnimatePresence>
        {claimSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-xs text-emerald-300 flex items-center justify-between"
          >
            <div>
              <strong className="block text-sm font-bold text-white mb-0.5">Claim Ticket Generated: {claimSuccess}</strong>
              <span>Please visit the Main Reception Desk during break time with your student ID card to retrieve your item.</span>
            </div>
            <button onClick={() => setClaimSuccess(null)} className="text-zinc-400 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="rounded-3xl border border-white/[0.08] bg-[#0A0A0E] p-6 shadow-[0_15px_35px_rgba(0,0,0,0.5)] flex flex-col justify-between hover:border-orbitus-gold/40 transition-all group"
          >
            <div>
              {/* Item Header with Emoji & Status */}
              <div className="flex items-center justify-between mb-4">
                <span className="text-3xl p-2.5 rounded-2xl bg-white/[0.04] border border-white/5">
                  {item.emoji}
                </span>

                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                    item.status === "In Office Locker"
                      ? "bg-amber-500/10 text-amber-400 border-amber-500/25"
                      : item.status === "Claim Under Review"
                      ? "bg-blue-500/10 text-blue-400 border-blue-500/25"
                      : "bg-emerald-500/10 text-emerald-400 border-emerald-500/25"
                  }`}
                >
                  {item.status}
                </span>
              </div>

              <span className="text-[10px] font-bold uppercase tracking-widest text-orbitus-gold">
                {item.category}
              </span>
              <h3 className="text-sm font-bold text-white tracking-tight mt-1 group-hover:text-orbitus-gold transition-colors">
                {item.title}
              </h3>

              <div className="mt-3 space-y-1.5 text-xs text-zinc-400">
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-zinc-500" />
                  <span>Found at: <strong className="text-zinc-300 font-medium">{item.locationFound}</strong></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-zinc-500" />
                  <span>Date: <strong className="text-zinc-300 font-medium">{item.dateFound}</strong></span>
                </div>
              </div>

              <div className="mt-3 p-3 rounded-xl bg-white/[0.03] border border-white/5 text-[11px] text-zinc-400">
                <span className="font-semibold text-zinc-300 block mb-0.5">Identifying Details:</span>
                <p className="leading-relaxed">{item.identifyingHint}</p>
              </div>
            </div>

            {/* Action Bottom */}
            <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
              <span className="text-[10px] font-mono text-zinc-500">Item #{item.id}</span>

              {item.status === "In Office Locker" ? (
                <button
                  onClick={() => setSelectedItemForClaim(item)}
                  className="flex items-center gap-1.5 rounded-full bg-orbitus-gold text-black px-4 py-1.5 text-xs font-bold uppercase tracking-wider hover:opacity-90 active:scale-95 shadow-sm"
                >
                  <span>This Is Mine</span>
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              ) : (
                <span className="text-[11px] text-zinc-400 font-medium">
                  {item.status === "Claim Under Review" ? "Claim in Progress" : "Claim Closed"}
                </span>
              )}
            </div>

          </div>
        ))}
      </div>

      {/* Claim Modal */}
      <AnimatePresence>
        {selectedItemForClaim && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0c0c10] p-6 shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-orbitus-gold">Claim Verification</span>
                  <h3 className="text-base font-bold text-white mt-0.5">{selectedItemForClaim.title}</h3>
                </div>
                <button onClick={() => setSelectedItemForClaim(null)} className="text-zinc-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleClaimSubmit} className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
                    Describe a Private Identifier / Proof of Ownership
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="e.g. My initials 'AS' are written on the inside tag, or what sticker was on the back cover..."
                    value={claimProof}
                    onChange={(e) => setClaimProof(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs text-white outline-none focus:border-orbitus-gold/50 resize-none"
                  />
                  <p className="text-[10px] text-zinc-500 mt-1">
                    Front office staff will verify this proof before handing over the item.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setSelectedItemForClaim(null)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-orbitus-gold text-black text-xs font-bold uppercase tracking-wider hover:opacity-90"
                  >
                    Submit Claim Request
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Register Found Item Modal */}
      <AnimatePresence>
        {isRegisterModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0c0c10] p-6 shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <h3 className="text-base font-bold text-white">Log Found Belonging</h3>
                <button onClick={() => setIsRegisterModalOpen(false)} className="text-zinc-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleRegisterFound} className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Item Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Black Parker Fountain Pen"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full h-9 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs text-white outline-none focus:border-orbitus-gold/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Category</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as LostItem["category"])}
                      className="w-full h-9 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 text-xs text-white outline-none focus:border-orbitus-gold/50 cursor-pointer"
                    >
                      <option value="Uniform" className="bg-[#0f0f13]">Uniform</option>
                      <option value="Lunch & Bottles" className="bg-[#0f0f13]">Lunch &amp; Bottles</option>
                      <option value="Electronics" className="bg-[#0f0f13]">Electronics</option>
                      <option value="Stationery" className="bg-[#0f0f13]">Stationery</option>
                      <option value="Sports" className="bg-[#0f0f13]">Sports</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Where Found</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Football Bleachers"
                      value={newLocation}
                      onChange={(e) => setNewLocation(e.target.value)}
                      className="w-full h-9 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs text-white outline-none focus:border-orbitus-gold/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Identifying Clues / Description</label>
                  <input
                    type="text"
                    placeholder="e.g. Gold clip, blue ink residue..."
                    value={newHint}
                    onChange={(e) => setNewHint(e.target.value)}
                    className="w-full h-9 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs text-white outline-none focus:border-orbitus-gold/50"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setIsRegisterModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-orbitus-gold text-black text-xs font-bold uppercase tracking-wider hover:opacity-90"
                  >
                    Publish to Board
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
