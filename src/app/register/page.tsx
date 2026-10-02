"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { OrbitusLogo } from "@/components/ui/OrbitusLogo";
import { User, School, CheckCircle2, ChevronRight, ArrowRight } from "lucide-react";
import { OrbitusAnimatedLogo } from "@/components/ui/OrbitusAnimatedLogo";

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isExiting, setIsExiting] = useState(false);

  const handleNext = (e: React.MouseEvent) => {
    e.preventDefault();
    setStep((s) => Math.min(s + 1, 3));
  };
  
  const handleComplete = (e: React.FormEvent) => {
    e.preventDefault();
    setIsExiting(true);
    setTimeout(() => {
      router.push("/auth/login");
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
    <div className="min-h-[100dvh] w-full bg-gray-50 text-gray-900 dark:bg-orbitus-dark dark:text-white selection:bg-gray-900 selection:text-white dark:selection:bg-white dark:selection:text-black overflow-hidden relative font-sans flex flex-col transition-colors duration-500">
      
      {/* Background Ambient Glows */}
      <div className="pointer-events-none absolute -top-[20%] left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full bg-orbitus-lightBlue/[0.05] blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-orbitus-gold/[0.02] blur-[100px]" />

      {/* Grid Pattern Overlay */}
      <div 
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage: `linear-gradient(to right, #000000 1px, transparent 1px), linear-gradient(to bottom, #000000 1px, transparent 1px)`,
          backgroundSize: '4rem 4rem',
        }}
      />
      <div 
        className="pointer-events-none absolute inset-0 opacity-[0.05] hidden dark:block"
        style={{
          backgroundImage: `linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)`,
          backgroundSize: '4rem 4rem',
        }}
      />

      <nav className="relative z-50 flex items-center justify-between px-8 py-6 w-full max-w-7xl mx-auto">
        <a href="/" onClick={(e) => handleNavigation(e, "/")} className="flex items-center gap-3">
          <OrbitusLogo className="h-8 w-8 rounded-full" />
          <span className="text-sm font-bold tracking-[0.2em] uppercase">Orbitus</span>
        </a>
        <a href="/auth/login" onClick={(e) => handleNavigation(e, "/auth/login")} className="text-xs font-semibold tracking-widest uppercase text-gray-500 dark:text-white/50 hover:text-gray-900 dark:hover:text-white transition-colors">
          Log In Instead
        </a>
      </nav>

      <div className={`relative z-10 flex-1 flex flex-col items-center justify-center p-8 transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] ${isExiting ? "opacity-0 -translate-y-8 blur-xl scale-95" : "opacity-100 translate-y-0 blur-0 scale-100"}`}>
        
        <div className="text-center mb-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <h1 className="text-4xl md:text-5xl font-medium tracking-tighter mb-4 text-gray-900 dark:text-white">
            School <span className="bg-gradient-to-b from-gray-900 to-gray-500 dark:from-white dark:to-white/40 bg-clip-text text-transparent italic">Registration</span>
          </h1>
          <p className="text-gray-500 dark:text-white/50">Sign up your school to get started.</p>
        </div>

        <div className="w-full max-w-2xl rounded-[2.5rem] border border-gray-200 dark:border-orbitus-gold/10 bg-white dark:bg-orbitus-blue/10 p-2 backdrop-blur-3xl shadow-sm dark:shadow-[0_0_100px_-20px_rgba(197,168,128,0.05)] animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-150">
          <div className="flex h-full flex-col rounded-[calc(2.5rem-0.5rem)] bg-white dark:bg-orbitus-dark/90 border border-gray-200 dark:border-white/5 overflow-hidden">
            
            {/* Progress Bar */}
            <div className="flex items-center justify-between px-8 py-6 border-b border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/[0.02]">
              <div className={`flex items-center gap-3 transition-colors duration-500 ${step >= 1 ? 'text-orbitus-gold' : 'text-gray-400 dark:text-white/20'}`}>
                <div className={`flex h-8 w-8 items-center justify-center rounded-full border border-current text-xs font-bold ${step >= 1 ? 'bg-orbitus-gold/10 shadow-[0_0_15px_rgba(197,168,128,0.2)]' : ''}`}>1</div>
                <span className="hidden text-xs font-bold tracking-widest uppercase sm:block">Admin</span>
              </div>
              <div className={`h-px flex-1 mx-4 transition-colors duration-500 ${step >= 2 ? 'bg-orbitus-gold/50' : 'bg-gray-200 dark:bg-white/10'}`} />
              
              <div className={`flex items-center gap-3 transition-colors duration-500 ${step >= 2 ? 'text-orbitus-gold' : 'text-gray-400 dark:text-white/20'}`}>
                <div className={`flex h-8 w-8 items-center justify-center rounded-full border border-current text-xs font-bold ${step >= 2 ? 'bg-orbitus-gold/10 shadow-[0_0_15px_rgba(197,168,128,0.2)]' : ''}`}>2</div>
                <span className="hidden text-xs font-bold tracking-widest uppercase sm:block">School</span>
              </div>
              <div className={`h-px flex-1 mx-4 transition-colors duration-500 ${step >= 3 ? 'bg-orbitus-gold/50' : 'bg-gray-200 dark:bg-white/10'}`} />
              
              <div className={`flex items-center gap-3 transition-colors duration-500 ${step >= 3 ? 'text-orbitus-gold' : 'text-gray-400 dark:text-white/20'}`}>
                <div className={`flex h-8 w-8 items-center justify-center rounded-full border border-current text-xs font-bold ${step >= 3 ? 'bg-orbitus-gold/10 shadow-[0_0_15px_rgba(197,168,128,0.2)]' : ''}`}>3</div>
                <span className="hidden text-xs font-bold tracking-widest uppercase sm:block">Verify</span>
              </div>
            </div>

            {/* Forms */}
            <div className="p-8 sm:p-12 relative min-h-[400px]">
              {step === 1 && (
                <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500">
                  <div className="flex items-center gap-4 border-b border-gray-100 dark:border-white/5 pb-6">
                    <div className="rounded-2xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 p-4 shadow-inner text-gray-900 dark:text-white">
                      <User className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-xl font-medium tracking-tight text-gray-900 dark:text-white">Administrator Details</h2>
                      <p className="text-xs text-gray-500 dark:text-white/50 tracking-wide mt-1">Set up the primary admin account</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="col-span-2 sm:col-span-1 space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-white/40">First Name</label>
                      <input type="text" className="w-full rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 py-3 text-sm text-gray-900 dark:text-white outline-none transition-all focus:border-orbitus-gold/50 focus:bg-gray-50 dark:focus:bg-white/10" />
                    </div>
                    <div className="col-span-2 sm:col-span-1 space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-white/40">Last Name</label>
                      <input type="text" className="w-full rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 py-3 text-sm text-gray-900 dark:text-white outline-none transition-all focus:border-orbitus-gold/50 focus:bg-gray-50 dark:focus:bg-white/10" />
                    </div>
                    <div className="col-span-2 space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-white/40">School Email</label>
                      <input type="email" className="w-full rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 py-3 text-sm text-gray-900 dark:text-white outline-none transition-all focus:border-orbitus-gold/50 focus:bg-gray-50 dark:focus:bg-white/10" />
                    </div>
                  </div>
                  
                  <button onClick={handleNext} className="group flex w-full items-center justify-between rounded-full bg-gray-900 dark:bg-white py-3 pl-6 pr-2 transition-all hover:bg-gray-800 dark:hover:bg-gray-200 active:scale-[0.98] mt-4">
                    <span className="text-xs font-bold uppercase tracking-widest text-white dark:text-black">Continue to Step 2</span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white dark:bg-black text-gray-900 dark:text-white transition-transform group-hover:scale-105">
                      <ChevronRight className="h-4 w-4" />
                    </div>
                  </button>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500">
                  <div className="flex items-center gap-4 border-b border-gray-100 dark:border-white/5 pb-6">
                    <div className="rounded-2xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 p-4 shadow-inner text-gray-900 dark:text-white">
                      <School className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-xl font-medium tracking-tight text-gray-900 dark:text-white">School Information</h2>
                      <p className="text-xs text-gray-500 dark:text-white/50 tracking-wide mt-1">Basic information about your school</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="col-span-2 space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-white/40">School Name</label>
                      <input type="text" className="w-full rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 py-3 text-sm text-gray-900 dark:text-white outline-none transition-all focus:border-orbitus-gold/50 focus:bg-gray-50 dark:focus:bg-white/10" />
                    </div>
                    <div className="col-span-2 sm:col-span-1 space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-white/40">Board Affiliation</label>
                      <select className="w-full rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 py-3 text-sm text-gray-900 dark:text-white outline-none transition-all focus:border-orbitus-gold/50 focus:bg-gray-50 dark:focus:bg-white/10 appearance-none">
                        <option className="bg-white dark:bg-orbitus-dark">CBSE</option>
                        <option className="bg-white dark:bg-orbitus-dark">ICSE</option>
                        <option className="bg-white dark:bg-orbitus-dark">State Board</option>
                        <option className="bg-white dark:bg-orbitus-dark">International Baccalaureate</option>
                      </select>
                    </div>
                    <div className="col-span-2 sm:col-span-1 space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-white/40">Total Students</label>
                      <input type="number" placeholder="Approx" className="w-full rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 py-3 text-sm text-gray-900 dark:text-white outline-none transition-all focus:border-orbitus-gold/50 focus:bg-gray-50 dark:focus:bg-white/10 placeholder-gray-400 dark:placeholder-white/20" />
                    </div>
                  </div>
                  <div className="flex gap-4 pt-4">
                    <button onClick={() => setStep(1)} className="rounded-full border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 px-8 py-3 text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-white/60 hover:bg-gray-100 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white transition-colors">
                      Back
                    </button>
                    <button onClick={handleNext} className="group flex flex-1 items-center justify-between rounded-full bg-gray-900 dark:bg-white py-3 pl-6 pr-2 transition-all hover:bg-gray-800 dark:hover:bg-gray-200 active:scale-[0.98]">
                      <span className="text-xs font-bold uppercase tracking-widest text-white dark:text-black">Review Details</span>
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white dark:bg-black text-gray-900 dark:text-white transition-transform group-hover:scale-105">
                        <ChevronRight className="h-4 w-4" />
                      </div>
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-8 text-center animate-in fade-in slide-in-from-right-8 duration-500 flex flex-col items-center justify-center h-full">
                  <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-orbitus-gold/20 bg-orbitus-gold/10 text-orbitus-gold shadow-[0_0_40px_rgba(197,168,128,0.1)]">
                    <CheckCircle2 className="h-10 w-10" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-medium text-gray-900 dark:text-white tracking-tight">Ready to Submit</h2>
                    <p className="mt-3 text-sm text-gray-500 dark:text-white/50 max-w-sm mx-auto leading-relaxed">
                      Please review your details. Click submit to complete your school's registration request.
                    </p>
                  </div>
                  <form onSubmit={handleComplete} className="w-full pt-4">
                    <div className="flex gap-4">
                      <button type="button" onClick={() => setStep(2)} className="rounded-full border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 px-8 py-3 text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-white/60 hover:bg-gray-100 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white transition-colors">
                        Edit
                      </button>
                      <button type="submit" className="group flex flex-1 items-center justify-between rounded-full bg-orbitus-gold py-3 pl-6 pr-2 transition-all hover:brightness-110 active:scale-[0.98]">
                        <span className="text-xs font-bold uppercase tracking-widest text-white dark:text-orbitus-dark">Submit Request</span>
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white dark:bg-orbitus-dark text-orbitus-gold transition-transform group-hover:scale-105 group-hover:bg-gray-100 dark:group-hover:bg-black">
                          <ArrowRight className="h-4 w-4" />
                        </div>
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
