"use client";

import Link from "next/link";
import { Shield, Lock, Database, Bus, Bot, Smartphone, ArrowRight } from "lucide-react";
import { PublicInfoShell } from "@/components/layout/PublicInfoShell";
import ShinyText from "@/components/react-bits/ShinyText";
import SpotlightCard from "@/components/react-bits/SpotlightCard";

const PRIVACY_SECTIONS = [
  {
    id: "data-we-collect",
    icon: Database,
    title: "1. Information Collected on Behalf of Your School",
    points: [
      "Institutional Identity & Profile Data: Full name, school admission or employee ID, assigned role (Admin, Teacher, Receptionist, Admissions Officer, Accountant, Parent, Student, or Driver), and school tenant membership.",
      "Academic & Operational Records: Period attendance, exam scores, assignment submissions, library loans, clinic/infirmary logs, visitor gate passes, and mid-year enrollment segments managed by your institution.",
      "Authentication & Security Metadata: Encrypted session tokens, login timestamps, device fingerprints, and audit logs used to protect multi-tenant school portals against unauthorized access.",
    ],
  },
  {
    id: "gps-telemetry",
    icon: Bus,
    title: "2. Live Bus GPS & Location Telemetry",
    points: [
      "Driver-Initiated Only: Location coordinates are streamed only while an authorized Transport Driver actively runs a trip route in the Orbitus Driver Console.",
      "Purpose-Bound Visibility: Live coordinates, speed, and proximity alerts (such as 500m stop notifications) are visible exclusively to authorized Parents/Guardians and School Administrators within the same school tenant.",
      "No Background Ad Tracking: Orbitus never uses location data for advertising, profiling, or third-party data brokerage.",
    ],
  },
  {
    id: "payments-upi",
    icon: Lock,
    title: "3. Zero-Fee Bharat UPI & Financial Privacy",
    points: [
      "Direct Settlement: Tuition and school fee payments use dynamic Bharat UPI QR codes and VPA intents that settle directly into your school's designated bank account.",
      "No Sensitive Card Storage: Orbitus does not collect or store credit/debit card numbers, net-banking passwords, or UPI PINs.",
      "Verifiable Receipts: Transaction references and reconciliation statuses are stored strictly for school accounting ledgers and downloadable PDF receipts.",
    ],
  },
  {
    id: "orbai-processing",
    icon: Bot,
    title: "4. OrbAI Studio & Student Data Protection",
    points: [
      "No Ad Targeting or Public Training: Prompts sent to OrbAI Studio (Socratic Tutor and Curriculum Exam Maker) are processed solely to generate educational responses and are never sold or used for third-party advertising.",
      "Minimal PII Principle: Student personally identifiable information (PII) is excluded from AI prompt payloads wherever possible.",
    ],
  },
  {
    id: "mobile-offline",
    icon: Smartphone,
    title: "5. Orbitus Mobile Offline Storage & Encryption",
    points: [
      "Encrypted Local Sessions: Authentication tokens on Orbitus Mobile are protected using Android Keystore AES-GCM encryption.",
      "Offline Outbox Queue: Attendance, notices, and operational updates queued while offline are stored locally in an encrypted-session Room outbox and automatically synchronized with idempotent receipts once connectivity returns.",
    ],
  },
  {
    id: "tenant-isolation",
    icon: Shield,
    title: "6. Multi-Tenant Isolation, Retention & Rights",
    points: [
      "Strict Row-Level Security (RLS): Every school operates as an isolated tenant. Students and parents can only read their own linked records, and staff can only access authorized classes or departments.",
      "Access, Correction & Deletion Requests: Parents, students, and staff may request data corrections, exports, or account deletion through their School Administrator or via the Orbitus Support & Account Requests portal.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <PublicInfoShell activePath="/privacy">
      <section className="max-w-5xl mx-auto px-6 sm:px-8 pt-14 sm:pt-20 pb-20">
        {/* Header */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-600/20 bg-[#FDF8ED] dark:bg-orbitus-gold/10 px-4 py-1.5 text-xs font-semibold tracking-widest uppercase text-[#946E1E] dark:text-orbitus-gold mb-6 shadow-sm">
            <Shield className="h-3.5 w-3.5" />
            <ShinyText text="ORBITUS PRIVACY & CHILD DATA STANDARD" speed={3.2} />
          </div>

          <h1 className="text-4xl sm:text-6xl tracking-tight font-medium text-zinc-950 dark:text-white">
            Privacy{" "}
            <span className="italic font-serif font-light text-[#946E1E] dark:text-orbitus-gold">
              Policy
            </span>
          </h1>
          <p className="mt-5 max-w-2xl mx-auto text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Effective Date: December 13, 2026 • Applies to Orbitus Web (`orbitus.study`) and Orbitus Mobile (Android).
          </p>
        </div>

        {/* Summary Banner */}
        <SpotlightCard className="mb-10 rounded-3xl border border-black/[0.06] dark:border-white/10 bg-white/80 dark:bg-white/[0.03] p-6 sm:p-8 backdrop-blur-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
                Zero Third-Party Ads. School-Owned Data.
              </h2>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                Orbitus acts as a data processor for K-12 institutions. Your school retains full ownership of student, parent, and staff records at all times.
              </p>
            </div>
            <Link
              href="/support"
              className="shrink-0 inline-flex items-center gap-2 rounded-full bg-zinc-950 text-white dark:bg-white dark:text-black px-5 py-2.5 text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-opacity"
            >
              <span>Data &amp; Account Requests</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </SpotlightCard>

        {/* Policy Sections */}
        <div className="space-y-6">
          {PRIVACY_SECTIONS.map((section) => {
            const Icon = section.icon;
            return (
              <section
                key={section.id}
                id={section.id}
                className="rounded-2xl border border-black/[0.06] dark:border-white/10 bg-white/75 dark:bg-[#0B0B10]/80 p-6 sm:p-8 backdrop-blur-xl"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 dark:bg-orbitus-gold/10 text-[#946E1E] dark:text-orbitus-gold">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h2 className="text-lg font-semibold text-zinc-950 dark:text-white">
                    {section.title}
                  </h2>
                </div>
                <ul className="space-y-3 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {section.points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#946E1E] dark:bg-orbitus-gold" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        {/* Contact Strip */}
        <div className="mt-10 rounded-2xl border border-black/[0.06] dark:border-white/10 bg-white/60 dark:bg-white/[0.02] p-6 text-sm text-zinc-600 dark:text-zinc-400 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p>
            Questions about this Privacy Policy or student data governance? Contact{" "}
            <span className="font-medium text-zinc-950 dark:text-white">privacy@orbitus.study</span> or submit a request online.
          </p>
          <div className="flex items-center gap-4 shrink-0 text-xs font-semibold uppercase tracking-wider">
            <Link href="/terms" className="text-[#946E1E] dark:text-orbitus-gold hover:underline">
              Terms of Service
            </Link>
            <Link href="/support" className="text-[#946E1E] dark:text-orbitus-gold hover:underline">
              Support
            </Link>
          </div>
        </div>
      </section>
    </PublicInfoShell>
  );
}
