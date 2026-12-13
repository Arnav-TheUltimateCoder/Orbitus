"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isDevMode } from "@/lib/auth";
import { OrbitusLogo } from "@/components/ui/OrbitusLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { 
  Shield, BookOpen, Users, GraduationCap, ArrowUpRight, 
  CheckCircle2, Sparkles, Bus, CreditCard, Bell, FileText,
  Calendar, Lock, Laptop, ChevronRight, Zap, Download, ClipboardCheck, IndianRupee
} from "lucide-react";
import SmoothScroll from "@/components/landing/SmoothScroll";
import ShinyText from "@/components/react-bits/ShinyText";
import Magnet from "@/components/react-bits/Magnet";
import SpotlightCard from "@/components/react-bits/SpotlightCard";

const PORTALS = [
  {
    id: "admin",
    name: "School Leadership & Admins",
    badge: "Principal & Office",
    icon: Shield,
    heroTitle: "Total Visibility Over School Life",
    summary: "A unified command hub for principals, board trustees, and administrative officers. Monitor attendance, finances, staff schedules, and communications in real time.",
    features: [
      {
        title: "Multi-Branch School Registry",
        desc: "Manage multiple school buildings and branches with complete data isolation and instant tenant switching."
      },
      {
        title: "Zero-Fee Tuition Settlement",
        desc: "Automated UPI reconciliation. Funds deposit directly to your verified bank account with zero gateway fee deductions."
      },
      {
        title: "Priority School Circulars",
        desc: "Broadcast official school notices, weather advisories, and urgent bulletins via push notifications, SMS, and web in one click."
      },
      {
        title: "Role-Based Access Control",
        desc: "Granular permissions for academic coordinators, department heads, accountants, and front-desk safety officers."
      }
    ],
    metric: { value: "100%", label: "Direct Settlement" },
    cta: "Launch Admin Demo"
  },
  {
    id: "teacher",
    name: "Teachers & Faculty Studio",
    badge: "Classroom First",
    icon: BookOpen,
    heroTitle: "Focus on Teaching, Not Bureaucracy",
    summary: "Eliminate repetitive administrative busywork. Mark classroom presence in one tap, generate custom quizzes, and calculate CBSE & ICSE marksheets effortlessly.",
    features: [
      {
        title: "1-Tap Class Attendance",
        desc: "Mark roll calls in under 15 seconds from your phone, laptop, or tablet. Offline caching ensures zero interruptions."
      },
      {
        title: "Curriculum & Quiz Studio",
        desc: "Generate curriculum-aligned practice sets, question papers, and daily homework assignments in seconds."
      },
      {
        title: "Automated Gradebook Calculation",
        desc: "Instant conversion of raw test marks to CBSE, ICSE, and IB grading scales with automatic weighted averages."
      },
      {
        title: "Direct Guardian Communications",
        desc: "Send targeted progress updates and homework reminders to parents without revealing personal phone numbers."
      }
    ],
    metric: { value: "8+ hrs", label: "Saved Weekly" },
    cta: "Launch Teacher Demo"
  },
  {
    id: "parent",
    name: "Parents & Guardians Portal",
    badge: "Family Peace of Mind",
    icon: Users,
    heroTitle: "Peace of Mind, Every School Day",
    summary: "Stay connected with your child's academic journey and safety. Track the school bus live on a map, pay term fees with UPI, and receive instant circulars.",
    features: [
      {
        title: "Live School Bus GPS Tracking",
        desc: "Watch your child's bus navigate its route in real time. Receive smart alerts when the bus is 5 minutes from your pickup stop."
      },
      {
        title: "Zero-Fee UPI Tuition Payments",
        desc: "Pay school fees with zero transaction surcharge via PhonePe, Google Pay, or Paytm. Download verified tax receipts instantly."
      },
      {
        title: "Secure Gate Exit Passcode",
        desc: "Dynamic pick-up passcodes guarantee that primary school children are released only to verified guardians."
      },
      {
        title: "Daily Attendance & Notices",
        desc: "Receive instant push alerts whenever your ward enters or departs school grounds, along with official circulars."
      }
    ],
    metric: { value: "Real-time", label: "Live Bus Updates" },
    cta: "Launch Parent Demo"
  },
  {
    id: "receptionist",
    name: "Reception & Admissions Desk",
    badge: "Front Desk",
    icon: ClipboardCheck,
    heroTitle: "Fast, Secure Front-Desk Operations",
    summary: "Register students, create visitor passes, schedule appointments, and manage document handoffs from one reception workspace.",
    features: [
      { title: "Student Admission Entry", desc: "Capture student and guardian details, generate admission numbers, and route records for approval." },
      { title: "Digital Visitor Passes", desc: "Pre-register guests and vendors, issue QR gate passes, and track check-in and check-out times." },
      { title: "Appointment Scheduling", desc: "Schedule admissions and parent meetings with staff, dates, times, and arrival status." },
      { title: "Document Collection Desk", desc: "Track transfer certificates, application papers, receipts, and document handoffs." }
    ],
    metric: { value: "One Desk", label: "Admissions & Visitors" },
    cta: "Launch Reception Demo"
  },
  {
    id: "accountant",
    name: "Accounts & Finance Office",
    badge: "Finance",
    icon: IndianRupee,
    heroTitle: "Clear Fees, Expenses, and Reconciliation",
    summary: "Collect fees, generate receipts, reconcile payments, submit expenses, and monitor daily finance summaries.",
    features: [
      { title: "Fee Collection", desc: "Record UPI, cash, and bank-transfer collections against students and admission numbers." },
      { title: "Bank Reconciliation", desc: "Review settlements and mark collections as collected or pending." },
      { title: "Expense Entry", desc: "Submit office and school expenses for approval with category, amount, and date." },
      { title: "Finance Reports", desc: "View collected totals, outstanding payments, and approved expenses." }
    ],
    metric: { value: "Daily", label: "Finance Visibility" },
    cta: "Launch Accounts Demo"
  },
  {
    id: "student",
    name: "Students & Learners Hub",
    badge: "Student Success",
    icon: GraduationCap,
    heroTitle: "Your Complete Academic Companion",
    summary: "Never miss a test, assignment, or school event. Access daily class schedules, study materials, verified report cards, and digital student passes.",
    features: [
      {
        title: "Daily Timetable & Period Tracker",
        desc: "Interactive schedule showing today's subjects, classroom assignments, teacher names, and lab sessions."
      },
      {
        title: "Verified Document Vault",
        desc: "Official grade transcripts, admit cards, and competition certificates stored securely and accessible offline."
      },
      {
        title: "Offline Study Bundles",
        desc: "Download lesson summaries, practice problems, and study guides for uninterrupted revision without Wi-Fi."
      },
      {
        title: "Digital Gate & Identity Badge",
        desc: "Universal student badge with QR verification for library book checkout, school bus boarding, and gate access."
      }
    ],
    metric: { value: "Offline", label: "Vault Documents" },
    cta: "Launch Student Demo"
  }
];

export default function PortalsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("admin");
  const selectedPortal = PORTALS.find(p => p.id === activeTab) || PORTALS[0];
  const ActiveIcon = selectedPortal.icon;

  const devSandbox = isDevMode();

  const handleLaunchDemo = (role: string) => {
    if (!devSandbox) {
      router.push("/auth/login");
      return;
    }
    document.cookie = `orbitus_demo_role=${role}; path=/; max-age=86400; SameSite=Lax`;
    localStorage.setItem("orbitus_mock_role", role);
    router.push("/dashboard");
  };

  return (
    <SmoothScroll>
      <main className="overflow-x-hidden w-full max-w-full min-h-[100dvh] bg-[#FAFBFD] dark:bg-orbitus-dark text-zinc-950 dark:text-white transition-colors duration-500 font-sans relative selection:bg-orbitus-gold selection:text-white">
        
        {/* Ambient Radial Background Aura */}
        <div className="pointer-events-none fixed -top-[20%] left-1/2 -translate-x-1/2 w-[900px] h-[900px] rounded-full bg-amber-500/[0.07] dark:bg-orbitus-gold/[0.04] blur-[140px]" />
        <div className="pointer-events-none fixed bottom-0 right-0 w-[600px] h-[600px] rounded-full bg-emerald-500/[0.03] dark:bg-emerald-500/[0.02] blur-[120px]" />

        {/* Spatial Grid */}
        <div 
          className="pointer-events-none fixed inset-0 opacity-[0.03] dark:opacity-[0.04]"
          style={{
            backgroundImage: `linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)`,
            backgroundSize: '4rem 4rem',
            maskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, black 30%, transparent 100%)',
            WebkitMaskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, black 30%, transparent 100%)'
          }}
        />

        {/* Floating Island Navigation */}
        <header className="sticky top-0 z-50 px-4 sm:px-6 pt-4 pb-2">
          <nav className="max-w-6xl mx-auto flex items-center justify-between rounded-full border border-black/[0.06] dark:border-white/10 bg-white/75 dark:bg-[#070707]/80 px-4 sm:px-6 py-3 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none">
            <Link href="/" className="flex items-center gap-3 group">
              <OrbitusLogo className="h-8 w-8 rounded-full shadow-sm ring-1 ring-black/10 dark:ring-white/20 transition-transform group-hover:scale-105" />
              <span className="text-sm font-bold tracking-[0.2em] uppercase text-zinc-950 dark:text-white">Orbitus</span>
            </Link>

            <div className="hidden md:flex items-center gap-8 text-xs font-semibold tracking-wider uppercase text-zinc-600 dark:text-zinc-400">
              <Link href="/#features" className="hover:text-zinc-950 dark:hover:text-white transition-colors">Features</Link>
              <Link href="/portals" className="text-[#946E1E] dark:text-orbitus-gold font-bold">Portals</Link>
              <Link href="/safety" className="hover:text-zinc-950 dark:hover:text-white transition-colors">Safety</Link>
              <Link href="/apps" className="hover:text-zinc-950 dark:hover:text-white transition-colors flex items-center gap-1.5">
                <Download className="h-3 w-3 text-[#946E1E] dark:text-orbitus-gold" strokeWidth={2} /> Apps
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <ThemeToggle />
              <Link
                href="/auth/login"
                className="hidden sm:inline-block text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white px-3 py-1.5 transition-colors"
              >
                Sign In
              </Link>
              <Magnet magnetStrength={0.25}>
                <Link
                  href="/register"
                  className="flex items-center gap-2 rounded-full border border-black/10 dark:border-white/20 bg-zinc-950 text-white dark:bg-white dark:text-black px-4 py-2 text-xs font-bold uppercase tracking-wider hover:opacity-90 active:scale-95 transition-all shadow-sm"
                >
                  <span>Register</span>
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </Magnet>
            </div>
          </nav>
        </header>

        {/* Hero Section */}
        <section className="relative z-10 max-w-6xl mx-auto px-6 sm:px-8 pt-16 sm:pt-24 pb-16 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-600/20 bg-[#FDF8ED] dark:bg-orbitus-gold/10 px-4 py-1.5 text-xs font-semibold tracking-widest uppercase text-[#946E1E] dark:text-orbitus-gold mb-8 shadow-sm">
            <Sparkles className="h-3.5 w-3.5" />
            <ShinyText text="ROLE-BASED SCHOOL WORKSPACES" speed={3.2} />
          </div>

          <h1 className="max-w-5xl mx-auto text-5xl sm:text-7xl md:text-8xl tracking-tighter leading-[0.93] font-medium text-zinc-950 dark:text-white">
            Four Dedicated Portals. <br />
            <span className="italic font-serif font-light text-[#946E1E] dark:text-orbitus-gold">
              One Connected School.
            </span>
          </h1>

          <p className="mt-8 max-w-2xl mx-auto text-base sm:text-lg md:text-xl text-zinc-600 dark:text-zinc-400 font-normal leading-relaxed">
            Every user in your school community receives a tailored, distraction-free environment engineered precisely for their daily workflows.
          </p>

          {/* Interactive Role Navigation Bar */}
          <div className="mt-12 flex justify-center overflow-x-auto hide-scrollbar pb-2">
            <div className="flex items-center gap-2 p-1.5 rounded-full border border-black/[0.06] dark:border-white/10 bg-white/70 dark:bg-white/[0.02] backdrop-blur-xl shadow-sm">
              {PORTALS.map((portal) => {
                const isSelected = activeTab === portal.id;
                const RoleIcon = portal.icon;
                return (
                  <button
                    key={portal.id}
                    onClick={() => setActiveTab(portal.id)}
                    className={`flex items-center gap-2.5 px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                      isSelected
                        ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-sm"
                        : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                    }`}
                  >
                    <RoleIcon className="h-3.5 w-3.5" strokeWidth={isSelected ? 2 : 1.5} />
                    <span>{portal.badge}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Selected Portal Deep-Dive (Doppelrand Architecture) */}
        <section className="relative z-10 max-w-6xl mx-auto px-6 sm:px-8 pb-28">
          <div className="rounded-[2.5rem] border border-black/[0.06] dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] p-2 backdrop-blur-3xl shadow-sm">
            <div className="rounded-[calc(2.5rem-0.5rem)] border border-black/[0.04] dark:border-white/5 bg-white dark:bg-[#080808] p-8 sm:p-12 lg:p-16 shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]">
              
              {/* Header inside Slab */}
              <div className="flex flex-col md:flex-row md:items-center justify-between pb-10 border-b border-zinc-100 dark:border-white/5 gap-6">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-[#FDF8ED] dark:bg-orbitus-gold/10 border border-amber-600/20 px-3.5 py-1 text-xs font-bold text-[#946E1E] dark:text-orbitus-gold mb-3">
                    <ActiveIcon className="h-4 w-4" />
                    <span>{selectedPortal.badge}</span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                    {selectedPortal.name}
                  </h2>
                  <p className="mt-2 text-base text-zinc-500 dark:text-zinc-400 max-w-2xl leading-relaxed">
                    {selectedPortal.summary}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/80 dark:border-white/10 text-center min-w-[130px]">
                    <div className="text-3xl font-mono font-bold text-zinc-950 dark:text-white">
                      {selectedPortal.metric.value}
                    </div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mt-1">
                      {selectedPortal.metric.label}
                    </div>
                  </div>

                  <Magnet magnetStrength={0.25}>
                    <button
                      onClick={() => handleLaunchDemo(selectedPortal.id)}
                      className="group flex items-center gap-3 rounded-full bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 pl-6 pr-2 py-3 text-xs font-bold uppercase tracking-wider hover:opacity-90 active:scale-95 transition-all shadow-md whitespace-nowrap"
                    >
                      <span>{devSandbox ? selectedPortal.cta : "Sign In to Portal"}</span>
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-zinc-950 dark:bg-black dark:text-white transition-transform group-hover:rotate-45">
                        <ArrowUpRight className="h-4 w-4" />
                      </div>
                    </button>
                  </Magnet>
                </div>
              </div>

              {/* 4 Feature Cards in 2x2 Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-10">
                {selectedPortal.features.map((feat, idx) => (
                  <div
                    key={idx}
                    className="p-6 rounded-2xl border border-zinc-200/80 dark:border-white/10 bg-zinc-50/50 dark:bg-white/[0.02] flex flex-col justify-between hover:bg-zinc-100/60 dark:hover:bg-white/[0.04] transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <div className="h-7 w-7 rounded-lg bg-amber-500/10 text-[#946E1E] dark:text-orbitus-gold border border-amber-500/20 flex items-center justify-center font-bold text-xs">
                          0{idx + 1}
                        </div>
                        <h3 className="text-base font-semibold text-zinc-950 dark:text-white">
                          {feat.title}
                        </h3>
                      </div>
                      <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {feat.desc}
                      </p>
                    </div>

                    <div className="mt-6 pt-3 border-t border-zinc-200/60 dark:border-white/5 flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Built-in &amp; Active</span>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </div>
        </section>

        {/* All Four Portals at a Glance */}
        <section className="relative z-10 max-w-6xl mx-auto px-6 sm:px-8 py-20 border-t border-black/[0.06] dark:border-white/10">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-zinc-950 dark:text-white">
              {devSandbox ? "Instant 1-Tap Demo Access" : "Role-Dedicated School Portals"}
            </h2>
            <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
              {devSandbox
                ? "Test any portal right now in your browser without entering passwords or creating an account."
                : "Sign in with your assigned school account to open your dedicated portal."}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PORTALS.map((p) => {
              const Icon = p.icon;
              return (
                <SpotlightCard key={p.id} className="flex flex-col justify-between">
                  <div>
                    <div className="h-12 w-12 rounded-2xl bg-amber-500/10 text-[#946E1E] dark:text-orbitus-gold border border-amber-500/20 flex items-center justify-center mb-6">
                      <Icon className="h-6 w-6" strokeWidth={1.5} />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
                      {p.badge}
                    </span>
                    <h3 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                      {p.name}
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed">
                      {p.heroTitle}
                    </p>
                  </div>

                  <div className="mt-8 pt-4 border-t border-zinc-100 dark:border-white/5">
                    <button
                      onClick={() => handleLaunchDemo(p.id)}
                      className="w-full flex items-center justify-between rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 px-4 py-2.5 text-xs font-bold uppercase tracking-wider hover:opacity-90 active:scale-[0.98] transition-all shadow-sm"
                    >
                      <span>{devSandbox ? `Try ${p.badge}` : `Sign In (${p.badge})`}</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        </section>

        {/* High-Impact CTA */}
        <section className="relative z-10 max-w-6xl mx-auto px-6 sm:px-8 py-20 text-center">
          <div className="rounded-[2.5rem] border border-black/[0.06] dark:border-white/10 bg-gradient-to-b from-white to-zinc-50 dark:from-[#0d0d0d] dark:to-[#050505] p-12 sm:p-20 shadow-sm relative overflow-hidden">
            <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-amber-500/10 dark:bg-orbitus-gold/10 blur-[100px]" />
            
            <div className="relative z-10 max-w-2xl mx-auto space-y-6">
              <h2 className="text-3xl sm:text-5xl font-medium tracking-tight text-zinc-950 dark:text-white">
                Equip your school with Orbitus today.
              </h2>
              <p className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Setup takes under 10 minutes. Zero contracts, zero hardware installation costs, and direct WhatsApp support.
              </p>
              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Magnet magnetStrength={0.25}>
                  <Link
                    href="/register"
                    className="px-8 py-4 rounded-full bg-zinc-950 text-white dark:bg-white dark:text-black font-bold text-xs uppercase tracking-wider hover:opacity-90 active:scale-95 transition-all shadow-md"
                  >
                    Register Your School
                  </Link>
                </Magnet>
                <Link
                  href="/auth/login"
                  className="px-8 py-4 rounded-full border border-black/10 dark:border-white/20 bg-transparent text-zinc-900 dark:text-white font-bold text-xs uppercase tracking-wider hover:bg-black/5 dark:hover:bg-white/5 transition-all"
                >
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="relative z-10 max-w-6xl mx-auto px-6 sm:px-8 py-12 border-t border-black/[0.06] dark:border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 gap-6">
          <div className="flex items-center gap-3">
            <OrbitusLogo className="h-6 w-6 rounded-full shadow-sm" />
            <div className="flex items-center gap-2">
              <span className="font-semibold text-zinc-900 dark:text-white">Orbitus</span>
              <span>• Modern School Platform</span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/" className="hover:text-zinc-900 dark:hover:text-white transition-colors">Home</Link>
            <Link href="/portals" className="hover:text-zinc-900 dark:hover:text-white transition-colors text-zinc-900 dark:text-white font-semibold">Portals</Link>
            <Link href="/safety" className="hover:text-zinc-900 dark:hover:text-white transition-colors">Safety</Link>
            <Link href="/apps" className="hover:text-zinc-900 dark:hover:text-white transition-colors">Apps</Link>
            <Link href="/auth/login" className="hover:text-zinc-900 dark:hover:text-white transition-colors">Sign In</Link>
          </div>
        </footer>

      </main>
    </SmoothScroll>
  );
}
