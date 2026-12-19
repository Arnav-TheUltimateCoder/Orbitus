"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { OrbitusLogo } from "@/components/ui/OrbitusLogo";
import { OrbitusAnimatedLogo } from "@/components/ui/OrbitusAnimatedLogo";
import { Loader2, ArrowRight, ArrowUpRight, ShieldAlert, Sparkles, Mail, Lock, Shield, BookOpen, Users, GraduationCap, Info, ClipboardCheck, IndianRupee } from "lucide-react";
import { createBrowserClient } from "@supabase/ssr";
import Magnet from "@/components/react-bits/Magnet";
import OAuthButtons from "@/components/auth/OAuthButtons";
import { isDevMode } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMethod, setAuthMethod] = useState<"password" | "otp">("password");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedDemoRole, setSelectedDemoRole] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);
  const [isExiting, setIsExiting] = useState(false);

  // Safely check for OAuth error redirected back from /auth/callback post-mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlError = params.get("error");
      const urlNotice = params.get("notice");

      if (urlNotice) {
        setInfoNotice(decodeURIComponent(urlNotice));
      }

      if (urlError) {
        const decoded = decodeURIComponent(urlError);
        if (decoded.toLowerCase().includes("email from external provider")) {
          setError("Microsoft Entra ID did not return an email address. Please verify Microsoft Graph 'email' & 'profile' permissions in your Azure portal, or sign in with Google.");
        } else {
          setError(decoded);
        }
        window.history.replaceState({}, "", window.location.pathname);
      }
    }
  }, []);

  const handleSendOtp = async () => {
    setLoading(true);
    setError(null);
    setInfoNotice(null);
    try {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      );
      const { error: otpErr } = await supabase.auth.signInWithOtp({
        email: email.trim().toLowerCase(),
        options: { shouldCreateUser: false },
      });
      if (otpErr) throw new Error(otpErr.message);
      setOtpSent(true);
      setInfoNotice("A 6-digit verification code has been sent to your email via Supabase.");
    } catch (err: any) {
      setError(err?.message || "Could not send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      );
      const { error: verifyErr } = await supabase.auth.verifyOtp({
        email: email.trim().toLowerCase(),
        token: otpCode.trim(),
        type: "email",
      });
      if (verifyErr) throw new Error(verifyErr.message);
      setIsExiting(true);
      setTimeout(() => router.push("/dashboard"), 400);
    } catch (err: any) {
      setError(err?.message || "OTP verification failed");
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setInfoNotice(null);

    try {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      );
      
      const cleanEmail = email.trim().toLowerCase();

      // Only explicit sandbox mock domains bypass database verification
      const isSandboxMock = cleanEmail.endsWith(".orbitus");

      if (isSandboxMock) {
        let detectedRole = "student";
        if (cleanEmail.includes("admin")) detectedRole = "admin";
        else if (cleanEmail.includes("teacher")) detectedRole = "teacher";
        else if (cleanEmail.includes("parent")) detectedRole = "parent";

        document.cookie = `orbitus_demo_role=${detectedRole}; path=/; max-age=86400; SameSite=Lax`;
        localStorage.setItem("orbitus_mock_role", detectedRole);
        setIsExiting(true);
        setTimeout(() => {
          router.push("/dashboard");
        }, 500);
        return;
      }

      // Check if user is Super Admin
      if (cleanEmail === "arnavshesh@gmail.com") {
        const { error: superAdminError } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: password,
        });
        if (superAdminError) throw superAdminError;

        document.cookie = `orbitus_demo_role=admin; path=/; max-age=86400; SameSite=Lax`;
        setIsExiting(true);
        setTimeout(() => {
          router.push("/dashboard");
        }, 500);
        return;
      }

      // Attempt Supabase Sign-in
      const { data: authData, error: signInError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: password,
      });

      if (signInError) {
        // Check if there is an existing school registered under this email
        const { data: existingSchools } = await supabase
          .from("schools")
          .select("id, name, is_active, config")
          .eq("email", cleanEmail);

        if (existingSchools && existingSchools.length > 0) {
          const school = existingSchools[0];
          if (!school.is_active) {
            // School registration is pending approval
            setIsExiting(true);
            setTimeout(() => {
              router.push(`/approval-pending?school=${encodeURIComponent(school.name)}&email=${encodeURIComponent(cleanEmail)}`);
            }, 400);
            return;
          }
        }

        // Account doesn't exist yet: seamlessly forward to registration with pre-filled credentials
        if (typeof window !== "undefined") {
          sessionStorage.setItem("orbitus_temp_reg_pass", password);
        }
        setIsExiting(true);
        setTimeout(() => {
          router.push(`/register?email=${encodeURIComponent(cleanEmail)}&fromLogin=true`);
        }, 400);
        return;
      }

      // Successful sign-in: verify if school is active and permitted
      const { data: userSchools } = await supabase
        .from("schools")
        .select("id, name, is_active")
        .eq("email", cleanEmail);

      if (userSchools && userSchools.length > 0 && !userSchools[0].is_active) {
        setIsExiting(true);
        setTimeout(() => {
          router.push(`/approval-pending?school=${encodeURIComponent(userSchools[0].name)}&email=${encodeURIComponent(cleanEmail)}`);
        }, 400);
        return;
      }

      let role = authData.user?.user_metadata?.role;
      if (!role) {
        const { data: userProfile } = await supabase
          .from("users")
          .select("role")
          .or(`id.eq.${authData.user.id},auth_id.eq.${authData.user.id},email.eq.${cleanEmail}`)
          .limit(1)
          .maybeSingle();
        role = userProfile?.role || (userSchools && userSchools.length > 0 ? "admin" : "student");
      }
      document.cookie = `orbitus_demo_role=${role}; path=/; max-age=86400; SameSite=Lax`;
      
      setIsExiting(true);
      setTimeout(() => {
        router.push("/dashboard");
      }, 500);
      
    } catch (err: any) {
      setError(err.message || "Invalid credentials. Please verify your email and password.");
      setLoading(false);
    }
  };

  const handleInstantDemo = (targetRole: string) => {
    if (!isDevMode()) return;
    setSelectedDemoRole(targetRole);
    setLoading(true);
    document.cookie = `orbitus_demo_role=${targetRole}; path=/; max-age=86400; SameSite=Lax`;
    localStorage.setItem("orbitus_mock_role", targetRole);
    setIsExiting(true);
    setTimeout(() => {
      router.push("/dashboard");
    }, 600);
  };

  const handleNavigation = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    setIsExiting(true);
    setTimeout(() => {
      router.push(path);
    }, 500);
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

      {/* Main Dual-Column Frame */}
      <div className={`relative z-10 w-full max-w-5xl flex flex-col md:flex-row items-center gap-12 p-4 sm:p-8 transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] ${isExiting ? "opacity-0 -translate-y-6 blur-xl scale-98" : "opacity-100 translate-y-0 blur-0 scale-100"}`}>
        
        {/* Left Side: Brand Narrative */}
        <div className="flex-1 flex flex-col items-center md:items-start text-center md:text-left">
          
          <Link 
            href="/" 
            onClick={(e) => handleNavigation(e, "/")} 
            className="group relative mb-8 flex items-center gap-2.5 rounded-full border border-black/[0.06] dark:border-white/10 bg-white/80 dark:bg-white/[0.03] p-1.5 pr-4 backdrop-blur-xl shadow-sm transition-all hover:bg-white dark:hover:bg-white/10"
          >
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 transition-transform duration-300 group-hover:-translate-x-0.5">
              <ArrowRight className="h-3 w-3 rotate-180" />
            </div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
              Back to Home
            </span>
          </Link>
          
          <OrbitusAnimatedLogo className="h-28 w-28 text-zinc-900 dark:text-white mb-6 opacity-30 hidden md:block" />
          
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-medium tracking-tight mb-4 leading-tight text-zinc-950 dark:text-white">
            Welcome <br />
            <span className="italic font-serif font-light text-[#946E1E] dark:text-orbitus-gold">
              Back.
            </span>
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-sm">
            Sign in to access your school portal, live schedules, and verified records.
          </p>
        </div>

        {/* Right Side: Doppelrand Card Enclosure */}
        <div className="w-full max-w-md">
          <div className="rounded-[2.5rem] border border-black/[0.06] dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] p-2 backdrop-blur-3xl shadow-sm">
            
            {/* Inner Core Slab */}
            <div className="rounded-[calc(2.5rem-0.5rem)] border border-black/[0.04] dark:border-white/5 bg-white dark:bg-[#080808] p-8 sm:p-10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]">
              
              <div className="flex items-center gap-3 mb-8">
                <OrbitusLogo className="h-10 w-10 rounded-full shadow-sm ring-1 ring-black/10 dark:ring-white/20" />
                <div>
                  <span className="text-lg font-bold tracking-[0.2em] uppercase text-zinc-950 dark:text-white">Orbitus</span>
                  <p className="text-[10px] uppercase font-semibold text-zinc-400 tracking-wider">School Portal</p>
                </div>
              </div>

              {/* Single Sign-On with Google & Microsoft */}
              <div className="space-y-4 mb-6">
                <OAuthButtons mode="signin" onError={(err) => setError(err)} />

                <div className="relative text-center pt-1">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-zinc-200/80 dark:border-white/10" />
                  </div>
                  <div className="relative flex justify-center text-[10px] uppercase tracking-widest">
                    <span className="bg-white dark:bg-[#080808] px-3 text-zinc-400 dark:text-zinc-500 font-semibold">
                      Or with credentials
                    </span>
                  </div>
                </div>
              </div>

              {infoNotice && (
                <div className="mb-4 flex items-center gap-2 text-xs bg-amber-50 dark:bg-amber-950/40 p-3 rounded-xl border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-200">
                  <Info className="h-4 w-4 shrink-0 text-[#946E1E] dark:text-orbitus-gold" />
                  <span>{infoNotice}</span>
                </div>
              )}

              {/* Auth Method Toggle: Password | Email OTP */}
              <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50/70 dark:bg-white/[0.02] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMethod("password");
                    setError(null);
                  }}
                  className={`rounded-xl py-2 text-[11px] font-bold uppercase tracking-wider transition-all ${
                    authMethod === "password"
                      ? "bg-zinc-950 text-white dark:bg-white dark:text-black shadow-sm"
                      : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                  }`}
                >
                  Password
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMethod("otp");
                    setError(null);
                  }}
                  className={`rounded-xl py-2 text-[11px] font-bold uppercase tracking-wider transition-all ${
                    authMethod === "otp"
                      ? "bg-zinc-950 text-white dark:bg-white dark:text-black shadow-sm"
                      : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                  }`}
                >
                  Email OTP
                </button>
              </div>

              {/* Login Form */}
              {authMethod === "otp" ? (
                <form
                  onSubmit={(e) => {
                    if (!otpSent) {
                      e.preventDefault();
                      handleSendOtp();
                    } else {
                      handleVerifyOtp(e);
                    }
                  }}
                  className="space-y-4"
                >
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 dark:text-zinc-500" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="School Official Email"
                      className="w-full rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-white/[0.03] py-3.5 pl-11 pr-4 text-xs font-medium text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 outline-none transition-all focus:border-[#946E1E] dark:focus:border-orbitus-gold focus:ring-2 focus:ring-amber-500/20"
                    />
                  </div>
                  {otpSent && (
                    <div className="relative group">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 dark:text-zinc-500" />
                      <input
                        type="text"
                        required
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="Enter 6-digit Email OTP"
                        className="w-full rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-white/[0.03] py-3.5 pl-11 pr-4 text-xs font-mono tracking-widest text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 outline-none transition-all focus:border-[#946E1E] dark:focus:border-orbitus-gold focus:ring-2 focus:ring-amber-500/20"
                      />
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-black py-3.5 text-xs font-bold uppercase tracking-wider hover:opacity-90 active:scale-[0.98] transition-all"
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    <span>{otpSent ? "Verify & Sign In" : "Send 6-Digit OTP"}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </form>
              ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 dark:text-zinc-500 transition-colors group-focus-within:text-[#946E1E] dark:group-focus-within:text-orbitus-gold" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="School Official Email"
                      className="w-full rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-white/[0.03] py-3.5 pl-11 pr-4 text-xs font-medium text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 outline-none transition-all focus:border-[#946E1E] dark:focus:border-orbitus-gold focus:ring-2 focus:ring-amber-500/20"
                    />
                  </div>
                </div>

                <div>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 dark:text-zinc-500 transition-colors group-focus-within:text-[#946E1E] dark:group-focus-within:text-orbitus-gold" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password"
                      className="w-full rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-white/[0.03] py-3.5 pl-11 pr-4 text-xs font-medium text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 outline-none transition-all focus:border-[#946E1E] dark:focus:border-orbitus-gold focus:ring-2 focus:ring-amber-500/20"
                    />
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 text-xs bg-rose-50 dark:bg-rose-950/40 p-3 rounded-xl border border-rose-200 dark:border-rose-900">
                    <ShieldAlert className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 group relative flex h-13 items-center justify-center gap-3 rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 py-3.5 text-xs font-bold tracking-widest uppercase shadow-sm transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50"
                >
                  {loading && !selectedDemoRole ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <span>Sign In to School</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
              </form>
              )}

              {/* Instant 1-Tap Sandbox Role Demos (only when NEXT_PUBLIC_DEV_MODE === "true") */}
              {isDevMode() && (
                <div className="mt-8 pt-6 border-t border-zinc-100 dark:border-white/5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
                      Explore Sandbox Demo
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { role: "admin", label: "Admin", icon: Shield },
                      { role: "teacher", label: "Teacher", icon: BookOpen },
                      { role: "parent", label: "Parent", icon: Users },
                      { role: "student", label: "Student", icon: GraduationCap },
                      { role: "receptionist", label: "Reception", icon: ClipboardCheck },
                      { role: "accountant", label: "Accounts", icon: IndianRupee },
                      { role: "admissions_officer", label: "Admissions", icon: ClipboardCheck }
                    ].map(({ role: r, label, icon: RoleIcon }) => (
                      <button
                        key={r}
                        onClick={() => handleInstantDemo(r)}
                        disabled={loading}
                        className={`flex items-center justify-center gap-2 rounded-xl border p-2.5 text-xs font-bold transition-all ${
                          selectedDemoRole === r 
                            ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 border-transparent shadow-sm"
                            : "border-zinc-200/80 dark:border-white/10 bg-zinc-50 dark:bg-white/[0.03] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/10 hover:text-zinc-950 dark:hover:text-white"
                        }`}
                      >
                        <RoleIcon className="h-3.5 w-3.5 text-[#946E1E] dark:text-orbitus-gold" />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* School Registration Link */}
              <div className="mt-6 text-center pt-2">
                <Link 
                  href="/register" 
                  onClick={(e) => handleNavigation(e, "/register")} 
                  className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 hover:text-[#946E1E] dark:hover:text-orbitus-gold transition-colors inline-flex items-center gap-1.5"
                >
                  <span>Need to register your school?</span>
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>

            </div>
          </div>
        </div>

      </div>
    </main>
  );
}
