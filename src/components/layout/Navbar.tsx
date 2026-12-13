"use client";

import React, { useState, useEffect } from "react";
import { useCampusStore } from "@/context/CampusContext";
import { ActiveRole } from "@/types";
import { isDevMode } from "@/lib/auth";
import { useRouter, usePathname } from "next/navigation";
import {
  Bus,
  GraduationCap,
  Sparkles,
  User,
  Building2,
  School,
  Search,
  ClipboardCheck,
  IndianRupee,
} from "lucide-react";
import { OrbitusLogo } from "@/components/ui/OrbitusLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { CommandPalette } from "@/components/layout/CommandPalette";

export default function Navbar() {
  const { role, setRole, currentSchool, schools, setSelectedSchool } = useCampusStore();
  const router = useRouter();
  const pathname = usePathname();
  const [isCommandOpen, setIsCommandOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const roles: { id: ActiveRole; label: string; sub: string; icon: React.ComponentType<{ className?: string }> }[] = [
    {
      id: "admin",
      label: "Admin Center",
      sub: "School Leadership",
      icon: Building2,
    },
    {
      id: "teacher",
      label: "Teacher Studio",
      sub: "Quiz & Lessons",
      icon: Sparkles,
    },
    {
      id: "parent",
      label: "Parent Portal",
      sub: "Bus & School Fees",
      icon: User,
    },
    {
      id: "driver",
      label: "Driver Console",
      sub: "Route 14",
      icon: Bus,
    },
    {
      id: "student",
      label: "Student Hub",
      sub: "Schedule & Tasks",
      icon: GraduationCap,
    },
    {
      id: "receptionist",
      label: "Reception Desk",
      sub: "Admissions & Visitors",
      icon: ClipboardCheck,
    },
    {
      id: "accountant",
      label: "Accounts Desk",
      sub: "Fees & Reconciliation",
      icon: IndianRupee,
    },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-white/80 dark:bg-[#070707]/80 border-b border-black/[0.05] dark:border-white/10 shadow-sm backdrop-blur-xl transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Logo & School Selector */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setRole("roles");
                router.push("/");
              }}
              className="flex items-center gap-2.5 text-left group"
              title="Return to Home"
            >
              <OrbitusLogo className="h-9 w-9 rounded-full ring-1 ring-black/10 dark:ring-white/20 transition-transform group-hover:scale-105" />
              <div>
                <span className="font-bold tracking-[0.2em] uppercase text-base text-zinc-950 dark:text-white group-hover:text-[#946E1E] dark:group-hover:text-orbitus-gold transition-colors">
                  Orbitus
                </span>
              </div>
            </button>

            <div className="h-5 w-px bg-zinc-200 dark:bg-white/10 hidden sm:block ml-2" />

            {/* School Tenant Switcher */}
            <div className="flex items-center gap-1.5 bg-zinc-100/80 dark:bg-white/[0.04] px-3 py-1.5 rounded-xl border border-zinc-200/80 dark:border-white/10">
              <School className="w-3.5 h-3.5 text-[#946E1E] dark:text-orbitus-gold shrink-0" />
              <select
                value={currentSchool.id}
                onChange={(e) => setSelectedSchool(e.target.value)}
                className="bg-transparent text-xs font-semibold text-zinc-800 dark:text-zinc-200 border-none p-0 cursor-pointer focus:ring-0 outline-none"
              >
                {schools.map((s) => (
                  <option key={s.id} value={s.id} className="bg-white dark:bg-[#0a0a0a]">
                    {s.name} {s.slug === "mad-school" ? "★ (Test)" : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Dev Mode Role Switcher */}
          {isDevMode() && (
            <div className="hidden lg:flex items-center p-1 bg-zinc-100/80 dark:bg-white/[0.04] rounded-2xl border border-zinc-200/80 dark:border-white/10">
              {roles.map((r) => {
                const Icon = r.icon;
                const isActive = pathname.startsWith('/' + r.id);
                return (
                  <button
                    key={r.id}
                    onClick={() => router.push('/' + r.id)}
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                      isActive
                        ? "bg-white dark:bg-[#141414] text-zinc-950 dark:text-white shadow-sm"
                        : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isActive ? "text-[#946E1E] dark:text-orbitus-gold" : "text-zinc-400"}`} />
                    <span className="leading-none">{r.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Status Indicators & Avatar */}
          <div className="flex items-center gap-3">
            <ThemeToggle />

            {/* Quick Menu / Search Trigger */}
            <button
              onClick={() => setIsCommandOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 text-zinc-600 dark:text-zinc-300 hover:border-orbitus-gold/40 hover:text-zinc-950 dark:hover:text-white transition-all shadow-sm"
              title="Quick Search (⌘K)"
            >
              <Search className="w-3.5 h-3.5 text-zinc-400" />
              <span className="hidden sm:inline">Search menu</span>
              <kbd className="hidden sm:inline-block rounded border border-zinc-200 dark:border-white/10 bg-zinc-100 dark:bg-white/5 px-1 py-0.2 text-[9px] font-mono text-zinc-400">
                ⌘K
              </kbd>
            </button>

            {/* User Avatar */}
            <div className="flex items-center gap-2.5 pl-2 border-l border-zinc-200 dark:border-white/10">
              <div className="w-8 h-8 rounded-full bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 flex items-center justify-center font-bold text-xs shadow-sm ring-1 ring-black/10 dark:ring-white/20">
                AS
              </div>
              <div className="text-left text-xs leading-tight hidden sm:block">
                <span className="font-bold text-zinc-900 dark:text-white block">Aarav S.</span>
                <span className="text-[10px] text-zinc-400 font-medium">Class 9-B</span>
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* Universal Command Palette */}
      <CommandPalette isOpen={isCommandOpen} onClose={() => setIsCommandOpen(false)} />
    </header>
  );
}
