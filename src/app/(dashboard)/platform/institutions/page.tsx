"use client";

import { useState, useEffect } from "react";
import { Shield, School, CheckCircle2, XCircle, Clock, RefreshCw, ExternalLink, Mail, Phone, MapPin, Users, BookOpen } from "lucide-react";
import { createBrowserClient } from "@supabase/ssr";

interface SchoolRecord {
  id: string;
  name: string;
  slug: string;
  board: string | null;
  city: string | null;
  phone: string | null;
  email: string | null;
  is_active: boolean;
  config: Record<string, any> | null;
  created_at: string;
}

export default function PlatformInstitutionsPage() {
  const [schools, setSchools] = useState<SchoolRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "pending" | "approved">("all");
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchSchools = async () => {
    setLoading(true);
    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
      const supabase = createBrowserClient(supabaseUrl, supabaseKey);

      const { data, error } = await supabase
        .from("schools")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) {
        setSchools(data as SchoolRecord[]);
      }
    } catch (err) {
      console.error("Error fetching schools:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchools();
  }, []);

  const handleAction = async (school: SchoolRecord, action: "approve" | "reject") => {
    const token = school.config?.approval_token;
    if (!token) {
      alert("Missing approval token for this school.");
      return;
    }

    setProcessingId(school.id);
    try {
      const res = await fetch(`/api/institutions/approve?token=${token}&action=${action}`);
      if (res.ok) {
        await fetchSchools();
      } else {
        alert("Failed to process action. Please try again.");
      }
    } catch (e) {
      console.error("Action error:", e);
      alert("Network error processing request.");
    } finally {
      setProcessingId(null);
    }
  };

  const filteredSchools = schools.filter((s) => {
    const isPending = !s.is_active;
    if (filter === "pending") return isPending;
    if (filter === "approved") return s.is_active;
    return true;
  });

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 pb-24 pt-4 px-4 sm:px-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-600/20 bg-[#FDF8ED] dark:bg-orbitus-gold/10 px-3.5 py-1 text-xs font-semibold tracking-widest uppercase text-[#946E1E] dark:text-orbitus-gold mb-2">
            <Shield className="h-3.5 w-3.5" />
            <span>Super Admin Gatekeeper</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-white">
            Institutional <span className="italic font-serif font-light text-orbitus-gold">Authorizations</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Review incoming school registration applications. Only approved schools can access the platform.
          </p>
        </div>

        <button
          onClick={fetchSchools}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] px-4 py-2 text-xs font-semibold text-white transition-all active:scale-[0.98]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh List</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {(["all", "pending", "approved"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              filter === tab
                ? "bg-orbitus-gold text-black shadow-sm"
                : "border border-white/10 bg-white/[0.02] text-zinc-400 hover:text-white hover:bg-white/[0.06]"
            }`}
          >
            {tab === "all" ? "All Schools" : tab === "pending" ? "Pending Approval" : "Approved"}
            {" ("}
            {
              tab === "all"
                ? schools.length
                : tab === "pending"
                ? schools.filter((s) => !s.is_active).length
                : schools.filter((s) => s.is_active).length
            }
            {")"}
          </button>
        ))}
      </div>

      {/* Schools List */}
      {loading ? (
        <div className="p-16 text-center text-zinc-500 text-xs flex items-center justify-center gap-2">
          <RefreshCw className="h-4 w-4 animate-spin text-orbitus-gold" />
          <span>Loading institutional records...</span>
        </div>
      ) : filteredSchools.length === 0 ? (
        <div className="p-16 rounded-3xl border border-white/10 bg-white/[0.02] text-center text-zinc-400 text-xs">
          No schools found matching the selected filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredSchools.map((school) => {
            const isApproved = school.is_active;
            const adminName = school.config?.admin_name || "Primary Admin";
            const studentCount = school.config?.student_count || "N/A";
            const requestedAt = school.config?.requested_at || school.created_at;

            return (
              <div
                key={school.id}
                className="rounded-3xl border border-white/[0.08] bg-[#0E0E12] p-6 backdrop-blur-2xl transition-all hover:border-white/20 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
              >
                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-lg font-semibold text-white">{school.name}</span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full border border-white/10 bg-white/5 font-mono text-zinc-400">
                      {school.slug}
                    </span>
                    {isApproved ? (
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/40 border border-emerald-800 px-3 py-0.5 rounded-full">
                        <CheckCircle2 className="h-3 w-3" />
                        Approved &amp; Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-400 bg-amber-950/40 border border-amber-800 px-3 py-0.5 rounded-full">
                        <Clock className="h-3 w-3 animate-pulse" />
                        Pending Permit
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-zinc-400">
                    <div className="flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-zinc-500" />
                      <span className="truncate text-zinc-200">{school.email || "N/A"}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-zinc-500" />
                      <span>{school.phone || "N/A"}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <BookOpen className="h-3.5 w-3.5 text-zinc-500" />
                      <span>{school.board || "CBSE"} Board</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-zinc-500" />
                      <span>{studentCount} Students</span>
                    </div>
                  </div>

                  <div className="text-[11px] text-zinc-500">
                    <span>Admin: <strong className="text-zinc-300 font-semibold">{adminName}</strong></span>
                    {school.city && <span className="ml-3">City: <strong className="text-zinc-300">{school.city}</strong></span>}
                    <span className="ml-3">Applied: {new Date(requestedAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2.5 w-full md:w-auto">
                  {!isApproved ? (
                    <>
                      <button
                        onClick={() => handleAction(school, "approve")}
                        disabled={processingId === school.id}
                        className="flex-1 md:flex-none flex items-center justify-center gap-1.5 rounded-xl bg-orbitus-gold hover:opacity-90 active:scale-95 text-black font-bold uppercase tracking-wider text-xs px-5 py-2.5 shadow-sm transition-all disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Permit &amp; Activate</span>
                      </button>
                      <button
                        onClick={() => handleAction(school, "reject")}
                        disabled={processingId === school.id}
                        className="flex-1 md:flex-none flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-semibold text-xs px-4 py-2.5 transition-all disabled:opacity-50"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Reject</span>
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => handleAction(school, "reject")}
                      disabled={processingId === school.id}
                      className="text-xs text-zinc-500 hover:text-rose-400 border border-white/10 hover:border-rose-500/30 px-3 py-1.5 rounded-xl transition-colors"
                    >
                      Suspend School
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
