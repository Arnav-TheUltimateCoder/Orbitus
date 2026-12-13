"use client";

import Link from "next/link";
import { FileText, CheckCircle2, Scale, CreditCard, AlertCircle, ShieldCheck } from "lucide-react";
import { PublicInfoShell } from "@/components/layout/PublicInfoShell";
import ShinyText from "@/components/react-bits/ShinyText";
import SpotlightCard from "@/components/react-bits/SpotlightCard";

const TERMS_SECTIONS = [
  {
    icon: ShieldCheck,
    title: "1. Institutional Scope & Account Eligibility",
    body: [
      "Orbitus is a multi-tenant K-12 campus platform provided to verified educational institutions, their authorized staff (Admins, Teachers, Receptionists, Admissions Officers, Accountants, Drivers), enrolled Students, and registered Parents/Guardians.",
      "Access credentials, school IDs, and role assignments are provisioned and governed by your School Administrator. Unauthorized sharing of passcodes, OTPs, or session tokens is prohibited.",
    ],
  },
  {
    icon: CheckCircle2,
    title: "2. Role-Based Responsibilities & Acceptable Use",
    body: [
      "Users must only access data and workflows authorized for their assigned school role. Attempting to bypass tenant boundaries, scrape records, or impersonate another user or institution is strictly prohibited.",
      "Teachers, Receptionists, and Accountants are responsible for verifying attendance, visitor logs, admissions, and financial entries synced from offline devices.",
    ],
  },
  {
    icon: CreditCard,
    title: "3. Direct Bharat UPI Fee Settlements",
    body: [
      "Orbitus facilitates direct fee settlement between Parents/Students and the School's configured UPI VPA or bank account with 0.0% platform gateway commission.",
      "Orbitus is not a bank or payment aggregator; all fee disputes, refunds, scholarships, and late-fee waivers are governed solely by your School's financial policy and handled by the School Accountant or Administration.",
    ],
  },
  {
    icon: AlertCircle,
    title: "4. OrbAI Studio & Live Bus Telemetry Disclaimers",
    body: [
      "OrbAI Studio (including Socratic tutoring and curriculum exam generation) is an assistive educational tool. Faculty must review generated exam papers, marking keys, and academic outputs prior to official distribution.",
      "Live bus GPS tracking and arrival ETAs depend on mobile device GPS accuracy and cellular network availability along the route, and are provided as operational aids rather than guaranteed arrival times.",
    ],
  },
  {
    icon: Scale,
    title: "5. Service Availability, Suspension & Governing Law",
    body: [
      "We strive for high availability during active school hours, supported by offline-first queueing in Orbitus Mobile for low-connectivity environments.",
      "Accounts may be suspended or revoked by your School Administrator or by Orbitus in the event of security abuse, fraudulent activity, or institutional subscription termination.",
    ],
  },
];

export default function TermsOfServicePage() {
  return (
    <PublicInfoShell activePath="/terms">
      <section className="max-w-5xl mx-auto px-6 sm:px-8 pt-14 sm:pt-20 pb-20">
        {/* Header */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-600/20 bg-[#FDF8ED] dark:bg-orbitus-gold/10 px-4 py-1.5 text-xs font-semibold tracking-widest uppercase text-[#946E1E] dark:text-orbitus-gold mb-6 shadow-sm">
            <FileText className="h-3.5 w-3.5" />
            <ShinyText text="PLATFORM GOVERNANCE & USAGE TERMS" speed={3.2} />
          </div>

          <h1 className="text-4xl sm:text-6xl tracking-tight font-medium text-zinc-950 dark:text-white">
            Terms of{" "}
            <span className="italic font-serif font-light text-[#946E1E] dark:text-orbitus-gold">
              Service
            </span>
          </h1>
          <p className="mt-5 max-w-2xl mx-auto text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Effective Date: December 13, 2026 • Governs access to Orbitus Web (`orbitus.study`), APIs, and Orbitus Mobile.
          </p>
        </div>

        {/* Highlight Card */}
        <SpotlightCard className="mb-10 rounded-3xl border border-black/[0.06] dark:border-white/10 bg-white/80 dark:bg-white/[0.03] p-6 sm:p-8 backdrop-blur-xl">
          <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
            By signing in to Orbitus Web or Orbitus Mobile, you agree to abide by these Terms of Service and your institution&apos;s acceptable use policies. If you are a Parent or Guardian accepting on behalf of a minor student, you confirm your authority to do so.
          </p>
        </SpotlightCard>

        {/* Terms Sections */}
        <div className="space-y-6">
          {TERMS_SECTIONS.map((section) => {
            const Icon = section.icon;
            return (
              <section
                key={section.title}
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
                <div className="space-y-3 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {section.body.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        {/* Related Links */}
        <div className="mt-10 rounded-2xl border border-black/[0.06] dark:border-white/10 bg-white/60 dark:bg-white/[0.02] p-6 text-sm text-zinc-600 dark:text-zinc-400 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p>
            Need help with institutional compliance or account terms? Reach out at{" "}
            <span className="font-medium text-zinc-950 dark:text-white">legal@orbitus.study</span>.
          </p>
          <div className="flex items-center gap-4 shrink-0 text-xs font-semibold uppercase tracking-wider">
            <Link href="/privacy" className="text-[#946E1E] dark:text-orbitus-gold hover:underline">
              Privacy Policy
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
