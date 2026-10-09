"use client";

import { useCampusStore } from "@/context/CampusContext";
import { 
  Bus, MapPin, Search, Calendar, ChevronRight, Zap, BookOpen, Shield, GraduationCap, 
  ClipboardCheck, CreditCard, Bot, FileText, Bell, PenTool, Store, UserPlus, 
  HelpCircle, MessageSquare, Briefcase, FileSpreadsheet, AlertTriangle
} from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import { motion } from "framer-motion";

function PremiumCard({ children, className = "", delay = 0 }: { children: React.ReactNode, className?: string, delay?: number }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: delay, ease: [0.21, 0.47, 0.32, 0.98] }}
      className={`group relative rounded-[2rem] border border-black/[0.04] dark:border-white/5 bg-white/90 dark:bg-[#0a0a0a]/50 p-6 sm:p-8 transition-transform duration-700 ease-out hover:dark:border-white/10 backdrop-blur-3xl shadow-[0_12px_32px_-8px_rgba(0,0,0,0.03)] dark:shadow-none ${className}`}
    >
      <div className="pointer-events-none absolute -top-24 -right-24 h-48 w-48 rounded-full bg-orbitus-gold/5 blur-[80px] transition-opacity duration-500 group-hover:opacity-100 opacity-0" />
      {children}
    </motion.div>
  );
}

function BentoActionCard({ icon: Icon, label, description, href = "/dashboard", className = "", highlight = false, delay = 0 }: { icon: any, label: string, description: string, href?: string, className?: string, highlight?: boolean, delay?: number }) {
  const router = useRouter();
  
  return (
    <motion.button 
      onClick={() => router.push(href)}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: delay, ease: [0.21, 0.47, 0.32, 0.98] }}
      className={`group relative w-full flex flex-col justify-between overflow-hidden rounded-[1.5rem] border p-6 text-left transition-all duration-700 ease-out hover:scale-[1.03] active:scale-[0.98] ${
      highlight 
        ? "border-amber-500/30 dark:border-orbitus-gold/30 bg-[#FDF8ED]/70 dark:bg-orbitus-gold/[0.03] shadow-[0_0_20px_-5px_rgba(212,175,55,0.15)]" 
        : "border-black/[0.04] dark:border-white/5 bg-white/80 dark:bg-transparent hover:bg-zinc-50 dark:hover:bg-white/[0.04] shadow-[0_2px_8px_rgba(0,0,0,0.02)] dark:shadow-none"
    } ${className}`}>
      
      {highlight && (
         <span className="hidden md:block absolute -right-[4px] top-1/2 -translate-y-1/2 h-[6px] w-[6px] rounded-full bg-[#946E1E] dark:bg-orbitus-gold shadow-[0_0_8px_rgba(212,175,55,1)]" />
      )}

      {/* Glow Effect */}
      <div className={`absolute -right-8 -top-8 h-32 w-32 rounded-full blur-[40px] transition-opacity duration-500 ${
        highlight ? "bg-amber-500/15 dark:bg-orbitus-gold/20 opacity-0 group-hover:opacity-100" : "bg-zinc-950/5 dark:bg-white/10 opacity-0 group-hover:opacity-100"
      }`} />
      
      <div className={`mb-6 inline-flex h-[42px] w-[42px] items-center justify-center rounded-[1rem] border transition-colors duration-500 ${
        highlight ? "border-amber-500/25 dark:border-orbitus-gold/30 bg-[#FDF8ED] dark:bg-[#050505]" : "border-black/[0.05] dark:border-white/10 bg-zinc-50 dark:bg-[#050505]"
      }`}>
        <Icon strokeWidth={highlight ? 1.5 : 1} className={`h-5 w-5 ${highlight ? "text-[#946E1E] dark:text-orbitus-gold" : "text-zinc-600 dark:text-white/60 group-hover:text-zinc-900 dark:group-hover:text-white"}`} />
      </div>
      
      <div className="relative z-10 mt-auto flex w-full items-end justify-between">
        <div>
          <h3 className={`text-base font-medium tracking-tight ${highlight ? "text-zinc-950 dark:text-white" : "text-zinc-800 dark:text-white/90"}`}>
            {label}
          </h3>
          <p className={`mt-1.5 text-[11px] font-semibold tracking-wider uppercase ${highlight ? "text-amber-800 dark:text-orbitus-gold/70" : "text-zinc-400 dark:text-white/50"}`}>
            {description}
          </p>
        </div>
        <div className={`flex h-8 w-8 items-center justify-center rounded-full transition-transform duration-500 group-hover:translate-x-1 ${
          highlight ? "text-[#946E1E] dark:text-orbitus-gold" : "text-zinc-400 dark:text-white/50"
        }`}>
          <ChevronRight strokeWidth={1.5} className="h-4 w-4" />
        </div>
      </div>
    </motion.button>
  );
}

export default function DashboardPage() {
  const { role } = useCampusStore();
  const [mounted, setMounted] = useState(false);
  const [nextClass, setNextClass] = useState<any>(null);
  const [attendance, setAttendance] = useState<number>(94);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    async function loadData() {
      try {
        const supabase = createBrowserClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        );
        
        const { data: subjectData } = await supabase.from('subjects').select('name').limit(1);
        if (subjectData && subjectData.length > 0) {
          setNextClass({
            name: subjectData[0].name,
            time: "10:45 AM",
            room: "Lab 3"
          });
        }
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
      } finally {
        setLoadingStats(false);
      }
    }

    loadData();
  }, [mounted]);

  if (!mounted) return null;

  const quickActionsMap = {
    student: [
      { icon: BookOpen, label: "Study Studio", description: "3 pending tasks", highlight: true, span: "col-span-2", href: "/study" },
      { icon: Calendar, label: "Timetable", description: "Next: Physics", highlight: false, span: "col-span-1", href: "/beta/timetable" },
      { icon: MessageSquare, label: "Teacher DM", description: "Ask a doubt", highlight: false, span: "col-span-1", href: "/chat" },
      { icon: Bell, label: "Notices", description: "School Updates", highlight: false, span: "col-span-2", href: "/beta/notices" },
    ],
    teacher: [
      { icon: ClipboardCheck, label: "1-Tap Attendance", description: "Class 9B pending", highlight: true, span: "col-span-2", href: "/beta/attendance" },
      { icon: FileText, label: "Syllabus Progress", description: "Update track", highlight: false, span: "col-span-2", href: "/beta/syllabus" },
      { icon: BookOpen, label: "Study Broadcaster", description: "Send DPPs", highlight: false, span: "col-span-1", href: "/study" },
      { icon: AlertTriangle, label: "Emergencies", description: "Quick SOS", highlight: false, span: "col-span-1", href: "/beta/emergencies" },
    ],
    parent: [
      { icon: CreditCard, label: "Fee Payment", description: "Q3 Due Soon", highlight: true, span: "col-span-2", href: "/beta/fees" },
      { icon: MapPin, label: "Live Bus Tracker", description: "Route 14 Active", highlight: false, span: "col-span-2", href: "/beta/transport" },
      { icon: Shield, label: "Gate Pass", description: "Smart Visitor Entry", highlight: false, span: "col-span-1", href: "/beta/gatepass" },
      { icon: Store, label: "Shop", description: "Uniforms & Books", highlight: false, span: "col-span-1", href: "/beta/shop" },
    ],
    admin: [
      { icon: UserPlus, label: "Add Student", description: "Enrollment Portal", highlight: true, span: "col-span-2", href: "/beta/enrollment" },
      { icon: CreditCard, label: "Payment History", description: "View logs", highlight: false, span: "col-span-1", href: "/beta/finance" },
      { icon: Bell, label: "Update Notice", description: "Broadcast", highlight: false, span: "col-span-1", href: "/beta/notices" },
      { icon: Calendar, label: "Event Special", description: "Manage Calendar", highlight: false, span: "col-span-2", href: "/beta/events" },
    ]
  };

  const actionsToRender = quickActionsMap[role as keyof typeof quickActionsMap] || quickActionsMap.student;

  return (
    <div className="mx-auto max-w-7xl pt-4 space-y-12 pb-24">
      {/* Dynamic Greeting */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] }}
        className="flex flex-col gap-4"
      >
        <h1 className="text-4xl font-normal tracking-tighter text-gray-900 dark:text-white md:text-5xl lg:text-6xl leading-[0.9]">
          Welcome back, <br className="md:hidden" />
          <span className="text-orbitus-gold italic pr-4 font-light">
            {role === "parent" ? "Parent" : role === "student" ? "Student" : role.charAt(0).toUpperCase() + role.slice(1)}.
          </span>
        </h1>
        <p className="max-w-xl text-lg text-gray-500 dark:text-white/60 font-light mt-4">
          Your daily school overview is ready.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                {/* Main Stats / Overview (Spans 7 cols) */}
        <PremiumCard className="xl:col-span-7" delay={0.1}>
          <div className="flex items-center justify-between border-b border-gray-100 dark:border-white/10 pb-6 mb-6">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-gray-900 dark:text-white/80 flex items-center gap-3">
              <Zap strokeWidth={1.5} className="h-4 w-4 text-orbitus-gold" />
              {role === 'admin' ? 'Campus Overview' : role === 'teacher' ? 'Teaching Overview' : 'Daily Overview'}
            </h2>
          </div>
          
          <div className="mt-8 grid grid-cols-2 gap-8 md:grid-cols-3">
            {role === 'student' && (
              <>
                <div>
                  <p className="text-[11px] font-bold tracking-widest uppercase text-gray-400 dark:text-white/50">Attendance</p>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-5xl font-light tracking-tighter text-gray-900 dark:text-white">{loadingStats ? "--" : attendance}</span>
                    <span className="text-xl font-light text-gray-400 dark:text-orbitus-gold/70">%</span>
                  </div>
                </div>
                <div className="col-span-2 md:col-span-2">
                  <p className="text-[11px] font-bold tracking-widest uppercase text-gray-400 dark:text-white/50">Next Class</p>
                  <div className="mt-4 flex flex-col gap-1">
                    {loadingStats ? (
                      <div className="h-8 w-32 bg-gray-200 dark:bg-white/10 animate-pulse rounded-md" />
                    ) : nextClass ? (
                      <>
                        <span className="text-2xl font-light tracking-tight text-gray-900 dark:text-white">{nextClass.name}</span>
                        <span className="text-xs text-gray-500 dark:text-orbitus-gold/70 tracking-wider uppercase font-semibold mt-1">{nextClass.time} &mdash; {nextClass.room}</span>
                      </>
                    ) : (
                      <span className="text-2xl font-light tracking-tighter text-gray-400 dark:text-white/30">No Classes</span>
                    )}
                  </div>
                </div>
              </>
            )}

            {role === 'teacher' && (
              <>
                <div>
                  <p className="text-[11px] font-bold tracking-widest uppercase text-gray-400 dark:text-white/50">Classes Today</p>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-5xl font-light tracking-tighter text-gray-900 dark:text-white">4</span>
                    <span className="text-xl font-light text-gray-400 dark:text-orbitus-gold/70">/5</span>
                  </div>
                </div>
                <div className="col-span-2 md:col-span-2">
                  <p className="text-[11px] font-bold tracking-widest uppercase text-gray-400 dark:text-white/50">Pending Grading</p>
                  <div className="mt-4 flex flex-col gap-1">
                    <span className="text-2xl font-light tracking-tight text-gray-900 dark:text-white">Physics Midterm</span>
                    <span className="text-xs text-red-500 tracking-wider uppercase font-semibold mt-1">32 scripts remaining</span>
                  </div>
                </div>
              </>
            )}

            {role === 'admin' && (
              <>
                <div>
                  <p className="text-[11px] font-bold tracking-widest uppercase text-gray-400 dark:text-white/50">Campus Strength</p>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-5xl font-light tracking-tighter text-gray-900 dark:text-white">87</span>
                    <span className="text-xl font-light text-gray-400 dark:text-orbitus-gold/70">%</span>
                  </div>
                </div>
                <div className="col-span-2 md:col-span-2">
                  <p className="text-[11px] font-bold tracking-widest uppercase text-gray-400 dark:text-white/50">Active Alerts</p>
                  <div className="mt-4 flex flex-col gap-1">
                    <span className="text-2xl font-light tracking-tight text-gray-900 dark:text-white">Bus 4 Delayed</span>
                    <span className="text-xs text-orbitus-gold tracking-wider uppercase font-semibold mt-1">Traffic on Route 7</span>
                  </div>
                </div>
              </>
            )}

            {role === 'parent' && (
              <>
                <div>
                  <p className="text-[11px] font-bold tracking-widest uppercase text-gray-400 dark:text-white/50">Ward's Avg</p>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-5xl font-light tracking-tighter text-gray-900 dark:text-white">A-</span>
                  </div>
                </div>
                <div className="col-span-2 md:col-span-2">
                  <p className="text-[11px] font-bold tracking-widest uppercase text-gray-400 dark:text-white/50">Next Fee Due</p>
                  <div className="mt-4 flex flex-col gap-1">
                    <span className="text-2xl font-light tracking-tight text-gray-900 dark:text-white">$450.00</span>
                    <span className="text-xs text-gray-500 dark:text-orbitus-gold/70 tracking-wider uppercase font-semibold mt-1">Due in 14 Days</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </PremiumCard>

        {/* Quick Access Bento Grid (Spans 5 cols) */}
        <PremiumCard className="xl:col-span-5" delay={0.2}>
          <div className="flex items-center justify-between border-b border-gray-100 dark:border-white/10 pb-6 mb-6">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-gray-900 dark:text-white/80 flex items-center gap-3">
              <Shield strokeWidth={1.5} className="h-4 w-4 text-orbitus-gold" />
              Quick Access
            </h2>
          </div>
          
          <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-6">
            {actionsToRender.map((action, idx) => (
              <BentoActionCard
                key={idx}
                icon={action.icon}
                label={action.label}
                description={action.description}
                highlight={action.highlight}
                href={action.href}
                className={action.span}
                delay={0.4 + (idx * 0.1)}
              />
            ))}
          </div>
        </PremiumCard>

      </div>
    </div>
  );
}




