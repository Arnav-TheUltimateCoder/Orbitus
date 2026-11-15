"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, 
  Home, 
  Bot, 
  BookOpen, 
  Calendar, 
  CheckSquare, 
  CreditCard, 
  Bell, 
  Vault, 
  MessageSquare, 
  Users, 
  ShieldAlert, 
  FolderLock, 
  Activity, 
  FileText, 
  Settings, 
  User, 
  ArrowRight, 
  Sparkles, 
  X,
  ExternalLink,
  GraduationCap,
  Utensils,
  FileSpreadsheet,
  Heart,
  UserCheck,
  PackageSearch,
  FileCheck,
  Trophy,
  ShieldCheck,
  Compass
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface MenuItem {
  id: string;
  title: string;
  description: string;
  href: string;
  category: "Core" | "Learning" | "Services" | "Account";
  icon: any;
  keywords: string[];
  badge?: string;
  badgeColor?: string;
}

export const ALL_MENU_ITEMS: MenuItem[] = [
  // Core
  {
    id: "home",
    title: "Home Dashboard",
    description: "Daily overview, timetable, live alerts, and school updates.",
    href: "/dashboard",
    category: "Core",
    icon: Home,
    keywords: ["home", "main", "dashboard", "overview", "schedule", "today"],
  },
  {
    id: "ai",
    title: "OrbAI Studio",
    description: "Ask homework questions, STEM derivations & Google Gemini reasoning.",
    href: "/ai",
    category: "Core",
    icon: Bot,
    keywords: ["ai", "assistant", "gemini", "groq", "tutor", "solve", "math", "help"],
    badge: "Gemini 3.8",
    badgeColor: "bg-orbitus-gold/15 text-orbitus-gold border-orbitus-gold/30",
  },
  {
    id: "study",
    title: "Study Studio",
    description: "Active recall flashcards, practice quizzes, and summary notes.",
    href: "/study",
    category: "Core",
    icon: BookOpen,
    keywords: ["study", "flashcards", "quiz", "homework", "exam", "revision", "learn"],
    badge: "Practice",
    badgeColor: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  },
  {
    id: "vault",
    title: "Digital Vault",
    description: "Secure storage for report cards, certificates, and ID documents.",
    href: "/vault",
    category: "Core",
    icon: Vault,
    keywords: ["vault", "documents", "marksheet", "report card", "certificate", "id"],
    badge: "Encrypted",
    badgeColor: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },

  // Learning
  {
    id: "classes",
    title: "Daily Classes",
    description: "Class timetable, lecture rooms, teachers, and daily periods.",
    href: "/classes",
    category: "Learning",
    icon: Calendar,
    keywords: ["classes", "timetable", "periods", "schedule", "routine", "subject"],
  },
  {
    id: "attendance",
    title: "Attendance Tracker",
    description: "Daily attendance logs, monthly percentage, and check-in times.",
    href: "/attendance",
    category: "Learning",
    icon: CheckSquare,
    keywords: ["attendance", "present", "absent", "leave", "check-in", "calendar"],
    badge: "Live Log",
    badgeColor: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  },
  {
    id: "academics",
    title: "Academics & Syllabus",
    description: "Curriculum guides, chapter progress, and subject textbooks.",
    href: "/academics",
    category: "Learning",
    icon: GraduationCap,
    keywords: ["academics", "syllabus", "curriculum", "books", "chapters", "grades"],
  },
  {
    id: "exam-maker",
    title: "AI Exam & Worksheet Maker",
    description: "Create syllabus-aligned question papers, marking keys & print worksheets.",
    href: "/exam-maker",
    category: "Learning",
    icon: FileSpreadsheet,
    keywords: ["exam", "test", "question paper", "worksheet", "maker", "cbse", "marking scheme"],
    badge: "AI Powered",
    badgeColor: "bg-orbitus-gold/15 text-orbitus-gold border-orbitus-gold/30",
  },
  {
    id: "assignments",
    title: "Homework & Assignments Hub",
    description: "Coursework due dates, digital submissions, teacher feedback & rubric scores.",
    href: "/assignments",
    category: "Learning",
    icon: FileText,
    keywords: ["homework", "assignments", "submission", "tasks", "due date", "turn in"],
    badge: "Deadlines",
    badgeColor: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  },
  {
    id: "chat",
    title: "Messages & Comms",
    description: "Direct messaging with teachers, classmates, and study groups.",
    href: "/chat",
    category: "Learning",
    icon: MessageSquare,
    keywords: ["chat", "messages", "teachers", "dm", "communication", "announcement"],
  },

  // Services
  {
    id: "houses",
    title: "School House Cup & Leaderboard",
    description: "Live points race for Phoenix, Pegasus, Orion & Centaur houses.",
    href: "/houses",
    category: "Services",
    icon: Trophy,
    keywords: ["house", "cup", "points", "merit", "phoenix", "pegasus", "trophy", "leaderboard"],
    badge: "Cup Race",
    badgeColor: "bg-orbitus-gold/15 text-orbitus-gold border-orbitus-gold/30",
  },
  {
    id: "ptm",
    title: "Parent-Teacher Meeting (PTM) Booker",
    description: "Reserve 10-minute private consultation slots with subject teachers.",
    href: "/ptm",
    category: "Services",
    icon: Calendar,
    keywords: ["ptm", "parent", "teacher", "meeting", "consultation", "slots", "appointment"],
    badge: "Slots Open",
    badgeColor: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  {
    id: "clubs",
    title: "School Clubs & Extracurriculars",
    description: "Robotics, Model UN, astronomy, music choir, chess & debate societies.",
    href: "/clubs",
    category: "Services",
    icon: Compass,
    keywords: ["clubs", "robotics", "mun", "debate", "astronomy", "music", "chess", "activities"],
    badge: "Societies",
    badgeColor: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  },
  {
    id: "visitors",
    title: "Visitor & Guest Gate Pass",
    description: "Pre-registered digital gate entry passes with QR check-in for guests.",
    href: "/visitors",
    category: "Services",
    icon: ShieldCheck,
    keywords: ["visitor", "guest", "gate", "pass", "qr", "security", "entry", "check-in"],
    badge: "Gate QR",
    badgeColor: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  },
  {
    id: "canteen",
    title: "Smart Canteen & Meal Wallet",
    description: "Zero-cash meal pre-orders, daily dietary filters, and meal allowance.",
    href: "/canteen",
    category: "Services",
    icon: Utensils,
    keywords: ["canteen", "food", "lunch", "snacks", "wallet", "nutrition", "meal", "diet"],
    badge: "Zero Cash",
    badgeColor: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  {
    id: "infirmary",
    title: "School Health & Clinic Log",
    description: "Sick bay bed status, nurse clinic visits, vitals & parent alerts.",
    href: "/infirmary",
    category: "Services",
    icon: Heart,
    keywords: ["infirmary", "health", "medical", "clinic", "nurse", "doctor", "fever", "sick bay"],
    badge: "Health",
    badgeColor: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  },
  {
    id: "substitutes",
    title: "Substitute Teacher Matcher",
    description: "Instant period cover allocation for absent teachers without timetable clashes.",
    href: "/substitutes",
    category: "Services",
    icon: UserCheck,
    keywords: ["substitute", "cover", "teacher", "absent", "period", "timetable", "schedule"],
    badge: "Timetable",
    badgeColor: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  },
  {
    id: "lost-found",
    title: "Photo Lost & Found Board",
    description: "Visual registry for school blazers, water bottles, calculators & books.",
    href: "/lost-found",
    category: "Services",
    icon: PackageSearch,
    keywords: ["lost", "found", "blazer", "bottle", "belongings", "claim", "locker"],
  },
  {
    id: "permission-slips",
    title: "Digital Permission Slips",
    description: "Field trip consent forms, 1-tap parental electronic signatures & activity fees.",
    href: "/permission-slips",
    category: "Services",
    icon: FileCheck,
    keywords: ["permission", "slip", "field trip", "consent", "excursion", "tour", "parent sign"],
    badge: "Excursions",
    badgeColor: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  },
  {
    id: "fees",
    title: "School Fees & Billing",
    description: "Tuition invoices, online fee payments, receipts & balance dues.",
    href: "/fees",
    category: "Services",
    icon: CreditCard,
    keywords: ["fees", "tuition", "payment", "receipt", "invoice", "dues", "billing"],
    badge: "Payments",
    badgeColor: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  {
    id: "notices",
    title: "School Notices & News",
    description: "Official school bulletins, exam notices, holidays & event circulars.",
    href: "/notices",
    category: "Services",
    icon: Bell,
    keywords: ["notices", "circulars", "news", "announcements", "holidays", "bulletin"],
    badge: "Updates",
    badgeColor: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  },
  {
    id: "safety",
    title: "Bus Tracker & Gate Safety",
    description: "Live school bus route map, arrival estimates, and gate entry logs.",
    href: "/safety",
    category: "Services",
    icon: ShieldAlert,
    keywords: ["safety", "bus", "transport", "route", "gps", "driver", "gate"],
  },
  {
    id: "students",
    title: "Student Directory",
    description: "Roster of student records, class sections, and roll numbers.",
    href: "/students",
    category: "Services",
    icon: Users,
    keywords: ["students", "roster", "directory", "classmates", "roll number"],
  },
  {
    id: "storage",
    title: "Drive & Cloud Storage",
    description: "Upload study files, class worksheets, notes, and homework PDFs.",
    href: "/storage",
    category: "Services",
    icon: FolderLock,
    keywords: ["storage", "drive", "files", "pdf", "worksheets", "upload", "notes"],
  },
  {
    id: "activities",
    title: "School Activities & Clubs",
    description: "Extracurricular clubs, sports tournaments, and upcoming events.",
    href: "/activities",
    category: "Services",
    icon: Activity,
    keywords: ["activities", "clubs", "sports", "events", "music", "competitions"],
  },
  {
    id: "reports",
    title: "Academic Reports & Grades",
    description: "Quarterly report cards, subject score breakdown, and rank trends.",
    href: "/reports",
    category: "Services",
    icon: FileText,
    keywords: ["reports", "grades", "marks", "rank", "percentage", "performance"],
  },

  // Account
  {
    id: "profile",
    title: "My Profile",
    description: "Personal details, student registration, parent contacts, and badge.",
    href: "/profile",
    category: "Account",
    icon: User,
    keywords: ["profile", "account", "me", "avatar", "contact", "student id"],
  },
  {
    id: "settings",
    title: "Settings & Preferences",
    description: "Appearance theme, push notifications, language, and security.",
    href: "/settings",
    category: "Account",
    icon: Settings,
    keywords: ["settings", "preferences", "theme", "dark mode", "notifications", "password"],
  },
  {
    id: "portals",
    title: "Role Switcher & Portals",
    description: "Switch your view between Student, Teacher, Parent, or Admin roles.",
    href: "/portals",
    category: "Account",
    icon: Sparkles,
    keywords: ["portals", "role", "switch", "teacher", "parent", "admin", "student"],
    badge: "Quick Switch",
    badgeColor: "bg-orbitus-gold/15 text-orbitus-gold border-orbitus-gold/30",
  },
];

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Filter items
  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_MENU_ITEMS;

    return ALL_MENU_ITEMS.filter((item) => {
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchDesc = item.description.toLowerCase().includes(q);
      const matchKeywords = item.keywords.some((k) => k.toLowerCase().includes(q));
      return matchTitle || matchDesc || matchKeywords;
    });
  }, [query]);

  const handleSelect = useCallback((href: string) => {
    onClose();
    router.push(href);
  }, [onClose, router]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % filteredItems.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (filteredItems[selectedIndex]) {
          handleSelect(filteredItems[selectedIndex].href);
        }
      } else if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, filteredItems, selectedIndex, handleSelect, onClose]);

  // Group filtered items by category for clean visual hierarchy
  const categories = ["Core", "Learning", "Services", "Account"] as const;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="relative w-full max-w-2xl rounded-3xl border border-white/10 bg-[#0c0c10]/95 shadow-[0_25px_70px_rgba(0,0,0,0.9)] backdrop-blur-2xl overflow-hidden z-10 flex flex-col max-h-[75vh]"
          >
            {/* Top Search Input Bar */}
            <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4 bg-[#101016]">
              <Search className="h-5 w-5 text-orbitus-gold shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                placeholder="Search any page, tool, or action... (e.g. fees, ai, attendance)"
                className="w-full bg-transparent text-sm sm:text-base font-medium text-white placeholder:text-zinc-500 outline-none"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  className="rounded-lg p-1 text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <kbd className="hidden sm:inline-block rounded-lg border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-mono font-bold text-zinc-400">
                ESC
              </kbd>
            </div>

            {/* Items List */}
            <div ref={listRef} className="flex-1 overflow-y-auto p-3 space-y-4 hide-scrollbar">
              {filteredItems.length === 0 ? (
                <div className="py-12 text-center text-zinc-400">
                  <p className="text-sm">No sections found for &ldquo;{query}&rdquo;</p>
                  <p className="text-xs text-zinc-500 mt-1">Try searching for &quot;fees&quot;, &quot;classes&quot;, &quot;ai&quot;, or &quot;study&quot;</p>
                </div>
              ) : (
                categories.map((cat) => {
                  const itemsInCat = filteredItems.filter((i) => i.category === cat);
                  if (itemsInCat.length === 0) return null;

                  return (
                    <div key={cat} className="space-y-1">
                      <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                        {cat === "Core" ? "Primary Hub" : cat === "Learning" ? "Classroom & Study" : cat === "Services" ? "School Services" : "Account & Controls"}
                      </div>

                      {itemsInCat.map((item) => {
                        const globalIndex = filteredItems.findIndex((fi) => fi.id === item.id);
                        const isSelected = globalIndex === selectedIndex;
                        const Icon = item.icon;

                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleSelect(item.href)}
                            onMouseEnter={() => setSelectedIndex(globalIndex)}
                            className={cn(
                              "flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-left transition-all duration-150 border",
                              isSelected
                                ? "border-orbitus-gold/40 bg-orbitus-gold/10 text-white shadow-sm"
                                : "border-transparent bg-white/[0.015] hover:bg-white/[0.04] text-zinc-300"
                            )}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={cn(
                                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors",
                                  isSelected
                                    ? "border-orbitus-gold/40 bg-orbitus-gold/20 text-orbitus-gold"
                                    : "border-white/10 bg-white/5 text-zinc-400"
                                )}
                              >
                                <Icon className="h-4 w-4" />
                              </div>

                              <div className="min-w-0 truncate">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-semibold text-white tracking-tight truncate">
                                    {item.title}
                                  </span>
                                  {item.badge && (
                                    <span
                                      className={cn(
                                        "rounded-full px-2 py-0.2 text-[9px] font-bold uppercase tracking-wide border",
                                        item.badgeColor || "bg-white/10 text-zinc-300 border-white/10"
                                      )}
                                    >
                                      {item.badge}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-zinc-400 truncate mt-0.5 leading-snug">
                                  {item.description}
                                </p>
                              </div>
                            </div>

                            <ArrowRight
                              className={cn(
                                "h-4 w-4 shrink-0 transition-transform duration-200 ml-3",
                                isSelected ? "text-orbitus-gold translate-x-0.5 opacity-100" : "text-zinc-600 opacity-0"
                              )}
                            />
                          </button>
                        );
                      })}
                    </div>
                  );
                })
              )}
            </div>

            {/* Bottom Footer Help */}
            <div className="flex items-center justify-between border-t border-white/5 px-4 py-2.5 bg-[#0a0a0e] text-[11px] text-zinc-500">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <kbd className="rounded border border-white/10 bg-white/5 px-1 py-0.2 text-[9px] font-mono">↑↓</kbd> to navigate
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="rounded border border-white/10 bg-white/5 px-1 py-0.2 text-[9px] font-mono">↵</kbd> to open
                </span>
              </div>
              <span className="text-zinc-400 font-medium">Orbitus Quick Navigator</span>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
