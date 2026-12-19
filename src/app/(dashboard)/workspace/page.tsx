"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  BookOpenCheck,
  Bot,
  Building2,
  Bus,
  Calendar,
  CheckSquare,
  CreditCard,
  HardDrive,
  GraduationCap,
  Megaphone,
  MessageSquare,
  Pin,
  QrCode,
  Search,
  ShieldAlert,
  Star,
  UserPlus,
  Vault,
} from "lucide-react";
import { useCampusStore } from "@/context/CampusContext";
import {
  ALLORBIT_APPS,
  AllOrbitApp,
  AllOrbitCategory,
} from "@/lib/allorbit/registry";
import { BorderBeam } from "@/components/magicui/border-beam";
import ShinyText from "@/components/react-bits/ShinyText";
import SpotlightCard from "@/components/react-bits/SpotlightCard";
import Magnet from "@/components/react-bits/Magnet";

const ICON_MAP: Record<string, typeof Building2> = {
  Building2,
  BookOpenCheck,
  UserPlus,
  CreditCard,
  HardDrive,
  CheckSquare,
  Calendar,
  GraduationCap,
  Bot,
  Megaphone,
  Bus,
  QrCode,
  ShieldAlert,
};

const CATEGORIES: ("All" | AllOrbitCategory)[] = [
  "All",
  "Core & Governance",
  "Finance & Commerce",
  "Academics & People",
  "Operations & Safety",
  "Productivity & Web",
];

const STUDENT_PARENT_CARDS = [
  {
    title: "OrbAI Studio",
    desc: "Socratic study companion and concept explanations.",
    href: "/ai",
    icon: Bot,
    roles: ["student", "parent"],
  },
  {
    title: "Study Studio",
    desc: "Daily timetable, assignments, and exam preparation.",
    href: "/study",
    icon: BookOpen,
    roles: ["student"],
  },
  {
    title: "Digital Vault",
    desc: "Report cards, circulars, and verified school documents.",
    href: "/vault",
    icon: Vault,
    roles: ["student", "parent"],
  },
  {
    title: "Fee Portal",
    desc: "Zero-fee Bharat UPI tuition payments and PDF receipts.",
    href: "/fees",
    icon: CreditCard,
    roles: ["student", "parent"],
  },
  {
    title: "School Notices",
    desc: "Official bulletins, circular updates, and announcements.",
    href: "/notices",
    icon: Megaphone,
    roles: ["student", "parent"],
  },
  {
    title: "Messages & Comms",
    desc: "Direct teacher and school community communication.",
    href: "/chat",
    icon: MessageSquare,
    roles: ["student", "parent"],
  },
];

export default function WorkspacePage() {
  const { role } = useCampusStore();
  const normalizedRole = (role || "admin").toLowerCase();
  const isStudentOrParent = normalizedRole === "student" || normalizedRole === "parent";
  const isAdmin = normalizedRole === "admin";

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"All" | AllOrbitCategory>("All");
  const [rolePreview, setRolePreview] = useState<string>("self");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [pinned, setPinned] = useState<string[]>([]);
  const [disabledApps, setDisabledApps] = useState<string[]>([]);
  const [depWarning, setDepWarning] = useState<string | null>(null);

  useEffect(() => {
    if (isStudentOrParent) return;
    try {
      const fav = JSON.parse(localStorage.getItem("allorbit_favorites") || "[]");
      const pin = JSON.parse(localStorage.getItem("allorbit_pinned") || "[]");
      const dis = JSON.parse(localStorage.getItem("allorbit_disabled") || "[]");
      if (Array.isArray(fav)) setFavorites(fav);
      if (Array.isArray(pin)) setPinned(pin);
      if (Array.isArray(dis)) setDisabledApps(dis);
    } catch {}

    fetch("/api/allorbit/config")
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (payload?.success && Array.isArray(payload.data?.disabledApps)) {
          setDisabledApps(payload.data.disabledApps);
          try {
            localStorage.setItem("allorbit_disabled", JSON.stringify(payload.data.disabledApps));
          } catch {}
        }
      })
      .catch(() => {});
  }, [isStudentOrParent]);

  const toggleList = (
    key: string,
    id: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const toggleAppEnabled = async (app: AllOrbitApp) => {
    setDepWarning(null);
    const isCurrentlyDisabled = disabledApps.includes(app.id);
    const nextEnabled = isCurrentlyDisabled;
    if (!nextEnabled) {
      const dependents = ALLORBIT_APPS.filter(
        (other) => !disabledApps.includes(other.id) && other.dependencies.includes(app.id)
      );
      if (dependents.length > 0) {
        setDepWarning(
          `Cannot disable ${app.name}: required by ${dependents.map((d) => d.shortName).join(", ")}.`
        );
        return;
      }
    }

    toggleList("allorbit_disabled", app.id, setDisabledApps);

    try {
      const res = await fetch("/api/allorbit/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appId: app.id, isEnabled: nextEnabled }),
      });
      if (!res.ok) {
        const errPayload = await res.json().catch(() => null);
        if (res.status === 409 && errPayload?.error) {
          setDepWarning(errPayload.error);
          toggleList("allorbit_disabled", app.id, setDisabledApps);
        }
      }
    } catch {}
  };

  const effectiveRole = isAdmin && rolePreview !== "self" ? rolePreview : normalizedRole;
  const isEffectiveAdmin = effectiveRole === "admin";

  const visibleApps = useMemo(() => {
    if (isStudentOrParent) return [];
    const q = search.trim().toLowerCase();
    return ALLORBIT_APPS.filter((app) => {
      const roleAllowed = isEffectiveAdmin || app.allowedRoles.includes(effectiveRole);
      if (!roleAllowed) return false;
      if (!isEffectiveAdmin && disabledApps.includes(app.id)) return false;
      if (category !== "All" && app.category !== category) return false;
      if (!q) return true;
      return (
        app.name.toLowerCase().includes(q) ||
        app.description.toLowerCase().includes(q) ||
        app.category.toLowerCase().includes(q)
      );
    }).sort((a, b) => {
      const aPin = pinned.includes(a.id) ? 1 : 0;
      const bPin = pinned.includes(b.id) ? 1 : 0;
      return bPin - aPin;
    });
  }, [isStudentOrParent, effectiveRole, isEffectiveAdmin, disabledApps, category, search, pinned]);

  if (isStudentOrParent) {
    const cards = STUDENT_PARENT_CARDS.filter((c) => c.roles.includes(normalizedRole));
    return (
      <div className="max-w-6xl mx-auto space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="relative rounded-3xl border border-white/[0.08] bg-[#0A0A0E] p-6 sm:p-8 overflow-hidden"
        >
          <BorderBeam duration={10} />
          <div className="inline-flex items-center gap-2 rounded-full border border-orbitus-gold/30 bg-orbitus-gold/10 px-3 py-1 text-[11px] font-mono uppercase tracking-widest text-orbitus-gold mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <ShinyText text={normalizedRole === "parent" ? "Parent Workspace" : "Student Workspace"} speed={3} />
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-white">
            Quick{" "}
            <span className="italic font-serif font-light text-orbitus-gold">Tools</span>
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Access your daily academics, notices, documents, and fee receipts in one place.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
              >
                <SpotlightCard className="h-full rounded-2xl border border-white/[0.08] bg-[#0A0A0E] p-5 flex flex-col justify-between hover:border-orbitus-gold/40 transition-all">
                  <Link href={card.href} className="group flex flex-col justify-between h-full">
                    <div>
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#111116] text-orbitus-gold mb-4 group-hover:scale-105 transition-transform">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h2 className="text-base font-semibold text-white">{card.title}</h2>
                      <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">{card.desc}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs font-semibold text-orbitus-gold">
                      <span>Open</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </Link>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Doppelrand Animated Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative rounded-[2rem] border border-[#E6DEC8] dark:border-white/[0.08] bg-[#EFE8D8]/60 dark:bg-white/[0.02] p-2 backdrop-blur-3xl shadow-sm dark:shadow-[0_20px_50px_rgba(0,0,0,0.6)]"
      >
        <BorderBeam duration={10} />
        <div className="rounded-[calc(2rem-0.5rem)] border border-[#EAE2D0] dark:border-white/[0.06] bg-[#FFFDF8] dark:bg-[#0A0A0E] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-700/25 dark:border-orbitus-gold/30 bg-[#F4EAD2] dark:bg-orbitus-gold/10 px-3 py-1 text-[11px] font-mono uppercase tracking-widest text-[#7A520E] dark:text-orbitus-gold mb-3">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              <span className="font-semibold">Orbitus Unified Workspace</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-950 dark:text-white">
              Staff{" "}
              <span className="italic font-serif font-light text-[#946E1E] dark:text-orbitus-gold">
                Workspace
              </span>
            </h1>
            <p className="mt-2 text-sm text-[#44403C] dark:text-zinc-400 max-w-2xl">
              Launch your role-authorized institutional tools—powered by single-tenant RLS and unified identity.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-mono text-[#44403C] dark:text-zinc-400">
              <span className="rounded-full border border-black/10 dark:border-white/10 bg-zinc-50 dark:bg-[#050507] px-3 py-1">
                Active Role: <strong className="text-[#946E1E] dark:text-orbitus-gold uppercase">{effectiveRole}</strong>
              </span>
              <span className="rounded-full border border-black/10 dark:border-white/10 bg-zinc-50 dark:bg-[#050507] px-3 py-1">
                {visibleApps.length} Live Tools
              </span>
              {isAdmin && (
                <select
                  value={rolePreview}
                  onChange={(e) => setRolePreview(e.target.value)}
                  aria-label="Preview Workspace by Staff Role"
                  className="rounded-full border border-black/10 dark:border-white/10 bg-zinc-50 dark:bg-[#050507] px-3 py-1 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-[#946E1E] dark:focus:border-orbitus-gold/50"
                >
                  <option value="self">Role View: Admin (All)</option>
                  <option value="teacher">Role View: Teacher</option>
                  <option value="accountant">Role View: Accountant</option>
                  <option value="receptionist">Role View: Receptionist</option>
                  <option value="admissions_officer">Role View: Admissions Officer</option>
                  <option value="driver">Role View: Driver</option>
                </select>
              )}
            </div>
          </div>

          <div className="w-full lg:w-80 relative">
            <Search className="h-4 w-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search workspace tools..."
              className="w-full rounded-full border border-black/10 dark:border-white/10 bg-zinc-50 dark:bg-[#050507] pl-10 pr-4 py-2.5 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#946E1E] dark:focus:border-orbitus-gold/50 transition-colors"
            />
          </div>
        </div>
      </motion.div>

      {/* Animated Category Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className="relative rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide transition-colors active:scale-95"
            >
              {active && (
                <motion.span
                  layoutId="workspaceCategoryPill"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-[#1C1917] dark:bg-white"
                />
              )}
              <span className={`relative z-10 ${active ? "text-[#FFFDF8] dark:text-black" : "text-[#57534E] dark:text-zinc-400 hover:text-[#1C1917] dark:hover:text-white"}`}>
                {cat}
              </span>
            </button>
          );
        })}
      </div>

      {depWarning && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-300"
        >
          {depWarning}
        </motion.div>
      )}

      {/* Animated Spotlight App Grid */}
      <motion.div layout className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout">
          {visibleApps.map((app, idx) => {
            const Icon = ICON_MAP[app.iconName] || Building2;
            const isFav = favorites.includes(app.id);
            const isPinned = pinned.includes(app.id);
            const isDisabled = disabledApps.includes(app.id);

            return (
              <motion.div
                key={app.id}
                layout
                initial={{ opacity: 0, scale: 0.96, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.25) }}
              >
                <SpotlightCard
                  className={`h-full rounded-2xl border border-[#E6DEC8] dark:border-white/[0.08] bg-[#FFFDF8] dark:bg-[#0A0A0E] p-5 flex flex-col justify-between transition-all ${
                    isDisabled ? "opacity-50" : "hover:border-[#8C6214]/40 dark:hover:border-orbitus-gold/30"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-black/[0.06] dark:border-white/10 bg-zinc-50 dark:bg-[#111116] text-[#946E1E] dark:text-orbitus-gold">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <h2 className="text-base font-semibold text-zinc-950 dark:text-white">{app.name}</h2>
                          <span className="text-[11px] text-zinc-500">{app.category}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleList("allorbit_pinned", app.id, setPinned)}
                          title="Pin tool"
                          className={`p-1.5 rounded-lg transition-colors active:scale-90 ${
                            isPinned ? "text-orbitus-gold bg-orbitus-gold/10" : "text-zinc-500 hover:text-white"
                          }`}
                        >
                          <Pin className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleList("allorbit_favorites", app.id, setFavorites)}
                          title="Favorite tool"
                          className={`p-1.5 rounded-lg transition-colors active:scale-90 ${
                            isFav ? "text-amber-400 bg-amber-400/10" : "text-zinc-500 hover:text-white"
                          }`}
                        >
                          <Star className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="mt-3 text-xs text-[#57534E] dark:text-zinc-400 leading-relaxed">{app.description}</p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-[#E6DEC8] dark:border-white/[0.06] flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-mono">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold">Live</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => toggleAppEnabled(app)}
                          className="rounded-full border border-[#D6CCBA] dark:border-white/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 hover:text-[#1C1917] dark:hover:text-white active:scale-95 transition-all"
                        >
                          {isDisabled ? "Enable" : "Disable"}
                        </button>
                      )}
                      {!isDisabled && (
                        <Magnet magnetStrength={0.2}>
                          <Link
                            href={app.href}
                            className="inline-flex items-center gap-1 rounded-full bg-[#1C1917] text-[#FFFDF8] dark:bg-white dark:text-black px-3 py-1 text-[11px] font-bold uppercase tracking-wider hover:opacity-90 active:scale-95 transition-all"
                          >
                            <span>Open</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </Link>
                        </Magnet>
                      )}
                    </div>
                  </div>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
