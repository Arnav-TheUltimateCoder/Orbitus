"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { OrbitusLogo } from "@/components/ui/OrbitusLogo";
import { OrbitusAnimatedLogo } from "@/components/ui/OrbitusAnimatedLogo";
import { Loader2, ArrowRight, ArrowUpRight, ShieldAlert, Fingerprint, Sparkles, Mail, Lock } from "lucide-react";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isExiting, setIsExiting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      );
      
      let cleanEmail = email.trim().toLowerCase();
      let detectedRole = "student";
      
      if (cleanEmail.includes("admin")) detectedRole = "admin";
      else if (cleanEmail.includes("teacher")) detectedRole = "teacher";
      else if (cleanEmail.includes("parent")) detectedRole = "parent";
      
      const isDemo = cleanEmail.includes("admin") || cleanEmail.includes("teacher") || cleanEmail.includes("student") || cleanEmail.includes("parent") || cleanEmail.endsWith(".orbitus");

      if (isDemo) {
        document.cookie = `orbitus_demo_role=${detectedRole}; path=/; max-age=86400; SameSite=Lax`;
        localStorage.setItem("orbitus_mock_role", detectedRole);
        setIsExiting(true);
        setTimeout(() => {
          router.push("/dashboard");
        }, 600);
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: password || "OrbitusTest!2026",
      });

      if (signInError) throw signInError;
      
      setIsExiting(true);
      setTimeout(() => {
        router.push("/dashboard");
      }, 600);
      
    } catch (err: any) {
      setError(err.message || "Invalid credentials");
      setLoading(false);
    }
  };

  const handleInstantDemo = (targetRole: string) => {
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
    }, 600);
  };

  return (
    <div className="min-h-[100dvh] w-full bg-gray-50 text-gray-900 dark:bg-orbitus-dark dark:text-gray-900 dark:text-white selection:bg-white selection:text-white dark:text-black overflow-hidden relative font-sans flex items-center justify-center">
      
      {/* Background Ambient Glows */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-orbitus-lightBlue/[0.05] blur-[100px]" />
      
      {/* Grid Pattern Overlay */}
      <div 
        className="pointer-events-none absolute inset-0 opacity-[0.05] z-0"
        style={{
          backgroundImage: `linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)`,
          backgroundSize: '4rem 4rem',
          maskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 20%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 20%, transparent 100%)'
        }}
      />

      <div className={`relative z-10 w-full max-w-5xl flex flex-col md:flex-row items-center gap-12 p-8 transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] ${isExiting ? "opacity-0 -translate-y-8 blur-xl scale-95" : "opacity-100 translate-y-0 blur-0 scale-100"}`}>
        
        {/* Left Side: Brand Identity */}
        <div className="flex-1 flex flex-col items-center md:items-start text-center md:text-left animate-in fade-in slide-in-from-left-8 duration-1000">
          <a href="/" onClick={(e) => handleNavigation(e, "/")} className="group relative mb-8 flex items-center gap-3 rounded-full border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.02] p-1.5 pr-4 backdrop-blur-2xl transition-all hover:bg-white/[0.05]">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-900 dark:bg-white text-white dark:text-black">
              <ArrowRight className="h-3 w-3 rotate-180" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-600 dark:text-white/70">
              Go Back
            </span>
          </a>
          
          <OrbitusAnimatedLogo className="h-40 w-40 text-gray-900 dark:text-white mb-8 opacity-20 hidden md:block" />
          
          <h1 className="text-4xl md:text-5xl font-medium tracking-tighter mb-6 leading-tight">
            Welcome <br />
            <span className="bg-gradient-to-b from-gray-900 dark:from-white to-gray-500 dark:to-white/30 bg-clip-text text-transparent italic pr-4">
              Back
            </span>
          </h1>
          <p className="text-gray-500 dark:text-white/50 leading-relaxed max-w-sm">
            Sign in to access your digital campus platform.
          </p>
        </div>

        {/* Right Side: The Login Glass Panel */}
        <div className="w-full max-w-md animate-in fade-in slide-in-from-right-8 duration-1000 delay-150">
          <div className="relative rounded-[2.5rem] border border-orbitus-gold/20 bg-white dark:bg-orbitus-blue/20 p-2 backdrop-blur-3xl shadow-[0_0_100px_-20px_rgba(197,168,128,0.1)]">
            <div className="flex flex-col rounded-[calc(2.5rem-0.5rem)] bg-white dark:bg-orbitus-dark/80 p-8 border border-gray-200 dark:border-white/5">
              
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <OrbitusLogo className="h-12 w-12 rounded-full" />
                  <span className="text-xl font-bold tracking-[0.2em] uppercase text-gray-900 dark:text-white">Orbitus</span>
                </div>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-white/40 transition-colors group-focus-within:text-orbitus-gold" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="School Email"
                      className="w-full rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 py-3.5 pl-12 pr-4 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white/30 outline-none transition-all focus:border-orbitus-gold/50 focus:bg-gray-100 dark:bg-white/10 focus:ring-4 focus:ring-orbitus-gold/10"
                    />
                  </div>
                </div>

                <div>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-white/40 transition-colors group-focus-within:text-orbitus-gold" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password"
                      className="w-full rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 py-3.5 pl-12 pr-4 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white/30 outline-none transition-all focus:border-orbitus-gold/50 focus:bg-gray-100 dark:bg-white/10 focus:ring-4 focus:ring-orbitus-gold/10"
                    />
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 text-red-400 text-xs bg-red-400/10 p-3 rounded-xl border border-red-400/20">
                    <ShieldAlert className="h-4 w-4" />
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-4 rounded-2xl bg-gray-900 dark:bg-white py-4 text-sm font-bold text-white dark:text-black uppercase tracking-widest transition-all hover:bg-gray-800 dark:hover:bg-gray-200 active:scale-95 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="mx-auto h-5 w-5 animate-spin" /> : "Sign In"}
                </button>
              </form>

              {/* Instant Demos */}
              <div className="mt-8 pt-6 border-t border-gray-200 dark:border-white/10">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-white/40">Try a Demo</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {["Admin", "Teacher", "Student", "Parent"].map((demoRole) => (
                    <button
                      key={demoRole}
                      onClick={() => handleInstantDemo(demoRole.toLowerCase())}
                      disabled={loading}
                      className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 py-2.5 text-xs font-bold text-gray-600 dark:text-white/60 transition-colors hover:bg-gray-100 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white"
                    >
                      <Sparkles className="h-3 w-3 text-orbitus-gold opacity-50" />
                      {demoRole}
                    </button>
                  ))}
                </div>
              </div>

              {/* Redefined School Onboarding Link */}
              <div className="mt-6 text-center">
                <a href="/register" onClick={(e) => handleNavigation(e, "/register")} className="text-xs font-medium text-gray-400 dark:text-white/40 hover:text-orbitus-gold transition-colors inline-flex items-center gap-1">
                  Want to register your school? <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
