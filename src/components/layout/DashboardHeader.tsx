"use client";

import { useState, useEffect } from "react";
import { Bell, Search } from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";

import { HeaderAIChat } from "@/components/widgets/HeaderAIChat";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { useConnectionStatus } from "@/hooks/useConnectionStatus";

export function DashboardHeader() {
  const pathname = usePathname();
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const { status, queued } = useConnectionStatus();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);
  
  const getPageTitle = () => {
    if (!pathname || pathname === "/" || pathname === "/dashboard") return "Dashboard";
    const path = pathname.split('/')[1];
    return path.charAt(0).toUpperCase() + path.slice(1);
  };

  return (
    <>
      <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-white/[0.08] bg-[#07070A]/85 px-6 backdrop-blur-2xl">
        <div className="flex items-center gap-4">
          <span
            className={`hidden items-center rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider lg:inline-flex ${
              status === "Online · Synced"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                : queued > 0
                  ? "border-amber-500/30 bg-amber-500/10 text-amber-400"
                  : "border-white/10 bg-white/[0.03] text-zinc-400"
            }`}
          >
            {status}
          </span>
          <h1 className="text-xl font-medium tracking-tight text-white">
            {getPageTitle()}
          </h1>
        </div>

        <div className="flex items-center gap-4">
          {/* Quick Search Menu Trigger */}
          <button
            onClick={() => setIsCommandOpen(true)}
            className="relative hidden md:flex items-center justify-between h-10 w-64 rounded-full border border-white/10 bg-white/[0.03] px-3.5 text-sm text-white/50 transition-all hover:border-orbitus-gold/40 hover:bg-white/[0.06] hover:text-white group text-left shadow-sm"
          >
            <div className="flex items-center gap-2.5">
              <Search className="h-4 w-4 text-white/40 group-hover:text-orbitus-gold transition-colors" />
              <span className="text-xs">Search Orbitus...</span>
            </div>
            <kbd className="flex items-center gap-0.5 rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] font-mono text-white/40 group-hover:text-white/70">
              <span>⌘</span>K
            </kbd>
          </button>

          {/* AI Chatbot Button */}
          <HeaderAIChat />

          {/* Theme Toggle */}
          <ThemeToggle />

          {/* Notifications */}
          <Link href="/notices" className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-white/70 transition-all hover:bg-white/10 hover:text-white hover:border-orbitus-gold/40 shadow-sm">
            <Bell className="h-4 w-4" />
            <span className="absolute right-2 top-2 flex h-2 w-2 rounded-full bg-orbitus-gold shadow-[0_0_8px_rgba(212,175,55,1)]"></span>
          </Link>

          {/* Mobile Profile Trigger */}
          <Link href="/settings" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 border border-white/20 text-white font-bold md:hidden">
            U
          </Link>
        </div>
      </header>

      {/* Universal Command Palette */}
      <CommandPalette isOpen={isCommandOpen} onClose={() => setIsCommandOpen(false)} />
    </>
  );
}
