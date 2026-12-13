"use client";

import { useState, useEffect } from "react";
import { Settings, Shield, Bell, User, Key, Loader2, CheckCircle2 } from "lucide-react";
import { useCampusStore } from "../../../context/CampusContext";
import { createSupabaseBrowserClient } from "../../../lib/supabase/client";
import OneSignalPreferences from "@/components/notifications/OneSignalPreferences";
import { motion } from "framer-motion";
import { PremiumCard } from "@/components/ui/PremiumCard";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");
  const { userId } = useCampusStore();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  
  const [profile, setProfile] = useState({
    firstName: "",
    lastName: "",
    email: "",
    admissionNo: "",
    avatarUrl: ""
  });

  useEffect(() => {
    async function loadProfile() {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setLoading(false);
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();
      const currentUserId = user?.id || userId;

      if (!currentUserId && !user?.email) {
        setLoading(false);
        return;
      }

      const userEmail = user?.email?.toLowerCase();
      const metaName = user?.user_metadata?.full_name || user?.user_metadata?.name;
      const metaAvatar = user?.user_metadata?.avatar_url || user?.user_metadata?.picture;

      // 1. Load from public.users table
      const filter = currentUserId
        ? `id.eq.${currentUserId},auth_id.eq.${currentUserId}${userEmail ? `,email.eq.${userEmail}` : ""}`
        : `email.eq.${userEmail}`;

      const { data: userRecords } = await supabase
        .from('users')
        .select('full_name, email, avatar_url')
        .or(filter)
        .limit(1);

      const userData = userRecords?.[0];
      const resolvedName = userData?.full_name || metaName || (userEmail ? userEmail.split('@')[0] : "Verified Member");
      const parts = resolvedName.split(" ");

      setProfile(p => ({
        ...p,
        firstName: parts[0] || "",
        lastName: parts.slice(1).join(" ") || "",
        email: userData?.email || userEmail || p.email,
        avatarUrl: userData?.avatar_url || metaAvatar || ""
      }));

      // Try to load student admission_no if applicable
      if (currentUserId) {
        const { data: studentData } = await supabase
          .from('students')
          .select('admission_no')
          .eq('user_id', currentUserId)
          .maybeSingle();
          
        if (studentData?.admission_no) {
          setProfile(p => ({ ...p, admissionNo: studentData.admission_no }));
        }
      }
      
      setLoading(false);
    }
    
    loadProfile();
  }, [userId]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (supabase) {
        const { data: { user } } = await supabase.auth.getUser();
        const currentUserId = user?.id || userId;
        const fullName = `${profile.firstName} ${profile.lastName}`.trim();

        if (currentUserId) {
          await supabase
            .from('users')
            .update({
              full_name: fullName,
              updated_at: new Date().toISOString()
            })
            .or(`id.eq.${currentUserId},auth_id.eq.${currentUserId}`);
        }

        if (user) {
          await supabase.auth.updateUser({
            data: { full_name: fullName }
          });
        }
      }
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error("Save profile error:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col space-y-6 overflow-y-auto pr-2 pb-10">
      
      {/* Page Header */}
      <motion.div initial={{opacity:0, y:20}} animate={{opacity:1, y:0}}>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
          <Settings className="h-6 w-6 text-emerald-500" />
          Settings
        </h1>
        <p className="text-sm text-gray-500 mt-1">Manage your account preferences and security.</p>
      </motion.div>

      <div className="flex flex-1 flex-col gap-6 lg:flex-row">
        
        {/* Left Sidebar */}
        <motion.div initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{delay: 0.1}} className="w-full lg:w-64 shrink-0">
          <nav className="flex flex-col gap-1">
            <button 
              onClick={() => setActiveTab("profile")}
              className={`flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${activeTab === "profile" ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" : "text-gray-600 hover:bg-gray-50 dark:text-white/50 dark:hover:bg-gray-800"}`}
            >
              <User className="h-4 w-4" /> Account Profile
            </button>
            <button 
              onClick={() => setActiveTab("security")}
              className={`flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${activeTab === "security" ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" : "text-gray-600 hover:bg-gray-50 dark:text-white/50 dark:hover:bg-gray-800"}`}
            >
              <Shield className="h-4 w-4" /> Security
            </button>
            <button 
              onClick={() => setActiveTab("notifications")}
              className={`flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${activeTab === "notifications" ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" : "text-gray-600 hover:bg-gray-50 dark:text-white/50 dark:hover:bg-gray-800"}`}
            >
              <Bell className="h-4 w-4" /> Notifications
            </button>
            <button 
              onClick={() => setActiveTab("apps")}
              className={`flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${activeTab === "apps" ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" : "text-gray-600 hover:bg-gray-50 dark:text-white/50 dark:hover:bg-gray-800"}`}
            >
              <Key className="h-4 w-4" /> Connected Apps
            </button>
          </nav>
        </motion.div>

        {/* Right Content Area */}
        <PremiumCard 
          className="flex-1 relative min-h-[500px]"
          innerClassName="p-6 sm:p-8"
        >
          {loading ? (
            <div className="absolute inset-0 flex items-center justify-center">
               <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
            </div>
          ) : (
            <>
              {activeTab === "profile" && (
                <div className="animate-in fade-in slide-in-from-bottom-2">
                  <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">Account Profile</h2>
                  <div className="mt-6 max-w-xl space-y-6">
                    
                    {/* Avatar Section */}
                    <div className="flex items-center gap-6">
                      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-2xl font-bold text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400">
                        {profile.firstName.charAt(0) || "U"}
                      </div>
                      <div>
                        <button className="rounded-lg border bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300 transition-colors">
                          Change Avatar
                        </button>
                        <p className="mt-2 text-xs text-zinc-500">JPG, GIF or PNG. Max size of 800K</p>
                      </div>
                    </div>

                    {/* Form Fields */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="col-span-2 sm:col-span-1">
                        <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">First Name</label>
                        <input 
                          type="text" 
                          value={profile.firstName} 
                          onChange={(e) => setProfile(p => ({...p, firstName: e.target.value}))}
                          className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 dark:border-white/10 dark:bg-white/[0.02] px-4 py-3 outline-none focus:border-orbitus-gold/50 focus:ring-2 focus:ring-orbitus-gold/20 text-sm dark:text-white" 
                        />
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Last Name</label>
                        <input 
                          type="text" 
                          value={profile.lastName} 
                          onChange={(e) => setProfile(p => ({...p, lastName: e.target.value}))}
                          className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 dark:border-white/10 dark:bg-white/[0.02] px-4 py-3 outline-none focus:border-orbitus-gold/50 focus:ring-2 focus:ring-orbitus-gold/20 text-sm dark:text-white" 
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Email Address</label>
                        <input 
                          type="email" 
                          value={profile.email} 
                          onChange={(e) => setProfile(p => ({...p, email: e.target.value}))}
                          className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 dark:border-white/10 dark:bg-white/[0.02] px-4 py-3 outline-none focus:border-orbitus-gold/50 focus:ring-2 focus:ring-orbitus-gold/20 text-sm dark:text-white" 
                        />
                      </div>
                    </div>
                    
                    <div className="border-t pt-6 dark:border-white/10 flex items-center gap-4">
                      <button 
                        onClick={handleSave}
                        disabled={saving}
                        className="inline-flex items-center justify-center min-w-[120px] rounded-lg bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 px-6 py-2.5 text-sm font-medium transition-colors disabled:opacity-70"
                      >
                        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Changes"}
                      </button>
                      {saveSuccess && (
                        <span className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400 animate-in fade-in">
                          <CheckCircle2 className="h-4 w-4" /> Saved successfully
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "security" && (
                <div className="animate-in fade-in slide-in-from-bottom-2">
                  <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">Security Settings</h2>
                  <p className="mt-4 text-sm text-zinc-500">Security configurations will appear here.</p>
                </div>
              )}

              {activeTab === "notifications" && (
                <div className="animate-in fade-in slide-in-from-bottom-2">
                  <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">Notification Preferences</h2>
                  <p className="mt-2 mb-6 text-sm text-zinc-500">Configure how and when you receive school alerts on this device.</p>
                  
                  <div className="max-w-xl">
                    <OneSignalPreferences />
                  </div>
                </div>
              )}

              {activeTab === "apps" && (
                <div className="animate-in fade-in slide-in-from-bottom-2">
                  <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-6">Connected Apps</h2>
                  
                  <div className="rounded-xl border border-zinc-200 dark:border-white/10 p-5 bg-zinc-50 dark:bg-white/[0.02]">
                    <h3 className="mb-2 text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                      <svg className="h-5 w-5 text-[#229ED9]" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69.01-.03.01-.14-.07-.18-.08-.05-.18-.02-.26 0-.11.03-1.84 1.18-5.18 3.44-.49.33-.93.5-1.33.49-.44-.01-1.28-.25-1.91-.45-.77-.24-1.38-.37-1.33-.78.03-.22.34-.44.93-.68 3.65-1.59 6.09-2.64 7.33-3.15 3.49-1.46 4.22-1.72 4.69-1.73.1 0 .34.02.49.14.13.1.18.25.19.38.01.07.01.16 0 .2z"/></svg>
                      Telegram Notifications
                    </h3>
                    <p className="mb-5 text-xs text-zinc-500 max-w-sm leading-relaxed">
                      Link your Telegram account to instantly receive priority circulars, attendance alerts, and secure login OTPs right on your phone.
                    </p>
                    <a
                      href={`https://t.me/OrbitusAlertsBot?start=${profile.admissionNo || userId || "connect"}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-[#229ED9] hover:bg-[#1E88E5] text-white px-5 py-2.5 rounded-lg font-medium transition-transform active:scale-95 text-sm shadow-sm"
                    >
                      Connect Telegram Account
                    </a>
                  </div>
                </div>
              )}
            </>
          )}
        </PremiumCard>
      </div>
    </div>
  );
}
