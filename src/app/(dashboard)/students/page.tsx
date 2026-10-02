"use client";

import { motion } from "framer-motion";
import { useCampusStore } from "@/context/CampusContext";
import { Users, CheckSquare, AlertTriangle, ChevronRight, UserPlus, FileText } from "lucide-react";
import { useRouter } from "next/navigation";

function StudentActionCard({ icon: Icon, title, description, href, delay, critical = false }: { icon: any, title: string, description: string, href: string, delay: number, critical?: boolean }) {
  const router = useRouter();
  
  return (
    <motion.button
      onClick={() => router.push(href)}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.21, 0.47, 0.32, 0.98] }}
      className={`group relative flex w-full items-center justify-between overflow-hidden rounded-[1.5rem] border p-6 text-left transition-all duration-500 hover:-translate-y-1 ${
        critical 
          ? "border-red-500/20 bg-red-500/5 hover:border-red-500/40 hover:shadow-[0_0_20px_-5px_rgba(239,68,68,0.2)]" 
          : "border-gray-200 dark:border-white/5 bg-gray-50/50 dark:bg-[#0a0a0a]/50 hover:border-orbitus-gold/30 hover:shadow-[0_0_20px_-5px_rgba(212,175,55,0.15)]"
      }`}
    >
      <div className={`absolute -right-12 -top-12 h-32 w-32 rounded-full blur-[40px] opacity-0 transition-opacity duration-500 group-hover:opacity-100 pointer-events-none ${critical ? "bg-red-500/20" : "bg-orbitus-gold/10"}`} />
      
      <div className="flex items-center gap-5">
        <div className={`flex h-12 w-12 items-center justify-center rounded-[1rem] border transition-colors duration-500 ${
          critical 
            ? "border-red-500/30 bg-red-500/10 text-red-500 group-hover:border-red-500/50" 
            : "border-gray-200 dark:border-white/10 bg-white dark:bg-[#050505] text-gray-500 dark:text-white/50 group-hover:border-orbitus-gold/30 group-hover:text-orbitus-gold"
        }`}>
          <Icon className="h-5 w-5" strokeWidth={1.5} />
        </div>
        <div>
          <h3 className={`text-sm font-semibold ${critical ? "text-red-500" : "text-gray-900 dark:text-white"}`}>{title}</h3>
          <p className={`mt-1 text-[10px] font-bold uppercase tracking-widest ${critical ? "text-red-500/70" : "text-gray-500 dark:text-white/40"}`}>{description}</p>
        </div>
      </div>
      
      <ChevronRight className={`h-4 w-4 transition-transform duration-500 group-hover:translate-x-1 ${critical ? "text-red-500/50 group-hover:text-red-500" : "text-gray-400 dark:text-white/30 group-hover:text-orbitus-gold"}`} strokeWidth={1.5} />
    </motion.button>
  );
}

export default function StudentsPage() {
  const { role } = useCampusStore();

  if (role === 'student' || role === 'parent') {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <p className="text-white/50">Restricted access.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-12 pb-24 pt-4">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] }}
        className="flex flex-col gap-4"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-3 w-3 rounded-full bg-orbitus-gold animate-pulse shadow-[0_0_10px_rgba(212,175,55,0.8)]"></span>
          <span className="text-[11px] font-bold uppercase tracking-widest text-orbitus-gold">Classroom Ops</span>
        </div>
        <h1 className="text-4xl font-normal tracking-tighter text-gray-900 md:text-5xl lg:text-6xl dark:text-white flex items-center gap-4">
          Student <span className="text-orbitus-gold italic font-light">Management</span>
          <Users className="h-10 w-10 text-orbitus-gold" strokeWidth={1} />
        </h1>
        <p className="max-w-xl text-lg text-gray-500 dark:text-white/60 font-light mt-4">
          Direct action portal for handling attendance, academic records, and critical emergencies.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <StudentActionCard delay={0.1} icon={CheckSquare} title="1-Tap Attendance" description="Mark class presence" href="/beta/attendance" />
        <StudentActionCard delay={0.2} icon={FileText} title="Student Records" description="View profiles" href="/beta/records" />
        {role === 'admin' && (
          <StudentActionCard delay={0.3} icon={UserPlus} title="Enrollment Portal" description="Add new students" href="/beta/enrollment" />
        )}
        <StudentActionCard delay={0.4} icon={AlertTriangle} title="Declare Emergency" description="Trigger Campus SOS" href="/beta/emergencies" critical={true} />
      </div>
    </div>
  );
}
