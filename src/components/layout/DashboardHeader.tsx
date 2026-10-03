"use client";

import { Bell, Search } from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";

import { HeaderAIChat } from "@/components/widgets/HeaderAIChat";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export function DashboardHeader() {
  const pathname = usePathname();
  
  const getPageTitle = () => {
    if (!pathname || pathname === "/" || pathname === "/dashboard") return "Dashboard";
    const path = pathname.split('/')[1];
    return path.charAt(0).toUpperCase() + path.slice(1);
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-zinc-200 dark:border-white/5 bg-white/80 dark:bg-orbitus-blue/30 px-6 backdrop-blur-xl">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-white">
          {getPageTitle()}
        </h1>
      </div>

      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="relative hidden md:block group">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-white/40 transition-colors group-focus-within:text-orbitus-gold" />
          <input 
            type="text" 
            placeholder="Search Orbitus..." 
            className="h-10 w-64 rounded-full border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 pl-9 pr-4 text-sm text-zinc-900 dark:text-white outline-none transition-all focus:border-orbitus-gold/50 focus:ring-2 focus:ring-orbitus-gold/20 placeholder:text-zinc-400 dark:placeholder:text-white/40"
          />
        </div>

        {/* AI Chatbot Button */}
        <HeaderAIChat />

        {/* Theme Toggle */}
        <ThemeToggle />

        {/* Notifications */}
        <Link href="/notices" className="relative flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 text-zinc-600 dark:text-white/70 transition-colors hover:bg-zinc-100 dark:hover:bg-white/10 hover:text-zinc-900 dark:hover:text-white">
          <Bell className="h-5 w-5" />
          <span className="absolute right-2 top-2 flex h-2 w-2 rounded-full bg-emerald-500 dark:bg-orbitus-gold ring-2 ring-white dark:ring-orbitus-dark"></span>
        </Link>

        {/* Mobile Profile Trigger */}
        <Link href="/settings" className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-100 dark:bg-white/10 border border-zinc-200 dark:border-white/20 text-zinc-900 dark:text-white font-bold md:hidden">
          U
        </Link>
      </div>
    </header>
  );
}
