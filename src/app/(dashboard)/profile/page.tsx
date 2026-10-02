"use client";

import { useCampusStore } from "@/context/CampusContext";
import { LogOut, User, Shield, Mail, Phone, MapPin, Building, Key, Bell, ShieldAlert, Briefcase, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

function PremiumCard({ children, className = "", delay = 0 }: { children: React.ReactNode, className?: string, delay?: number }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: delay, ease: [0.21, 0.47, 0.32, 0.98] }}
      className={`group relative rounded-[2rem] border border-gray-200 dark:border-white/5 bg-white/50 dark:bg-[#0a0a0a]/50 p-6 sm:p-8 transition-transform duration-700 ease-out hover:dark:border-white/10 backdrop-blur-3xl ${className}`}
    >
      <div className="pointer-events-none absolute -top-24 -right-24 h-48 w-48 rounded-full bg-orbitus-gold/5 blur-[80px] transition-opacity duration-500 group-hover:opacity-100 opacity-0" />
      {children}
    </motion.div>
  );
}

function StatRow({ label, value, icon: Icon }: { label: string, value: string, icon: any }) {
  return (
    <div className="flex items-center justify-between py-4 border-b border-gray-200 dark:border-white/5 last:border-0">
      <div className="flex items-center gap-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-50 dark:bg-white/[0.02] border border-gray-200 dark:border-white/5 text-gray-500 dark:text-white/40">
          <Icon className="h-4 w-4" strokeWidth={1.5} />
        </div>
        <span className="text-xs font-semibold uppercase tracking-widest text-gray-500 dark:text-white/50">{label}</span>
      </div>
      <span className="text-sm font-medium text-gray-900 dark:text-white">{value}</span>
    </div>
  );
}

export default function ProfilePage() {
  const { role, userId } = useCampusStore();

  const handleLogout = () => {
    document.cookie = "orbitus_demo_role=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    localStorage.removeItem("orbitus_mock_role");
    window.location.href = "/auth/login";
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-12 pb-24 pt-4">
      
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] }}
        className="flex flex-col gap-4"
      >
        <h1 className="text-4xl font-normal tracking-tighter text-gray-900 md:text-5xl lg:text-6xl dark:text-white">
          Account <span className="text-orbitus-gold italic pr-4 font-light">Settings</span>
        </h1>
        <p className="max-w-xl text-lg text-gray-500 dark:text-white/60 font-light mt-4">
          Manage your personal information, security preferences, and active sessions.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        
        {/* Left Column: Profile Card & Actions */}
        <div className="md:col-span-4 flex flex-col gap-6">
          <PremiumCard delay={0.1} className="flex flex-col items-center text-center pt-10">
            <div className="relative mb-6">
              <div className="flex h-32 w-32 items-center justify-center rounded-full border border-orbitus-gold/20 bg-orbitus-gold/[0.02]">
                <User strokeWidth={1} className="h-12 w-12 text-orbitus-gold" />
              </div>
              <div className="absolute bottom-2 right-2 h-4 w-4 rounded-full border-2 border-[#050505] bg-emerald-500" />
            </div>
            
            <h2 className="text-2xl font-light text-gray-900 dark:text-white mb-1">Demo User</h2>
            <p className="text-[10px] font-bold tracking-widest uppercase text-orbitus-gold/70 mb-8">{role}</p>
            
            <div className="w-full h-[1px] bg-gray-200 dark:bg-white/5 mb-8" />
            
            {/* The requested massive logout button */}
            <button 
              onClick={handleLogout}
              className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-[1.25rem] border border-red-500/20 bg-red-500/5 px-6 py-4 transition-all duration-500 hover:border-red-500/40 hover:bg-red-500/10 active:scale-[0.98]"
            >
              <LogOut strokeWidth={1.5} className="h-5 w-5 text-red-500 transition-transform group-hover:-translate-x-1" />
              <span className="text-xs font-bold uppercase tracking-widest text-red-500">Terminate Session</span>
            </button>
          </PremiumCard>
          
          <PremiumCard delay={0.2}>
             <h3 className="text-xs font-bold uppercase tracking-widest text-gray-900 dark:text-white/80 mb-6 flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-orbitus-gold" strokeWidth={1.5} />
                Security Status
             </h3>
             <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-white/50">2FA Status</span>
                  <span className="text-[10px] uppercase tracking-widest font-bold text-emerald-500 border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 rounded-full">Enabled</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-white/50">Last Login</span>
                  <span className="text-xs font-medium text-white/90">Today, 09:42 AM</span>
                </div>
             </div>
          </PremiumCard>
        </div>

        {/* Right Column: Information Details */}
        <div className="md:col-span-8 flex flex-col gap-6">
          <PremiumCard delay={0.15}>
            <h3 className="text-sm font-semibold uppercase tracking-widest text-gray-900 dark:text-white/80 mb-8">Personal Information</h3>
            <div className="flex flex-col">
              <StatRow icon={User} label="Full Name" value="Demo User" />
              <StatRow icon={Mail} label="Email Address" value={`demo.${role}@orbitus.edu`} />
              <StatRow icon={Phone} label="Phone Number" value="+1 (555) 019-2834" />
              <StatRow icon={MapPin} label="Address" value="482 Orbitus Way, Sector 7" />
            </div>
          </PremiumCard>

                    <PremiumCard delay={0.25}>
            <h3 className="text-sm font-semibold uppercase tracking-widest text-gray-900 dark:text-white/80 mb-8">Institutional Data</h3>
            <div className="flex flex-col">
              <StatRow icon={Building} label="Campus" value="Orbitus Central" />
              <StatRow icon={Key} label="User ID" value={userId || "USR-0000"} />
              <StatRow icon={Shield} label="Clearance Level" value={`Level ${role === 'admin' ? '4' : role === 'teacher' ? '3' : '1'}`} />
            </div>
            
            {(role === 'teacher' || role === 'admin') && (
              <div className="mt-8 pt-8 border-t border-gray-200 dark:border-white/5">
                <button onClick={() => window.location.href='/beta/hrms'} className="group flex w-full items-center justify-between rounded-[1.25rem] border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-[#050505] p-4 transition-all hover:border-orbitus-gold/30 hover:shadow-[0_0_15px_-5px_rgba(212,175,55,0.15)]">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white dark:bg-white/5 text-gray-500 dark:text-white/50 group-hover:text-orbitus-gold transition-colors">
                      <Briefcase className="h-4 w-4" strokeWidth={1.5} />
                    </div>
                    <div className="text-left">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">HRMS Portal</h4>
                      <p className="text-[10px] uppercase tracking-widest text-gray-500 dark:text-white/40 font-bold">Leave & Payroll</p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-gray-400 dark:text-white/30 transition-transform group-hover:translate-x-1 group-hover:text-orbitus-gold" />
                </button>
              </div>
            )}
          </PremiumCard>
        </div>

      </div>
    </div>
  );
}


