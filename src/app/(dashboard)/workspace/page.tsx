"use client";

import { motion } from "framer-motion";
import { useCampusStore } from "@/context/CampusContext";
import {
  FileText,
  BookOpen,
  Calendar,
  FileSpreadsheet,
  Bell,
  LayoutGrid,
  ChevronRight,
  Bus,
  CreditCard,
  Users,
  ShieldCheck,
  IndianRupee,
  ClipboardCheck,
  Vault,
} from "lucide-react";
import { useRouter } from "next/navigation";

function ResourceCard({
  icon: Icon,
  title,
  description,
  href,
  delay,
}: {
  icon: any;
  title: string;
  description: string;
  href: string;
  delay: number;
}) {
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
          <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-white/40">
            {description}
          </p>
        </div>
      </div>

      <ChevronRight
        className="h-4 w-4 text-gray-400 dark:text-white/30 transition-transform duration-500 group-hover:translate-x-1 group-hover:text-orbitus-gold"
        strokeWidth={1.5}
      />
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
          Access all your core tools, resources, and institutional modules in one interface.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {role === "teacher" && (
          <>
            <ResourceCard delay={0.1} icon={ClipboardCheck} title="Attendance Register" description="Mark daily roll call" href="/attendance" />
            <ResourceCard delay={0.15} icon={BookOpen} title="Academics & Syllabus" description="Classes and curriculum" href="/academics" />
            <ResourceCard delay={0.2} icon={FileSpreadsheet} title="AI Exam Maker" description="Question papers & quizzes" href="/exam-maker" />
            <ResourceCard delay={0.25} icon={FileText} title="Assignments" description="Publish class tasks" href="/assignments" />
            <ResourceCard delay={0.3} icon={Bell} title="School Circulars" description="Publish notices" href="/notices" />
          </>
        )}

        {role === "student" && (
          <>
            <ResourceCard delay={0.1} icon={BookOpen} title="Study Studio" description="Quizzes and revision" href="/study" />
            <ResourceCard delay={0.15} icon={FileText} title="Assignments" description="Deadlines & homework" href="/assignments" />
            <ResourceCard delay={0.2} icon={Bell} title="Notices" description="School circulars" href="/notices" />
            <ResourceCard delay={0.25} icon={Vault} title="Document Vault" description="Transcripts and passes" href="/vault" />
          </>
        )}

        {role === "parent" && (
          <>
            <ResourceCard delay={0.1} icon={CreditCard} title="Fee Payment" description="UPI settlement & receipts" href="/fees" />
            <ResourceCard delay={0.15} icon={Bus} title="Live Bus Tracker" description="Route map & stops" href="/safety" />
            <ResourceCard delay={0.2} icon={FileText} title="Permission Slips" description="Consent forms" href="/permission-slips" />
            <ResourceCard delay={0.25} icon={Bell} title="School Notices" description="Official circulars" href="/notices" />
          </>
        )}

        {role === "admin" && (
          <>
            <ResourceCard delay={0.1} icon={Users} title="Student Directory" description="Admissions, transfers & CSV import" href="/students" />
            <ResourceCard delay={0.15} icon={IndianRupee} title="Accounting Control Desk" description="Collections, reconciliation & expenses" href="/accounting" />
            <ResourceCard delay={0.2} icon={ShieldCheck} title="Visitor Gate Passes" description="Check-in and gate passes" href="/visitors" />
            <ResourceCard delay={0.25} icon={Calendar} title="Appointments" description="Reception meetings" href="/appointments" />
            <ResourceCard delay={0.3} icon={Bell} title="Notice Broadcaster" description="Publish school alerts" href="/notices" />
            <ResourceCard delay={0.35} icon={ClipboardCheck} title="Attendance & Substitutes" description="Registers & teacher cover" href="/substitutes" />
          </>
        )}

        {(role === "receptionist" || role === "admissions_officer") && (
          <>
            <ResourceCard delay={0.1} icon={Users} title="Student Admissions" description="Register, transfer, withdraw & CSV import" href="/students" />
            {role === "receptionist" && (
              <ResourceCard delay={0.15} icon={ShieldCheck} title="Visitor Passes" description="Check-in & gate passes" href="/visitors" />
            )}
            <ResourceCard delay={0.2} icon={Calendar} title="Appointments" description="Manage desk schedule" href="/appointments" />
            <ResourceCard delay={0.25} icon={Vault} title="Document Vault" description="Collect & issue records" href="/vault" />
          </>
        )}

        {role === "accountant" && (
          <>
            <ResourceCard delay={0.1} icon={IndianRupee} title="Accounting Desk" description="Collections & expenses" href="/accounting" />
            <ResourceCard delay={0.15} icon={CreditCard} title="Fee Invoices" description="Invoice verification" href="/fees" />
            <ResourceCard delay={0.2} icon={FileSpreadsheet} title="Finance Reports" description="Ledger summaries" href="/reports" />
          </>
        )}

        {role === "driver" && (
          <>
            <ResourceCard delay={0.1} icon={Bus} title="Driver Console" description="Live route navigation" href="/driver" />
            <ResourceCard delay={0.15} icon={ShieldCheck} title="Safety & Alerts" description="Emergency & route tools" href="/safety" />
          </>
        )}
      </div>
    </div>
  );
}
