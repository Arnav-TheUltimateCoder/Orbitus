"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  MessageSquare, Home, BookOpen, Calendar, Bot, HardDrive, Settings, Bell, User, LogOut, 
  Users, CheckSquare, Bus, CreditCard, BarChart, ShieldAlert, GraduationCap, MapPin, 
  Store, HelpCircle, Image as ImageIcon, Briefcase, FileText, AlertTriangle, UserPlus, FileSpreadsheet,
  Vault
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCampusStore } from "@/context/CampusContext";
import { useEffect, useState } from "react";
import { OrbitusAnimatedLogo } from "@/components/ui/OrbitusAnimatedLogo";
import { motion } from "framer-motion";
import { createBrowserClient } from "@supabase/ssr";

// Strictly Enforced Role-Based Navigation Maps
const NAV_MAP = {
  student: [
    { icon: Home, label: "Home", href: "/dashboard" },
    { icon: Bot, label: "OrbAI Studio", href: "/ai" },
    { icon: BookOpen, label: "Study Studio", href: "/study" },
    { icon: Vault, label: "Vault", href: "/vault" },
    { icon: MessageSquare, label: "Teacher DM", href: "/chat" },
    { icon: Calendar, label: "Workspace", href: "/workspace" },
  ],
  teacher: [
    { icon: Home, label: "Home", href: "/dashboard" },
    { icon: Bot, label: "OrbAI Studio", href: "/ai" },
    { icon: Vault, label: "Vault", href: "/vault" },
    { icon: MessageSquare, label: "Comms", href: "/chat" },
    { icon: Users, label: "Students", href: "/students" },
    { icon: Briefcase, label: "Workspace", href: "/workspace" },
  ],
  parent: [
    { icon: Home, label: "Home", href: "/dashboard" },
    { icon: Bot, label: "OrbAI Studio", href: "/ai" },
    { icon: Vault, label: "Vault", href: "/vault" },
    { icon: MessageSquare, label: "Communities", href: "/chat" },
    { icon: ShieldAlert, label: "Workspace", href: "/workspace" },
  ],
  admin: [
    { icon: Home, label: "Home", href: "/dashboard" },
    { icon: Bot, label: "OrbAI Studio", href: "/ai" },
    { icon: Vault, label: "Vault", href: "/vault" },
    { icon: Users, label: "Students", href: "/students" },
    { icon: MessageSquare, label: "Staff Comms", href: "/chat" },
    { icon: BarChart, label: "Workspace", href: "/workspace" },
  ],
  receptionist: [
    { icon: Home, label: "Home", href: "/dashboard" },
    { icon: Users, label: "Admissions", href: "/students" },
    { icon: Calendar, label: "Appointments", href: "/appointments" },
    { icon: ShieldAlert, label: "Visitors", href: "/visitors" },
    { icon: FileText, label: "Documents", href: "/vault" },
    { icon: Briefcase, label: "Workspace", href: "/workspace" },
  ],
  admissions_officer: [
    { icon: Home, label: "Home", href: "/dashboard" },
    { icon: Users, label: "Admissions", href: "/students" },
    { icon: Calendar, label: "Appointments", href: "/appointments" },
    { icon: FileText, label: "Documents", href: "/vault" },
    { icon: Briefcase, label: "Workspace", href: "/workspace" },
  ],
  accountant: [
    { icon: Home, label: "Home", href: "/dashboard" },
    { icon: BarChart, label: "Accounting", href: "/accounting" },
    { icon: CreditCard, label: "Fees", href: "/fees" },
    { icon: BarChart, label: "Reports", href: "/reports" },
    { icon: FileSpreadsheet, label: "Workspace", href: "/workspace" },
  ],
  driver: [
    { icon: Home, label: "Home", href: "/dashboard" },
    { icon: Bus, label: "Driver", href: "/driver" },
    { icon: ShieldAlert, label: "Safety", href: "/safety" },
    { icon: Briefcase, label: "Workspace", href: "/workspace" },
  ]
};

export function DashboardSidebar() {
  const pathname = usePathname();
  const { role } = useCampusStore();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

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

  const navItems = NAV_MAP[role as keyof typeof NAV_MAP] || NAV_MAP.student;

  return (
    <aside className="fixed bottom-0 left-0 z-50 flex h-16 w-full flex-row items-center justify-between border-t border-[#E6DEC8] dark:border-white/[0.08] bg-[#FBF7EE]/95 dark:bg-[#07070A]/95 backdrop-blur-2xl px-4 md:absolute md:h-full md:w-[5.5rem] md:flex-col md:justify-start md:border-r md:border-t-0 md:px-0 md:py-8 shadow-sm dark:shadow-[10px_0_40px_rgba(0,0,0,0.5)] transition-colors duration-500">
      
      {/* Brand Icon */}
      <div className="hidden md:flex w-full justify-center pb-8 border-b border-[#E6DEC8] dark:border-white/[0.08] mb-6">
        <Link href="/" className="group flex h-[44px] w-[44px] items-center justify-center overflow-hidden rounded-full border border-[#E6DEC8] dark:border-white/10 transition-all duration-500 hover:scale-105 active:scale-95 hover:border-orbitus-gold/40 shadow-sm">
          <img src="/orbitus-icon.jpg" alt="Orbitus" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="relative flex w-full flex-1 flex-row items-center justify-around md:flex-col md:justify-start md:gap-5 overflow-y-auto hide-scrollbar px-2">
        {isClient && navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          const Icon = item.icon;
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group relative flex flex-col md:h-[48px] md:w-[48px] items-center justify-center rounded-xl md:rounded-[1.2rem] transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]",
                isActive 
                  ? "text-orbitus-gold border border-orbitus-gold/30 bg-orbitus-gold/10 shadow-[0_0_25px_rgba(212,175,55,0.2)]" 
                  : "text-[#57534E] dark:text-white/40 hover:text-[#1C1917] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.04] border border-transparent"
              )}
              title={item.label}
            >
              <Icon strokeWidth={isActive ? 1.75 : 1.25} className={cn("h-5 w-5 md:h-[22px] md:w-[22px] transition-transform duration-500", isActive ? "scale-105" : "group-hover:scale-110")} />
              
              <span className="mt-1 text-[10px] font-medium md:hidden">{item.label.split(' ')[0]}</span>
              
              {/* Animated Gold Indicator */}
              {isActive && (
                <motion.span 
                  layoutId="navTabDot"
                  className="hidden md:block absolute -right-[4px] top-1/2 -translate-y-1/2 h-[6px] w-[6px] rounded-full bg-orbitus-gold shadow-[0_0_10px_rgba(212,175,55,1)]"
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Settings, Profile & Logout */}
      <div className="hidden md:flex w-full flex-col items-center gap-5 pt-6 mt-auto border-t border-white/[0.08]">
        
        {/* Profile Link */}
        <Link
          href="/profile"
          className={cn(
            "group relative flex h-[46px] w-[46px] items-center justify-center rounded-[1rem] transition-all duration-500",
            pathname === "/profile" 
              ? "text-orbitus-gold border border-orbitus-gold/30 bg-orbitus-gold/10 shadow-[0_0_20px_rgba(212,175,55,0.2)]" 
              : "text-[#57534E] dark:text-white/40 hover:text-[#1C1917] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.04] border border-transparent"
          )}
        >
          <User strokeWidth={pathname === "/profile" ? 1.75 : 1.25} className="h-[22px] w-[22px] transition-transform duration-500 group-hover:scale-110" />
          {pathname === "/profile" && (
            <motion.span 
              layoutId="navTabDot"
              className="hidden md:block absolute -right-[4px] top-1/2 -translate-y-1/2 h-[6px] w-[6px] rounded-full bg-orbitus-gold shadow-[0_0_10px_rgba(212,175,55,1)]"
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
            />
          )}
        </Link>

        {/* Settings Link */}
        <Link
          href="/settings"
          className={cn(
            "group relative flex h-[46px] w-[46px] items-center justify-center rounded-[1rem] transition-all duration-500",
            pathname === "/settings" 
              ? "text-orbitus-gold border border-orbitus-gold/30 bg-orbitus-gold/10 shadow-[0_0_20px_rgba(212,175,55,0.2)]" 
              : "text-[#57534E] dark:text-white/40 hover:text-[#1C1917] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.04] border border-transparent"
          )}
        >
          <Settings strokeWidth={pathname === "/settings" ? 1.75 : 1.25} className="h-[22px] w-[22px] transition-transform duration-500 group-hover:rotate-90" />
          {pathname === "/settings" && (
            <motion.span 
              layoutId="navTabDot"
              className="hidden md:block absolute -right-[4px] top-1/2 -translate-y-1/2 h-[6px] w-[6px] rounded-full bg-orbitus-gold shadow-[0_0_10px_rgba(212,175,55,1)]"
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
            />
          )}
        </Link>
        
        {/* Logout Link */}
        <button
          onClick={handleLogout}
          className="group flex h-[46px] w-[46px] items-center justify-center rounded-[1rem] border border-transparent text-[#57534E] dark:text-white/40 hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400 hover:border-red-500/20 transition-all duration-500"
          title="Sign out"
        >
          <LogOut strokeWidth={1.25} className="h-[22px] w-[22px] transition-transform duration-500 group-hover:-translate-x-0.5" />
        </button>
      </div>
    </aside>
  );
}







