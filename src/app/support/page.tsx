"use client";

import { useState } from "react";
import Link from "next/link";
import {
  HelpCircle,
  KeyRound,
  Trash2,
  Download,
  Building2,
  CheckCircle2,
  Send,
  Mail,
  ShieldAlert,
} from "lucide-react";
import { PublicInfoShell } from "@/components/layout/PublicInfoShell";
import ShinyText from "@/components/react-bits/ShinyText";
import SpotlightCard from "@/components/react-bits/SpotlightCard";

type RequestType =
  | "account_deletion"
  | "data_export"
  | "access_recovery"
  | "school_onboarding"
  | "technical_support";

const REQUEST_OPTIONS: { id: RequestType; label: string; desc: string; icon: typeof HelpCircle }[] = [
  {
    id: "access_recovery",
    label: "Passcode / Login Recovery",
    desc: "Locked out of Student, Parent, Staff, or Driver portal",
    icon: KeyRound,
  },
  {
    id: "account_deletion",
    label: "Account Deletion Request",
    desc: "Request removal of personal account or mobile session data",
    icon: Trash2,
  },
  {
    id: "data_export",
    label: "Data Access / Export",
    desc: "Request a copy of linked student or guardian records",
    icon: Download,
  },
  {
    id: "school_onboarding",
    label: "School Onboarding & Admin Help",
    desc: "Tenant setup, subdomain activation, or bulk student import",
    icon: Building2,
  },
  {
    id: "technical_support",
    label: "Bug / Offline Sync Issue",
    desc: "Report an issue on Orbitus Web or Orbitus Mobile",
    icon: ShieldAlert,
  },
];

export default function SupportAndAccountRequestsPage() {
  const [requestType, setRequestType] = useState<RequestType>("access_recovery");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [role, setRole] = useState("Parent / Guardian");
  const [details, setDetails] = useState("");
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectedOption = REQUEST_OPTIONS.find((opt) => opt.id === requestType) ?? REQUEST_OPTIONS[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !email.trim() || !details.trim()) {
      setError("Please fill in your name, email address, and request details.");
      return;
    }

    const generatedId = `ORB-${Date.now().toString().slice(-6)}`;
    setTicketId(generatedId);
  };

  const mailtoHref = `mailto:support@orbitus.study?subject=${encodeURIComponent(
    `[${selectedOption.label}] ${schoolName || "Orbitus Request"}`
  )}&body=${encodeURIComponent(
    `Name: ${fullName}\nEmail: ${email}\nRole: ${role}\nSchool: ${schoolName}\nRequest Type: ${selectedOption.label}\n\nDetails:\n${details}`
  )}`;

  return (
    <PublicInfoShell activePath="/support">
      <section className="max-w-5xl mx-auto px-6 sm:px-8 pt-14 sm:pt-20 pb-20">
        {/* Header */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-600/20 bg-[#FDF8ED] dark:bg-orbitus-gold/10 px-4 py-1.5 text-xs font-semibold tracking-widest uppercase text-[#946E1E] dark:text-orbitus-gold mb-6 shadow-sm">
            <HelpCircle className="h-3.5 w-3.5" />
            <ShinyText text="ORBITUS CARE & ACCOUNT GOVERNANCE" speed={3.2} />
          </div>

          <h1 className="text-4xl sm:text-6xl tracking-tight font-medium text-zinc-950 dark:text-white">
            Support &amp;{" "}
            <span className="italic font-serif font-light text-[#946E1E] dark:text-orbitus-gold">
              Account Requests
            </span>
          </h1>
          <p className="mt-5 max-w-2xl mx-auto text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Submit an account deletion, data export, login recovery, or technical support request for Orbitus Web and Orbitus Mobile.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Request Categories & Quick Guidance */}
          <div className="lg:col-span-5 space-y-4">
            <SpotlightCard className="rounded-2xl border border-black/[0.06] dark:border-white/10 bg-white/80 dark:bg-white/[0.03] p-6 backdrop-blur-xl">
              <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-950 dark:text-white mb-4">
                Select Request Type
              </h2>
              <div className="space-y-2.5">
                {REQUEST_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  const active = requestType === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        setRequestType(option.id);
                        setTicketId(null);
                      }}
                      className={`w-full text-left rounded-xl border p-3.5 transition-all flex items-start gap-3 ${
                        active
                          ? "border-[#946E1E] dark:border-orbitus-gold bg-[#FDF8ED] dark:bg-orbitus-gold/10"
                          : "border-black/[0.06] dark:border-white/10 hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 mt-0.5 shrink-0 ${
                          active ? "text-[#946E1E] dark:text-orbitus-gold" : "text-zinc-500 dark:text-zinc-400"
                        }`}
                      />
                      <div>
                        <div className="text-sm font-semibold text-zinc-950 dark:text-white">
                          {option.label}
                        </div>
                        <div className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                          {option.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </SpotlightCard>

            <div className="rounded-2xl border border-black/[0.06] dark:border-white/10 bg-white/70 dark:bg-[#0B0B10]/80 p-6 text-xs text-zinc-600 dark:text-zinc-400 space-y-2.5 leading-relaxed">
              <p className="font-semibold text-zinc-950 dark:text-white text-sm">
                School-Managed Accounts Notice
              </p>
              <p>
                For Student, Parent, and Faculty accounts, institutional academic records are governed by your School Administrator. Account deletion or role changes are verified with your school before permanent removal.
              </p>
              <p>
                Direct Support Email:{" "}
                <span className="font-medium text-zinc-950 dark:text-white">support@orbitus.study</span>
              </p>
            </div>
          </div>

          {/* Right Column: Interactive Request Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-black/[0.06] dark:border-white/10 bg-white/85 dark:bg-[#0B0B10]/90 p-6 sm:p-8 backdrop-blur-xl shadow-sm">
              {ticketId ? (
                <div className="py-8 text-center space-y-5">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <div>
                    <p className="text-xs font-mono uppercase tracking-widest text-[#946E1E] dark:text-orbitus-gold">
                      Reference {ticketId}
                    </p>
                    <h3 className="mt-2 text-2xl font-semibold text-zinc-950 dark:text-white">
                      Request Prepared
                    </h3>
                    <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 max-w-md mx-auto">
                      Your <span className="font-medium text-zinc-900 dark:text-white">{selectedOption.label}</span> request has been logged locally. Click below to send it directly to Orbitus Support via email, or share reference <span className="font-mono">{ticketId}</span> with your School Admin.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                    <a
                      href={mailtoHref}
                      className="inline-flex items-center gap-2 rounded-full bg-zinc-950 text-white dark:bg-white dark:text-black px-6 py-3 text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-opacity"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>Send via Email App</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setTicketId(null);
                        setDetails("");
                      }}
                      className="inline-flex items-center gap-2 rounded-full border border-black/10 dark:border-white/15 px-5 py-3 text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    >
                      Submit Another Request
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <h2 className="text-lg font-semibold text-zinc-950 dark:text-white">
                      {selectedOption.label}
                    </h2>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                      {selectedOption.desc}
                    </p>
                  </div>

                  {error && (
                    <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-600 dark:text-red-400">
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Dr. Kavita Rao"
                        className="w-full rounded-xl border border-black/10 dark:border-white/15 bg-white dark:bg-black/40 px-4 py-2.5 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#946E1E]/40 dark:focus:ring-orbitus-gold/40"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5">
                        Registered Email *
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@school.edu"
                        className="w-full rounded-xl border border-black/10 dark:border-white/15 bg-white dark:bg-black/40 px-4 py-2.5 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#946E1E]/40 dark:focus:ring-orbitus-gold/40"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5">
                        School / Institution
                      </label>
                      <input
                        type="text"
                        value={schoolName}
                        onChange={(e) => setSchoolName(e.target.value)}
                        placeholder="St. Xavier's Model Academy"
                        className="w-full rounded-xl border border-black/10 dark:border-white/15 bg-white dark:bg-black/40 px-4 py-2.5 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#946E1E]/40 dark:focus:ring-orbitus-gold/40"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5">
                        Portal Role
                      </label>
                      <select
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="w-full rounded-xl border border-black/10 dark:border-white/15 bg-white dark:bg-[#0D0D14] px-4 py-2.5 text-sm text-zinc-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#946E1E]/40 dark:focus:ring-orbitus-gold/40"
                      >
                        <option>School Admin</option>
                        <option>Teacher / Faculty</option>
                        <option>Parent / Guardian</option>
                        <option>Student</option>
                        <option>Receptionist / Admissions</option>
                        <option>Accountant</option>
                        <option>Transport Driver</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5">
                      Request Details *
                    </label>
                    <textarea
                      rows={4}
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      placeholder="Include your admission/employee ID or device details if applicable..."
                      className="w-full rounded-xl border border-black/10 dark:border-white/15 bg-white dark:bg-black/40 px-4 py-2.5 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#946E1E]/40 dark:focus:ring-orbitus-gold/40"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      See our{" "}
                      <Link href="/privacy" className="underline hover:text-zinc-900 dark:hover:text-white">
                        Privacy Policy
                      </Link>{" "}
                      &amp;{" "}
                      <Link href="/terms" className="underline hover:text-zinc-900 dark:hover:text-white">
                        Terms
                      </Link>
                      .
                    </span>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-zinc-950 text-white dark:bg-white dark:text-black px-6 py-3 text-xs font-bold uppercase tracking-wider hover:opacity-90 active:scale-95 transition-all shadow-sm"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>Submit Request</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </PublicInfoShell>
  );
}
