"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { OrbitusLogo } from "@/components/ui/OrbitusLogo";
import { User, School, CheckCircle2, ChevronRight, ArrowRight, ArrowUpRight, ShieldCheck, Sparkles, Building2, Mail, Phone, Lock, ShieldAlert, Loader2, Info } from "lucide-react";
import Magnet from "@/components/react-bits/Magnet";
import OAuthButtons from "@/components/auth/OAuthButtons";
import { createBrowserClient } from "@supabase/ssr";
import {
  getOrbitusPlans,
  calculatePlanQuote,
  formatInrAmount,
  parseStudentCount,
  type PlanId,
} from "@/lib/billing/plans";

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isExiting, setIsExiting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);
  const [isOAuthUser, setIsOAuthUser] = useState(false);
  const [password, setPassword] = useState("");
  const [authId, setAuthId] = useState<string | null>(null);

  const plans = getOrbitusPlans();

  const [formData, setFormData] = useState({
    adminName: "",
    adminEmail: "",
    adminPhone: "",
    schoolName: "",
    board: "CBSE",
    planId: "" as "" | PlanId,
    studentCount: "",
    city: ""
  });

  const liveQuote = calculatePlanQuote(formData.planId, formData.studentCount);

  // Safely parse URL params and check active Supabase session post-mount
  useEffect(() => {
    async function initRegistrationParams() {
      if (typeof window === "undefined") return;

      const params = new URLSearchParams(window.location.search);
      const urlEmail = params.get("email");
      const urlName = params.get("name");
      const fromLogin = params.get("fromLogin");
      const provider = params.get("provider");

      if (urlEmail) {
        setFormData((prev) => ({ ...prev, adminEmail: decodeURIComponent(urlEmail) }));
      }
      if (urlName) {
        setFormData((prev) => ({ ...prev, adminName: decodeURIComponent(urlName) }));
      }

      // Check active Supabase session for OAuth details
      try {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
        if (supabaseUrl && supabaseKey) {
          const supabase = createBrowserClient(supabaseUrl, supabaseKey);
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            setAuthId(user.id);
            setIsOAuthUser(true);
            const userFullName = user.user_metadata?.full_name || user.user_metadata?.name;
            if (user.email && !urlEmail) {
              setFormData((prev) => ({ ...prev, adminEmail: user.email! }));
            }
            if (userFullName && !urlName) {
              setFormData((prev) => ({ ...prev, adminName: userFullName }));
            }
          }
        }
      } catch {}

      if (provider) {
        setIsOAuthUser(true);
        setInfoNotice(`Authenticated via ${provider.toUpperCase()}. Please complete your institution details to submit for Super Admin approval.`);
      } else if (fromLogin) {
        // Retrieve temporary password if passed from login
        const tempPass = sessionStorage.getItem("orbitus_temp_reg_pass");
        if (tempPass) {
          setPassword(tempPass);
          sessionStorage.removeItem("orbitus_temp_reg_pass");
        }
        setInfoNotice("No registered institution found for this account. Please complete your registration below to request access.");
      }
    }

    initRegistrationParams();
  }, []);

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (step === 1 && !isOAuthUser && (!password || password.length < 6)) {
      setError("Please provide a password of at least 6 characters for your administrator login.");
      return;
    }
    if (step === 2) {
      if (!formData.planId) {
        setError("Please select an annual plan (Essential, Plus, or Pro) to continue.");
        return;
      }
      if (parseStudentCount(formData.studentCount) === null) {
        setError("Please enter a valid positive whole-number student count (1 or more).");
        return;
      }
      if (!liveQuote.ok) {
        setError(liveQuote.error);
        return;
      }
    }
    setStep((s) => Math.min(s + 1, 3));
  };
  
  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validatedCount = parseStudentCount(formData.studentCount);
    if (!formData.planId || validatedCount === null || !liveQuote.ok) {
      setError(
        !formData.planId
          ? "Please select an annual plan (Essential, Plus, or Pro)."
          : "Please enter a valid positive whole-number student count (1 or more)."
      );
      setStep(2);
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/institutions/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adminName: formData.adminName,
          adminEmail: formData.adminEmail,
          adminPhone: formData.adminPhone,
          schoolName: formData.schoolName,
          board: formData.board,
          city: formData.city,
          planId: formData.planId,
          studentCount: validatedCount,
          password: password || undefined,
          authId: authId || undefined,
        })
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to submit registration request.");
      }

      setIsExiting(true);
      setTimeout(() => {
        router.push(data.redirect || `/approval-pending?school=${encodeURIComponent(formData.schoolName)}&email=${encodeURIComponent(formData.adminEmail)}`);
      }, 500);

    } catch (err: any) {
      setError(err.message || "An error occurred during submission. Please try again.");
      setLoading(false);
    }
  };

  const handleNavigation = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    setIsExiting(true);
    setTimeout(() => {
      router.push(path);
    }, 500);
  };

  return (
    <main className="min-h-[100dvh] w-full bg-[#FAFBFD] dark:bg-orbitus-dark text-zinc-950 dark:text-white transition-colors duration-500 font-sans relative selection:bg-orbitus-gold selection:text-white flex flex-col justify-between overflow-x-hidden">
      
      {/* Background Ambient Glows */}
      <div className="pointer-events-none fixed -top-[20%] left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full bg-amber-500/[0.07] dark:bg-orbitus-gold/[0.04] blur-[140px]" />
      <div className="pointer-events-none fixed bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-emerald-500/[0.03] dark:bg-emerald-500/[0.02] blur-[120px]" />

      {/* Spatial Grid Overlay */}
      <div 
        className="pointer-events-none fixed inset-0 opacity-[0.03] dark:opacity-[0.04]"
        style={{
          backgroundImage: `linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)`,
          backgroundSize: '4rem 4rem',
          maskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 20%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 20%, transparent 100%)'
        }}
      />

      {/* Top Floating Island Header */}
      <header className="relative z-50 w-full max-w-6xl mx-auto px-6 pt-6 pb-2 flex items-center justify-between">
        <Link href="/" onClick={(e) => handleNavigation(e, "/")} className="flex items-center gap-3 group">
          <OrbitusLogo className="h-8 w-8 rounded-full shadow-sm ring-1 ring-black/10 dark:ring-white/20 transition-transform group-hover:scale-105" />
          <span className="text-sm font-bold tracking-[0.2em] uppercase text-zinc-950 dark:text-white">Orbitus</span>
        </Link>
        <Link 
          href="/auth/login" 
          onClick={(e) => handleNavigation(e, "/auth/login")} 
          className="text-xs font-bold tracking-wider uppercase text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors"
        >
          Sign In Instead
        </Link>
      </header>

      {/* Main Content Area */}
      <div className={`relative z-10 flex-1 flex flex-col items-center justify-center p-6 sm:p-10 transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] ${isExiting ? "opacity-0 -translate-y-6 blur-xl scale-98" : "opacity-100 translate-y-0 blur-0 scale-100"}`}>
        
        {/* Title */}
        <div className="text-center mb-8 max-w-xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-600/20 bg-[#FDF8ED] dark:bg-orbitus-gold/10 px-4 py-1.5 text-xs font-semibold tracking-widest uppercase text-[#946E1E] dark:text-orbitus-gold mb-4 shadow-sm">
            <Sparkles className="h-3.5 w-3.5" />
            <span>School Onboarding</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-medium tracking-tight text-zinc-950 dark:text-white leading-tight">
            Register Your <span className="italic font-serif font-light text-[#946E1E] dark:text-orbitus-gold">School</span>
          </h1>
          <p className="mt-3 text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Institutional setup for administrators. Every school is verified and approved directly by the Orbitus Super Admin.
          </p>

          {infoNotice && (
            <div className="mt-4 flex items-center gap-2.5 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-200 text-left">
              <Info className="h-4 w-4 shrink-0 text-[#946E1E] dark:text-orbitus-gold" />
              <span>{infoNotice}</span>
            </div>
          )}
        </div>

        {/* Doppelrand Form Enclosure */}
        <div className="w-full max-w-2xl rounded-[2.5rem] border border-black/[0.06] dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] p-2 backdrop-blur-3xl shadow-sm">
          
          {/* Inner Core Slab */}
          <div className="rounded-[calc(2.5rem-0.5rem)] border border-black/[0.04] dark:border-white/5 bg-white dark:bg-[#080808] overflow-hidden shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]">
            
            {/* Step Progress Header */}
            <div className="flex items-center justify-between px-8 py-5 border-b border-zinc-100 dark:border-white/5 bg-zinc-50/50 dark:bg-white/[0.02]">
              <div className={`flex items-center gap-2.5 transition-colors ${step >= 1 ? 'text-[#946E1E] dark:text-orbitus-gold' : 'text-zinc-400 dark:text-zinc-600'}`}>
                <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold border ${step >= 1 ? 'bg-amber-500/10 border-amber-500/30' : 'border-zinc-300 dark:border-zinc-700'}`}>
                  1
                </div>
                <span className="text-[11px] font-bold tracking-wider uppercase hidden sm:inline">Admin Details</span>
              </div>

              <div className={`h-px flex-1 mx-4 transition-colors ${step >= 2 ? 'bg-[#946E1E] dark:bg-orbitus-gold' : 'bg-zinc-200 dark:bg-white/10'}`} />

              <div className={`flex items-center gap-2.5 transition-colors ${step >= 2 ? 'text-[#946E1E] dark:text-orbitus-gold' : 'text-zinc-400 dark:text-zinc-600'}`}>
                <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold border ${step >= 2 ? 'bg-amber-500/10 border-amber-500/30' : 'border-zinc-300 dark:border-zinc-700'}`}>
                  2
                </div>
                <span className="text-[11px] font-bold tracking-wider uppercase hidden sm:inline">School Info</span>
              </div>

              <div className={`h-px flex-1 mx-4 transition-colors ${step >= 3 ? 'bg-[#946E1E] dark:bg-orbitus-gold' : 'bg-zinc-200 dark:bg-white/10'}`} />

              <div className={`flex items-center gap-2.5 transition-colors ${step >= 3 ? 'text-[#946E1E] dark:text-orbitus-gold' : 'text-zinc-400 dark:text-zinc-600'}`}>
                <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold border ${step >= 3 ? 'bg-amber-500/10 border-amber-500/30' : 'border-zinc-300 dark:border-zinc-700'}`}>
                  3
                </div>
                <span className="text-[11px] font-bold tracking-wider uppercase hidden sm:inline">Confirm</span>
              </div>
            </div>

            {/* Step Body */}
            <div className="p-8 sm:p-10 min-h-[360px] flex flex-col justify-between">
              
              {/* STEP 1: ADMIN */}
              {step === 1 && (
                <div className="space-y-6">
                  {/* Institutional Single Sign-On */}
                  <div className="space-y-3 pb-6 border-b border-zinc-100 dark:border-white/5">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 block">
                      Fast-Track Institutional Sign Up
                    </span>
                    <OAuthButtons mode="signup" onError={(err) => setError(err)} />
                    {error && (
                      <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 text-xs bg-rose-50 dark:bg-rose-950/40 p-2.5 rounded-xl border border-rose-200 dark:border-rose-900">
                        <ShieldAlert className="h-4 w-4 shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}
                  </div>

                  <form onSubmit={handleNext} className="space-y-4">
                    <div className="flex items-center gap-3 pb-2 border-b border-zinc-100 dark:border-white/5">
                      <div className="h-10 w-10 rounded-xl bg-amber-500/10 text-[#946E1E] dark:text-orbitus-gold border border-amber-500/20 flex items-center justify-center">
                        <User className="h-5 w-5" />
                      </div>
                      <div>
                        <h2 className="text-base font-semibold text-zinc-950 dark:text-white">Admin Details</h2>
                        <p className="text-xs text-zinc-500">The primary contact who will manage the school portal</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5 sm:col-span-2">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Full Name</label>
                        <input 
                          type="text" 
                          required
                          value={formData.adminName}
                          onChange={(e) => setFormData({...formData, adminName: e.target.value})}
                          placeholder="e.g. Dr. Rajesh Sharma"
                          className="w-full rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-white/[0.03] px-4 py-3 text-xs font-medium text-zinc-900 dark:text-white outline-none focus:border-[#946E1E] dark:focus:border-orbitus-gold transition-colors"
                        />
                      </div>

                      <div className="space-y-1.5 sm:col-span-1">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Official Email</label>
                        <input 
                          type="email" 
                          required
                          value={formData.adminEmail}
                          onChange={(e) => setFormData({...formData, adminEmail: e.target.value})}
                          placeholder="principal@school.edu"
                          className="w-full rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-white/[0.03] px-4 py-3 text-xs font-medium text-zinc-900 dark:text-white outline-none focus:border-[#946E1E] dark:focus:border-orbitus-gold transition-colors"
                        />
                      </div>

                      <div className="space-y-1.5 sm:col-span-1">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Phone Number</label>
                        <input 
                          type="tel" 
                          required
                          value={formData.adminPhone}
                          onChange={(e) => setFormData({...formData, adminPhone: e.target.value})}
                          placeholder="+91 98765 43210"
                          className="w-full rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-white/[0.03] px-4 py-3 text-xs font-medium text-zinc-900 dark:text-white outline-none focus:border-[#946E1E] dark:focus:border-orbitus-gold transition-colors"
                        />
                      </div>

                      {!isOAuthUser && (
                        <div className="space-y-1.5 sm:col-span-2">
                          <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Create Admin Password</label>
                          <input 
                            type="password" 
                            required={!isOAuthUser}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="At least 6 characters"
                            className="w-full rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-white/[0.03] px-4 py-3 text-xs font-medium text-zinc-900 dark:text-white outline-none focus:border-[#946E1E] dark:focus:border-orbitus-gold transition-colors"
                          />
                        </div>
                      )}
                    </div>

                    <div className="pt-4">
                      <button 
                        type="submit" 
                        className="group flex w-full items-center justify-between rounded-full bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 py-3 pl-6 pr-2 text-xs font-bold tracking-widest uppercase hover:opacity-90 active:scale-[0.98] transition-all shadow-sm"
                      >
                        <span>Continue to School Info</span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-zinc-950 dark:bg-black dark:text-white transition-transform group-hover:translate-x-0.5">
                          <ChevronRight className="h-4 w-4" />
                        </div>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* STEP 2: SCHOOL INFO */}
              {step === 2 && (
                <form onSubmit={handleNext} className="space-y-6">
                  <div className="flex items-center gap-3 pb-4 border-b border-zinc-100 dark:border-white/5">
                    <div className="h-10 w-10 rounded-xl bg-amber-500/10 text-[#946E1E] dark:text-orbitus-gold border border-amber-500/20 flex items-center justify-center">
                      <School className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-zinc-950 dark:text-white">School Profile</h2>
                      <p className="text-xs text-zinc-500">Institutional information and curriculum board</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">School Name</label>
                      <input 
                        type="text" 
                        required
                        value={formData.schoolName}
                        onChange={(e) => setFormData({...formData, schoolName: e.target.value})}
                        placeholder="e.g. Green Valley Public School"
                        className="w-full rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-white/[0.03] px-4 py-3 text-xs font-medium text-zinc-900 dark:text-white outline-none focus:border-[#946E1E] dark:focus:border-orbitus-gold transition-colors"
                      />
                    </div>

                    <div className="space-y-1.5 sm:col-span-1">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Board Affiliation</label>
                      <select 
                        value={formData.board}
                        onChange={(e) => setFormData({...formData, board: e.target.value})}
                        className="w-full rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-[#0a0a0a] px-4 py-3 text-xs font-medium text-zinc-900 dark:text-white outline-none focus:border-[#946E1E] dark:focus:border-orbitus-gold transition-colors"
                      >
                        <option value="CBSE">CBSE (Central Board)</option>
                        <option value="ICSE">ICSE / ISC</option>
                        <option value="State">State Education Board</option>
                        <option value="IB">International Baccalaureate (IB)</option>
                      </select>
                    </div>

                    <div className="space-y-1.5 sm:col-span-1">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Student Count</label>
                      <input 
                        type="number" 
                        required
                        min={1}
                        step={1}
                        inputMode="numeric"
                        value={formData.studentCount}
                        onChange={(e) => setFormData({...formData, studentCount: e.target.value})}
                        placeholder="e.g. 200"
                        className="w-full rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-white/[0.03] px-4 py-3 text-xs font-medium text-zinc-900 dark:text-white outline-none focus:border-[#946E1E] dark:focus:border-orbitus-gold transition-colors"
                      />
                    </div>

                    <div className="space-y-2.5 sm:col-span-2 pt-2">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block">
                        Select Annual Plan *
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {plans.map((plan) => {
                          const selected = formData.planId === plan.id;
                          return (
                            <button
                              key={plan.id}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => {
                                setFormData({ ...formData, planId: plan.id });
                                setError(null);
                              }}
                              className={`text-left rounded-2xl border p-3.5 transition-all ${
                                selected
                                  ? "border-[#946E1E] dark:border-orbitus-gold bg-[#FDF8ED] dark:bg-orbitus-gold/10 shadow-sm"
                                  : "border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-white/[0.02] hover:border-amber-500/40"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-zinc-950 dark:text-white">
                                  {plan.name}
                                </span>
                                {selected && (
                                  <CheckCircle2 className="h-3.5 w-3.5 text-[#946E1E] dark:text-orbitus-gold shrink-0" />
                                )}
                              </div>
                              <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400 leading-snug">
                                {plan.tagline}
                              </p>
                              <p className="mt-2 text-[10px] font-mono text-[#946E1E] dark:text-orbitus-gold">
                                {plan.pricingApproved
                                  ? `${formatInrAmount(plan.annualCampusFee)}/yr + ${formatInrAmount(plan.perStudentAnnualFee)}/student`
                                  : "Pending approved pricing"}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {liveQuote.ok && (
                      <div className="sm:col-span-2 rounded-2xl border border-zinc-200/80 dark:border-white/10 bg-zinc-50/70 dark:bg-white/[0.02] p-4 space-y-1.5 text-xs">
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Annual Campus Fee ({liveQuote.quote.planName}):</span>
                          <span className="font-mono font-semibold text-zinc-900 dark:text-white">
                            {formatInrAmount(liveQuote.quote.annualCampusFee)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">
                            Student Licence Charge ({liveQuote.quote.studentCount} students
                            {liveQuote.quote.perStudentAnnualFee !== null
                              ? ` × ${formatInrAmount(liveQuote.quote.perStudentAnnualFee)}`
                              : ""}
                            ):
                          </span>
                          <span className="font-mono font-semibold text-zinc-900 dark:text-white">
                            {formatInrAmount(liveQuote.quote.studentLicenceCharge)}
                          </span>
                        </div>
                        <div className="flex justify-between pt-1.5 border-t border-zinc-200/70 dark:border-white/10">
                          <span className="font-semibold text-zinc-900 dark:text-white">Estimated Annual Total:</span>
                          <span className="font-mono font-bold text-[#946E1E] dark:text-orbitus-gold">
                            {formatInrAmount(liveQuote.quote.totalAnnualFee)}
                          </span>
                        </div>
                      </div>
                    )}

                    {error && (
                      <div className="sm:col-span-2 flex items-center gap-2 text-rose-600 dark:text-rose-400 text-xs bg-rose-50 dark:bg-rose-950/40 p-3 rounded-xl border border-rose-200 dark:border-rose-900">
                        <ShieldAlert className="h-4 w-4 shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}

                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">City / Location</label>
                      <input 
                        type="text" 
                        value={formData.city}
                        onChange={(e) => setFormData({...formData, city: e.target.value})}
                        placeholder="e.g. Pune, Maharashtra"
                        className="w-full rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-white/[0.03] px-4 py-3 text-xs font-medium text-zinc-900 dark:text-white outline-none focus:border-[#946E1E] dark:focus:border-orbitus-gold transition-colors"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-4">
                    <button 
                      type="button" 
                      onClick={() => setStep(1)}
                      className="rounded-full border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 px-6 py-3 text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors"
                    >
                      Back
                    </button>
                    <button 
                      type="submit" 
                      className="group flex flex-1 items-center justify-between rounded-full bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 py-3 pl-6 pr-2 text-xs font-bold tracking-widest uppercase hover:opacity-90 active:scale-[0.98] transition-all shadow-sm"
                    >
                      <span>Review &amp; Verify</span>
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-zinc-950 dark:bg-black dark:text-white transition-transform group-hover:translate-x-0.5">
                        <ChevronRight className="h-4 w-4" />
                      </div>
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 3: REVIEW & CONFIRM */}
              {step === 3 && (
                <div className="space-y-6 text-center flex flex-col items-center justify-center py-4">
                  <div className="h-16 w-16 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center shadow-sm">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>

                  <div>
                    <h2 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                      Ready to Submit Registration
                    </h2>
                    <p className="mt-2 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto leading-relaxed">
                      Your details will be dispatched to the Orbitus Super Admin (<span className="font-mono text-zinc-700 dark:text-zinc-300">arnavshesh@gmail.com</span>) for review and approval.
                    </p>
                  </div>

                  <div className="w-full max-w-md rounded-2xl border border-zinc-200/80 dark:border-white/10 bg-zinc-50/50 dark:bg-white/[0.02] p-4 text-left space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-zinc-500">School:</span>
                      <span className="font-semibold text-zinc-900 dark:text-white">{formData.schoolName || "Green Valley Public School"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Administrator:</span>
                      <span className="font-semibold text-zinc-900 dark:text-white">{formData.adminName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Email:</span>
                      <span className="font-semibold text-zinc-900 dark:text-white">{formData.adminEmail}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Board:</span>
                      <span className="font-semibold text-zinc-900 dark:text-white">{formData.board}</span>
                    </div>
                    <div className="pt-2 mt-2 border-t border-zinc-200/80 dark:border-white/10 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-zinc-500">Selected Plan:</span>
                        <span className="font-semibold text-zinc-900 dark:text-white">
                          {liveQuote.ok ? liveQuote.quote.planName : "Not selected"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-500">Student Count:</span>
                        <span className="font-mono font-semibold text-zinc-900 dark:text-white">
                          {liveQuote.ok ? liveQuote.quote.studentCount : "Invalid"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-500">Annual Campus Fee:</span>
                        <span className="font-mono font-semibold text-zinc-900 dark:text-white">
                          {liveQuote.ok ? formatInrAmount(liveQuote.quote.annualCampusFee) : "—"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-500">Student Licence Charge:</span>
                        <span className="font-mono font-semibold text-zinc-900 dark:text-white">
                          {liveQuote.ok ? formatInrAmount(liveQuote.quote.studentLicenceCharge) : "—"}
                        </span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-zinc-200/80 dark:border-white/10">
                        <span className="font-bold text-zinc-950 dark:text-white">Annual Total:</span>
                        <span className="font-mono font-bold text-[#946E1E] dark:text-orbitus-gold">
                          {liveQuote.ok ? formatInrAmount(liveQuote.quote.totalAnnualFee) : "—"}
                        </span>
                      </div>
                    </div>
                    {liveQuote.ok && !liveQuote.quote.pricingApproved && (
                      <p className="pt-2 text-[11px] text-amber-700 dark:text-amber-300">
                        Approved plan pricing is not yet configured in this environment. No draft prices are published as final; your final invoice will be confirmed on approval.
                      </p>
                    )}
                  </div>

                  {error && (
                    <div className="w-full max-w-md flex items-center gap-2 text-rose-600 dark:text-rose-400 text-xs bg-rose-50 dark:bg-rose-950/40 p-3 rounded-xl border border-rose-200 dark:border-rose-900">
                      <ShieldAlert className="h-4 w-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <form onSubmit={handleComplete} className="w-full flex items-center gap-3 pt-2">
                    <button 
                      type="button" 
                      onClick={() => setStep(2)}
                      disabled={loading}
                      className="rounded-full border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 px-6 py-3 text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors"
                    >
                      Edit
                    </button>
                    <button 
                      type="submit" 
                      disabled={loading}
                      className="group flex flex-1 items-center justify-between rounded-full bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 py-3 pl-6 pr-2 text-xs font-bold tracking-widest uppercase hover:opacity-90 active:scale-[0.98] transition-all shadow-md disabled:opacity-50"
                    >
                      <span>{loading ? "Submitting Request..." : "Submit for Approval"}</span>
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-zinc-950 dark:bg-black dark:text-white transition-transform group-hover:rotate-45">
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUpRight className="h-4 w-4" />}
                      </div>
                    </button>
                  </form>
                </div>
              )}

            </div>
          </div>
        </div>

      </div>

      {/* Clean Bottom Note */}
      <footer className="relative z-50 text-center py-6 text-xs text-zinc-400 dark:text-zinc-500">
        Orbitus • Modern School Platform • Annual Institutional Licensing
      </footer>

    </main>
  );
}
