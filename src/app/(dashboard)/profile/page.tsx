"use client";

import { useState, useEffect } from "react";
import { useCampusStore } from "@/context/CampusContext";
import { LogOut, User, Shield, Mail, Phone, MapPin, Building, Key, Bell, ShieldAlert, Briefcase, ChevronRight, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { createBrowserClient } from "@supabase/ssr";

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
      <span className="text-sm font-medium text-gray-900 dark:text-white truncate max-w-[280px] text-right font-mono sm:font-sans">{value}</span>
    </div>
  );
}

export default function ProfilePage() {
  const { role, userId, currentSchool } = useCampusStore();
  const [loading, setLoading] = useState(true);

  const [profile, setProfile] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    schoolBranch: "",
    userId: userId || "",
    roleLabel: "ADMIN",
    clearanceLevel: "Level 4",
    isSuperAdmin: false,
    avatarUrl: "",
    lastLogin: "Active Now",
  });

  useEffect(() => {
    async function loadUserProfile() {
      try {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
        if (!supabaseUrl || !supabaseAnonKey) {
          setLoading(false);
          return;
        }
        const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey);

        const { data: { user } } = await supabase.auth.getUser();

        if (user && user.email) {
          const userEmail = user.email.toLowerCase();
          const isSuper = userEmail === "arnavshesh@gmail.com";
          const metaName = user.user_metadata?.full_name || user.user_metadata?.name || user.user_metadata?.user_name;
          const metaAvatar = user.user_metadata?.avatar_url || user.user_metadata?.picture || "";
          
          let lastSignInText = "Active Now";
          if (user.last_sign_in_at) {
            try {
              const dt = new Date(user.last_sign_in_at);
              lastSignInText = dt.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + ", " + dt.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
            } catch {}
          }

          // 1. Fetch user record from public.users with joined school
          const { data: userRecords } = await supabase
            .from("users")
            .select("id, school_id, email, phone, full_name, role, avatar_url, schools(id, name, city, phone)")
            .or(`id.eq.${user.id},auth_id.eq.${user.id},email.eq.${userEmail}`)
            .limit(1);

          const userRec = userRecords?.[0];
          const userSchoolFromRel = (userRec as any)?.schools;

          // 2. Also check direct school record if user is the school registrant
          const { data: directSchools } = await supabase
            .from("schools")
            .select("id, name, city, phone, config")
            .eq("email", userEmail)
            .limit(1);

          const directSchool = directSchools?.[0];

          const resolvedSchoolName = 
            directSchool?.name || 
            userSchoolFromRel?.name || 
            user.user_metadata?.school_name || 
            (currentSchool?.name && currentSchool.name !== "MAD School" ? currentSchool.name : null) ||
            (isSuper ? "Arnav Shesh Institution" : "Active Institution");

          const resolvedAdminName = 
            userRec?.full_name || 
            directSchool?.config?.admin_name || 
            metaName || 
            (isSuper ? "Arnav Shesh" : userEmail.split("@")[0]);

          const resolvedPhone = 
            userRec?.phone || 
            directSchool?.phone || 
            user.user_metadata?.phone || 
            "+91 (Verified)";

          const resolvedCity = 
            directSchool?.city || 
            userSchoolFromRel?.city || 
            "Main Sector";

          const resolvedRole = isSuper 
            ? "SUPER ADMIN" 
            : ((userRec?.role || user.user_metadata?.role || role || "admin").toUpperCase());

          const resolvedAvatar = userRec?.avatar_url || metaAvatar;

          const resolvedClearance = isSuper 
            ? "Root Level" 
            : resolvedRole === "ADMIN" 
              ? "Level 4 (Principal)" 
              : resolvedRole === "TEACHER" 
                ? "Level 3 (Academic Staff)" 
                : "Level 1 (Member)";

          setProfile({
            fullName: resolvedAdminName,
            email: user.email,
            phone: resolvedPhone,
            address: resolvedCity,
            schoolBranch: resolvedSchoolName,
            userId: user.id,
            roleLabel: resolvedRole,
            clearanceLevel: resolvedClearance,
            isSuperAdmin: isSuper,
            avatarUrl: resolvedAvatar,
            lastLogin: lastSignInText,
          });
        } else {
          // Fallback if no active auth session
          const storedRole = localStorage.getItem("orbitus_mock_role") || "admin";
          setProfile({
            fullName: "Verified Member",
            email: "member@orbitus.study",
            phone: "+91 98765 43210",
            address: currentSchool?.city || "Central Sector",
            schoolBranch: currentSchool?.name || "Active Institution",
            userId: userId || "USR-MEMBER-01",
            roleLabel: storedRole.toUpperCase(),
            clearanceLevel: "Level 4",
            isSuperAdmin: false,
            avatarUrl: "",
            lastLogin: "Today",
          });
        }
      } catch (err) {
        console.error("Profile fetch error:", err);
      } finally {
        setLoading(false);
      }
    }

    loadUserProfile();
  }, [role, userId, currentSchool]);

  const handleLogout = async () => {
    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (supabaseUrl && supabaseAnonKey) {
        const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey);
        await supabase.auth.signOut();
      }
    } catch (err) {
      console.error("Sign out error:", err);
    }
    document.cookie = "orbitus_demo_role=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    document.cookie = "orbitus_tenant_slug=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    localStorage.removeItem("orbitus_mock_role");
    localStorage.removeItem("orbitus_students");
    sessionStorage.clear();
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
              <div className="flex h-32 w-32 items-center justify-center rounded-full border border-orbitus-gold/20 bg-orbitus-gold/[0.02] overflow-hidden">
                {profile.avatarUrl ? (
                  <img src={profile.avatarUrl} alt={profile.fullName} className="h-full w-full object-cover rounded-full" />
                ) : (
                  <User strokeWidth={1} className="h-12 w-12 text-orbitus-gold" />
                )}
              </div>
              <div className="absolute bottom-2 right-2 h-4 w-4 rounded-full border-2 border-[#050505] bg-emerald-500" />
            </div>
            
            <h2 className="text-2xl font-light text-gray-900 dark:text-white mb-1">{profile.fullName || (loading ? "..." : "Orbitus Member")}</h2>
            <p className="text-[10px] font-bold tracking-widest uppercase text-orbitus-gold/70 mb-8">{profile.roleLabel}</p>
            
            <div className="w-full h-[1px] bg-gray-200 dark:bg-white/5 mb-8" />
            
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
                  <span className="text-[10px] uppercase tracking-widest font-bold text-emerald-500 border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 rounded-full">Active</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-white/50">Account Type</span>
                  <span className="text-xs font-medium text-white/90">{profile.isSuperAdmin ? "Super Admin" : "Verified Institution"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-white/50">Last Login</span>
                  <span className="text-xs font-mono text-white/70">{profile.lastLogin}</span>
                </div>
             </div>
          </PremiumCard>
        </div>

        {/* Right Column: Information Details */}
        <div className="md:col-span-8 flex flex-col gap-6">
          <PremiumCard delay={0.15}>
            <h3 className="text-sm font-semibold uppercase tracking-widest text-gray-900 dark:text-white/80 mb-8">Personal Information</h3>
            <div className="flex flex-col">
              <StatRow icon={User} label="Full Name" value={profile.fullName || (loading ? "..." : "Not specified")} />
              <StatRow icon={Mail} label="Email Address" value={profile.email || (loading ? "..." : "Not specified")} />
              <StatRow icon={Phone} label="Phone Number" value={profile.phone || (loading ? "..." : "Not specified")} />
              <StatRow icon={MapPin} label="Address" value={profile.address || (loading ? "..." : "Not specified")} />
            </div>
          </PremiumCard>

          <PremiumCard delay={0.25}>
            <h3 className="text-sm font-semibold uppercase tracking-widest text-gray-900 dark:text-white/80 mb-8">Institutional Data</h3>
            <div className="flex flex-col">
              <StatRow icon={Building} label="School Branch" value={profile.schoolBranch || (loading ? "..." : "Active Institution")} />
              <StatRow icon={Key} label="User ID" value={profile.userId || (loading ? "..." : "USR-PENDING")} />
              <StatRow icon={Shield} label="Clearance Level" value={profile.clearanceLevel} />
            </div>
            
            {profile.isSuperAdmin && (
              <div className="mt-8 pt-8 border-t border-gray-200 dark:border-white/5">
                <button 
                  onClick={() => window.location.href='/platform/institutions'} 
                  className="group flex w-full items-center justify-between rounded-[1.25rem] border border-amber-500/20 bg-amber-500/5 p-4 transition-all hover:border-orbitus-gold/40 hover:shadow-[0_0_15px_-5px_rgba(212,175,55,0.2)]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-orbitus-gold">
                      <Shield className="h-5 w-5" />
                    </div>
                    <div className="text-left">
                      <h4 className="text-sm font-semibold text-white">Super Admin Approvals</h4>
                      <p className="text-[10px] uppercase tracking-widest text-orbitus-gold/80 font-bold">Review Pending Schools</p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-orbitus-gold transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            )}
          </PremiumCard>
        </div>

      </div>
    </div>
  );
}
