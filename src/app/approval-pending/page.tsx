"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { OrbitusLogo } from "@/components/ui/OrbitusLogo";
import { Clock, ShieldAlert, CheckCircle2, RefreshCw, LogOut, Mail, ArrowRight } from "lucide-react";
import { createBrowserClient } from "@supabase/ssr";

export default function ApprovalPendingPage() {
  const router = useRouter();
  const [schoolName, setSchoolName] = useState("Your Institution");
  const [email, setEmail] = useState("");
  const [checking, setChecking] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isApproved, setIsApproved] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlSchool = params.get("school");
      const urlEmail = params.get("email");
      if (urlSchool) setSchoolName(decodeURIComponent(urlSchool));
      if (urlEmail) setEmail(decodeURIComponent(urlEmail));
    }
  }, []);

  const handleCheckStatus = async () => {
    if (!email) {
      setStatusMessage("No email specified to check status.");
      return;
    }

    setChecking(true);
    setStatusMessage(null);

    try {
      const res = await fetch(`/api/institutions/status?email=${encodeURIComponent(email)}`);
      const data = await res.json();

      if (data.isApproved) {
        setIsApproved(true);
        setStatusMessage("Your school has been approved! Redirecting to login...");
        setTimeout(() => {
          router.push("/auth/login");
        }, 2000);
      } else {
        setStatusMessage("Your registration is still under review by Super Admin arnavshesh@gmail.com.");
      }
    } catch {
      setStatusMessage("Unable to connect to status service. Please try again.");
    } finally {
      setChecking(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    await supabase.auth.signOut();
    document.cookie = "orbitus_demo_role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    document.cookie = "orbitus_tenant_slug=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    localStorage.removeItem("orbitus_mock_role");
    localStorage.removeItem("orbitus_students");
    sessionStorage.clear();
    router.push("/auth/login");
  };

  return (
    <main className="min-h-[100dvh] w-full bg-[#FAFBFD] dark:bg-orbitus-dark text-zinc-950 dark:text-white transition-colors duration-500 font-sans relative selection:bg-orbitus-gold selection:text-white flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      
      {/* Background Ambient Glows */}
      <div className="pointer-events-none fixed -top-[20%] left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full bg-amber-500/[0.07] dark:bg-orbitus-gold/[0.04] blur-[140px]" />
      <div className="pointer-events-none fixed bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-emerald-500/[0.03] dark:bg-emerald-500/[0.02] blur-[120px]" />

      {/* Grid Pattern Overlay */}
      <div 
        className="pointer-events-none fixed inset-0 opacity-[0.03] dark:opacity-[0.04] z-0"
        style={{
          backgroundImage: `linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)`,
          backgroundSize: '4rem 4rem',
          maskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 20%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 20%, transparent 100%)'
        }}
      />

      <div className="relative z-10 w-full max-w-xl">
        <div className="rounded-[2.5rem] border border-black/[0.06] dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] p-2 backdrop-blur-3xl shadow-xl">
          
          <div className="rounded-[calc(2.5rem-0.5rem)] border border-black/[0.04] dark:border-white/5 bg-white dark:bg-[#080808] p-8 sm:p-12 text-center shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]">
            
            <div className="flex justify-center mb-6">
              <OrbitusLogo className="h-12 w-12 rounded-full shadow-sm ring-1 ring-black/10 dark:ring-white/20" />
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-amber-600/20 bg-[#FDF8ED] dark:bg-orbitus-gold/10 px-4 py-1.5 text-xs font-semibold tracking-widest uppercase text-[#946E1E] dark:text-orbitus-gold mb-6 shadow-sm">
              <Clock className="h-3.5 w-3.5 animate-pulse" />
              <span>Pending Super Admin Review</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-zinc-950 dark:text-white mb-4">
              Registration <br />
              <span className="italic font-serif font-light text-[#946E1E] dark:text-orbitus-gold">
                Under Verification
              </span>
            </h1>

            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-6 max-w-md mx-auto">
              Your registration request for <strong className="text-zinc-900 dark:text-white font-semibold">{schoolName}</strong> has been submitted and dispatched to the Orbitus Super Admin (<span className="text-zinc-800 dark:text-zinc-200 font-mono text-xs">arnavshesh@gmail.com</span>).
            </p>

            <div className="rounded-2xl border border-zinc-200/80 dark:border-white/10 bg-zinc-50/50 dark:bg-white/[0.02] p-4 text-xs text-zinc-600 dark:text-zinc-400 text-left space-y-2 mb-8">
              <div className="flex items-start gap-2.5">
                <Mail className="h-4 w-4 text-[#946E1E] dark:text-orbitus-gold shrink-0 mt-0.5" />
                <span>
                  To safeguard student safety and institutional records, access to the school portal is granted only after review.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>
                  You will receive an activation email as soon as your school is permitted.
                </span>
              </div>
            </div>

            {statusMessage && (
              <div className={`mb-6 p-3 rounded-xl border text-xs flex items-center justify-center gap-2 ${
                isApproved 
                  ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300"
                  : "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300"
              }`}>
                {isApproved ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <Clock className="h-4 w-4 shrink-0" />}
                <span>{statusMessage}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <button
                type="button"
                onClick={handleCheckStatus}
                disabled={checking}
                className="w-full sm:flex-1 flex items-center justify-center gap-2 rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 py-3.5 text-xs font-bold tracking-widest uppercase shadow-sm transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${checking ? "animate-spin" : ""}`} />
                <span>{checking ? "Checking Status..." : "Check Status"}</span>
              </button>

              <button
                type="button"
                onClick={handleSignOut}
                className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-2xl border border-zinc-200/90 dark:border-white/10 bg-zinc-50 dark:bg-white/[0.03] hover:bg-zinc-100 dark:hover:bg-white/10 py-3.5 px-6 text-xs font-semibold text-zinc-700 dark:text-zinc-300 transition-all active:scale-[0.98]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>

          </div>
        </div>
      </div>
    </main>
  );
}
