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

// Strictly Enforced Role-Based Navigation Maps
const NAV_MAP = {
  student: [
    { icon: Home, label: "Home", href: "/dashboard" },
    { icon: Bot, label: "AI Studio", href: "/ai" },
    { icon: BookOpen, label: "Study Studio", href: "/study" },
    { icon: Vault, label: "Vault", href: "/vault" },
    { icon: MessageSquare, label: "Teacher DM", href: "/chat" },
    { icon: Calendar, label: "Workspace", href: "/workspace" },
  ],
  teacher: [
    { icon: Home, label: "Home", href: "/dashboard" },
    { icon: Bot, label: "AI Studio", href: "/ai" },
    { icon: Vault, label: "Vault", href: "/vault" },
    { icon: MessageSquare, label: "Comms", href: "/chat" },
    { icon: Users, label: "Students", href: "/students" },
    { icon: Briefcase, label: "Workspace", href: "/workspace" },
  ],
  parent: [
    { icon: Home, label: "Home", href: "/dashboard" },
    { icon: Bot, label: "AI Studio", href: "/ai" },
    { icon: Vault, label: "Vault", href: "/vault" },
    { icon: MessageSquare, label: "Communities", href: "/chat" },
    { icon: ShieldAlert, label: "Workspace", href: "/workspace" },
  ],
  admin: [
    { icon: Home, label: "Home", href: "/dashboard" },
    { icon: Bot, label: "AI Studio", href: "/ai" },
    { icon: Vault, label: "Vault", href: "/vault" },
    { icon: Users, label: "Students", href: "/students" },
    { icon: MessageSquare, label: "Staff Comms", href: "/chat" },
    { icon: BarChart, label: "Workspace", href: "/workspace" },
  ]
};

export function DashboardSidebar() {
  const pathname = usePathname();
  const { role } = useCampusStore();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleLogout = () => {
    document.cookie = "orbitus_demo_role=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    localStorage.removeItem("orbitus_mock_role");
    window.location.href = "/auth/login";
  };

  const navItems = NAV_MAP[role as keyof typeof NAV_MAP] || NAV_MAP.student;

  return (
    <aside className="fixed bottom-0 left-0 z-50 flex h-16 w-full flex-row items-center justify-between border-t border-gray-100 dark:border-white/5 bg-white dark:bg-[#050505] px-4 md:absolute md:h-full md:w-[5.5rem] md:flex-col md:justify-start md:border-r md:border-t-0 md:px-0 md:py-8 shadow-[10px_0_40px_-15px_rgba(0,0,0,0.03)] dark:shadow-none transition-colors duration-500">
      
      {/* Brand Icon */}
      <div className="hidden md:flex w-full justify-center pb-10 border-b border-gray-100 dark:border-white/5 mb-8">
        <Link href="/" className="group flex h-[42px] w-[42px] items-center justify-center rounded-[1rem] border border-gray-200 dark:border-white/10 bg-gray-50/50 dark:bg-transparent transition-transform duration-500 hover:scale-105 active:scale-95 hover:border-gray-300 dark:hover:border-white/20">
          <OrbitusAnimatedLogo  className="h-8 w-8 text-gray-900 dark:text-white transition-transform duration-500 group-hover:scale-110" />
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="relative flex w-full flex-1 flex-row items-center justify-around md:flex-col md:justify-start md:gap-6 overflow-y-auto hide-scrollbar px-2">
        {isClient && navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          const Icon = item.icon;
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group relative flex flex-col md:h-[46px] md:w-[46px] items-center justify-center rounded-xl md:rounded-[1rem] transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)]",
                isActive 
                  ? "text-[#946E1E] dark:text-orbitus-gold border-amber-500/30 dark:border-orbitus-gold/30 bg-amber-500/[0.08] dark:bg-transparent shadow-[0_0_20px_-5px_rgba(212,175,55,0.15)] dark:shadow-[0_0_30px_-5px_rgba(212,175,55,0.15)]" 
                  : "text-zinc-400 dark:text-white/40 hover:text-zinc-900 dark:hover:text-white border border-transparent"
              )}
              title={item.label}
            >
              <Icon strokeWidth={isActive ? 1.5 : 1} className={cn("h-5 w-5 md:h-[22px] md:w-[22px] transition-transform duration-500", isActive ? "scale-105" : "group-hover:scale-110")} />
              
              <span className="mt-1 text-[10px] font-medium md:hidden">{item.label.split(' ')[0]}</span>
              
              {/* Animated Gold Dot - unique layoutId scoped to nav */}
              {isActive && (
                <motion.span 
                  layoutId="navTabDot"
                  className="hidden md:block absolute -right-[4px] top-1/2 -translate-y-1/2 h-[6px] w-[6px] rounded-full bg-[#946E1E] dark:bg-orbitus-gold shadow-[0_0_8px_rgba(212,175,55,1)]"
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Settings, Profile & Logout */}
      <div className="hidden md:flex w-full flex-col items-center gap-6 pt-8 mt-auto border-t border-gray-100 dark:border-white/5">
        
        {/* Profile Link */}
        <Link
          href="/profile"
          className={cn(
            "group relative flex h-[46px] w-[46px] items-center justify-center rounded-[1rem] transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)]",
            pathname === "/profile" 
              ? "text-[#946E1E] dark:text-orbitus-gold border-amber-500/30 dark:border-orbitus-gold/30 bg-amber-500/[0.08] dark:bg-transparent shadow-[0_0_20px_-5px_rgba(212,175,55,0.15)] dark:shadow-[0_0_30px_-5px_rgba(212,175,55,0.15)]" 
              : "text-zinc-400 dark:text-white/40 hover:text-zinc-900 dark:hover:text-white border border-transparent"
          )}
        >
          <User strokeWidth={pathname === "/profile" ? 1.5 : 1} className="h-[22px] w-[22px] transition-transform duration-700 group-hover:scale-110" />
          {pathname === "/profile" && (
            <motion.span 
              layoutId="navTabDot"
              className="hidden md:block absolute -right-[4px] top-1/2 -translate-y-1/2 h-[6px] w-[6px] rounded-full bg-[#946E1E] dark:bg-orbitus-gold shadow-[0_0_8px_rgba(212,175,55,1)]"
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
            />
          )}
        </Link>

        {/* Settings Link */}
        <Link
          href="/settings"
          className={cn(
            "group relative flex h-[46px] w-[46px] items-center justify-center rounded-[1rem] transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)]",
            pathname === "/settings" 
              ? "text-[#946E1E] dark:text-orbitus-gold border-amber-500/30 dark:border-orbitus-gold/30 bg-amber-500/[0.08] dark:bg-transparent shadow-[0_0_20px_-5px_rgba(212,175,55,0.15)] dark:shadow-[0_0_30px_-5px_rgba(212,175,55,0.15)]" 
              : "text-zinc-400 dark:text-white/40 hover:text-zinc-900 dark:hover:text-white border border-transparent"
          )}
        >
          <Settings strokeWidth={pathname === "/settings" ? 1.5 : 1} className="h-[22px] w-[22px] transition-transform duration-700 group-hover:rotate-90" />
          {pathname === "/settings" && (
            <motion.span 
              layoutId="navTabDot"
              className="hidden md:block absolute -right-[4px] top-1/2 -translate-y-1/2 h-[6px] w-[6px] rounded-full bg-[#946E1E] dark:bg-orbitus-gold shadow-[0_0_8px_rgba(212,175,55,1)]"
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
            />
          )}
        </Link>
        
        {/* Logout Link */}
        <button
          onClick={handleLogout}
          className="group flex h-[46px] w-[46px] items-center justify-center rounded-[1rem] border border-transparent text-gray-400 dark:text-white/40 hover:bg-red-500/5 hover:text-red-500 hover:border-red-500/20 transition-all duration-500"
        >
          <LogOut strokeWidth={1} className="h-[22px] w-[22px] transition-transform duration-500 group-hover:-translate-x-1" />
        </button>
      </div>
    </aside>
  );
}







