"use client";

import { motion } from "framer-motion";
import { useCampusStore } from "@/context/CampusContext";
import { FileText, BookOpen, Calendar, FileSpreadsheet, Bell, LayoutGrid, ChevronRight, Bus, CreditCard } from "lucide-react";
import { useRouter } from "next/navigation";

function ResourceCard({ icon: Icon, title, description, href, delay }: { icon: any, title: string, description: string, href: string, delay: number }) {
  const router = useRouter();
  
  return (
    <motion.button
      onClick={() => router.push(href)}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.21, 0.47, 0.32, 0.98] }}
      className="group relative flex w-full items-center justify-between overflow-hidden rounded-[1.5rem] border border-gray-200 dark:border-white/5 bg-gray-50/50 dark:bg-[#0a0a0a]/50 p-6 text-left transition-all duration-500 hover:-translate-y-1 hover:border-orbitus-gold/30 hover:shadow-[0_0_20px_-5px_rgba(212,175,55,0.15)]"
    >
      <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-orbitus-gold/10 blur-[40px] opacity-0 transition-opacity duration-500 group-hover:opacity-100 pointer-events-none" />
      
      <div className="flex items-center gap-5">
        <div className="flex h-12 w-12 items-center justify-center rounded-[1rem] border border-gray-200 dark:border-white/10 bg-white dark:bg-[#050505] transition-colors duration-500 group-hover:border-orbitus-gold/30 group-hover:text-orbitus-gold">
          <Icon className="h-5 w-5 text-gray-500 dark:text-white/50 group-hover:text-orbitus-gold" strokeWidth={1.5} />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{title}</h3>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-white/40">{description}</p>
        </div>
      </div>
      
      <ChevronRight className="h-4 w-4 text-gray-400 dark:text-white/30 transition-transform duration-500 group-hover:translate-x-1 group-hover:text-orbitus-gold" strokeWidth={1.5} />
    </motion.button>
  );
}

export default function WorkspacePage() {
  const { role } = useCampusStore();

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
          <span className="text-[11px] font-bold uppercase tracking-widest text-orbitus-gold">Central Hub</span>
        </div>
        <h1 className="text-4xl font-normal tracking-tighter text-gray-900 md:text-5xl lg:text-6xl dark:text-white flex items-center gap-4">
          Orbitus <span className="text-orbitus-gold italic font-light">Workspace</span>
          <LayoutGrid className="h-10 w-10 text-orbitus-gold" strokeWidth={1} />
        </h1>
        <p className="max-w-xl text-lg text-gray-500 dark:text-white/60 font-light mt-4">
          Access all your core tools, resources, and institutional modules in one minimal interface.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {role === 'teacher' && (
          <>
            <ResourceCard delay={0.1} icon={FileText} title="Syllabus Progress" description="Track curriculum" href="/beta/syllabus" />
            <ResourceCard delay={0.2} icon={BookOpen} title="Study Broadcaster" description="Send Assignments" href="/study" />
            <ResourceCard delay={0.3} icon={Calendar} title="Master Timetable" description="Manage schedules" href="/beta/timetable" />
            <ResourceCard delay={0.4} icon={FileSpreadsheet} title="Assessment Engine" description="Grade & Edit Tests" href="/beta/assessments" />
            <ResourceCard delay={0.5} icon={Bell} title="Campus Events" description="View calendar" href="/beta/events" />
          </>
        )}
        
        {role === 'student' && (
          <>
            <ResourceCard delay={0.1} icon={Calendar} title="Timetable" description="Daily schedule" href="/beta/timetable" />
            <ResourceCard delay={0.2} icon={Bell} title="Notices" description="School updates" href="/beta/notices" />
            <ResourceCard delay={0.3} icon={FileSpreadsheet} title="Report Cards" description="View grades" href="/beta/reports" />
          </>
        )}

        {role === 'parent' && (
          <>
            <ResourceCard delay={0.1} icon={Calendar} title="Timetable" description="Ward schedule" href="/beta/timetable" />
            <ResourceCard delay={0.2} icon={CreditCard} title="Fee Portal" description="Manage payments" href="/beta/fees" />
            <ResourceCard delay={0.3} icon={Bus} title="Live Transport" description="Bus tracking" href="/beta/transport" />
            <ResourceCard delay={0.4} icon={Bell} title="Campus Notices" description="School updates" href="/beta/notices" />
          </>
        )}

        {role === 'admin' && (
          <>
            <ResourceCard delay={0.1} icon={CreditCard} title="Finance Hub" description="Global payments" href="/beta/finance" />
            <ResourceCard delay={0.2} icon={Bell} title="Notice Broadcaster" description="Send alerts" href="/beta/notices" />
            <ResourceCard delay={0.3} icon={Calendar} title="Event Special" description="Manage events" href="/beta/events" />
          </>
        )}
      </div>
    </div>
  );
}
