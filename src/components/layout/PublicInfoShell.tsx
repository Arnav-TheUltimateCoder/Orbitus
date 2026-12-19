"use client";

import Link from "next/link";
import { ArrowUpRight, Download } from "lucide-react";
import { OrbitusLogo } from "@/components/ui/OrbitusLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import SmoothScroll from "@/components/landing/SmoothScroll";
import Magnet from "@/components/react-bits/Magnet";

interface PublicInfoShellProps {
  activePath: "/privacy" | "/terms" | "/support";
  children: React.ReactNode;
}

export function PublicInfoShell({ activePath, children }: PublicInfoShellProps) {
  return (
    <SmoothScroll>
      <main className="overflow-x-hidden w-full max-w-full min-h-[100dvh] bg-[#F6F1E7] dark:bg-orbitus-dark text-[#1C1917] dark:text-white transition-colors duration-500 font-sans relative selection:bg-orbitus-gold selection:text-white">
        {/* Ambient Radial Background Aura */}
        <div className="pointer-events-none fixed -top-[20%] left-1/2 -translate-x-1/2 w-[900px] h-[900px] rounded-full bg-amber-500/[0.07] dark:bg-orbitus-gold/[0.04] blur-[140px]" />
        <div className="pointer-events-none fixed bottom-0 right-0 w-[600px] h-[600px] rounded-full bg-emerald-500/[0.03] dark:bg-emerald-500/[0.02] blur-[120px]" />

        {/* Spatial Grid */}
        <div
          className="pointer-events-none fixed inset-0 opacity-[0.03] dark:opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
            backgroundSize: "4rem 4rem",
            maskImage: "radial-gradient(ellipse 80% 50% at 50% 0%, black 30%, transparent 100%)",
            WebkitMaskImage: "radial-gradient(ellipse 80% 50% at 50% 0%, black 30%, transparent 100%)",
          }}
        />

        {/* Floating Island Navigation */}
        <header className="sticky top-0 z-50 px-4 sm:px-6 pt-4 pb-2">
          <nav className="max-w-6xl mx-auto flex items-center justify-between rounded-full border border-black/[0.06] dark:border-white/10 bg-white/75 dark:bg-[#070707]/80 px-4 sm:px-6 py-3 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none">
            <Link href="/" className="flex items-center gap-3 group">
              <OrbitusLogo className="h-8 w-8 rounded-full shadow-sm ring-1 ring-black/10 dark:ring-white/20 transition-transform group-hover:scale-105" />
              <span className="text-sm font-bold tracking-[0.2em] uppercase text-zinc-950 dark:text-white">
                Orbitus
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-7 text-xs font-semibold tracking-wider uppercase text-zinc-600 dark:text-zinc-400">
              <Link href="/portals" className="hover:text-zinc-950 dark:hover:text-white transition-colors">
                Portals
              </Link>
              <Link href="/safety" className="hover:text-zinc-950 dark:hover:text-white transition-colors">
                Safety
              </Link>
              <Link
                href="/apps"
                className="hover:text-zinc-950 dark:hover:text-white transition-colors flex items-center gap-1.5"
              >
                <Download className="h-3 w-3 text-[#946E1E] dark:text-orbitus-gold" strokeWidth={2} /> Apps
              </Link>
              <Link
                href="/privacy"
                className={
                  activePath === "/privacy"
                    ? "text-[#946E1E] dark:text-orbitus-gold font-bold"
                    : "hover:text-zinc-950 dark:hover:text-white transition-colors"
                }
              >
                Privacy
              </Link>
              <Link
                href="/terms"
                className={
                  activePath === "/terms"
                    ? "text-[#946E1E] dark:text-orbitus-gold font-bold"
                    : "hover:text-zinc-950 dark:hover:text-white transition-colors"
                }
              >
                Terms
              </Link>
              <Link
                href="/support"
                className={
                  activePath === "/support"
                    ? "text-[#946E1E] dark:text-orbitus-gold font-bold"
                    : "hover:text-zinc-950 dark:hover:text-white transition-colors"
                }
              >
                Support
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <ThemeToggle />
              <Link
                href="/auth/login"
                className="hidden sm:inline-block text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white px-3 py-1.5 transition-colors"
              >
                Sign In
              </Link>
              <Magnet magnetStrength={0.25}>
                <Link
                  href="/register"
                  className="flex items-center gap-2 rounded-full border border-black/10 dark:border-white/20 bg-zinc-950 text-white dark:bg-white dark:text-black px-4 py-2 text-xs font-bold uppercase tracking-wider hover:opacity-90 active:scale-95 transition-all shadow-sm"
                >
                  <span>Register</span>
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </Magnet>
            </div>
          </nav>
        </header>

        <div className="relative z-10">{children}</div>

        {/* Footer */}
        <footer className="relative z-10 max-w-6xl mx-auto px-6 sm:px-8 py-12 border-t border-black/[0.06] dark:border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 gap-6">
          <div className="flex items-center gap-3">
            <OrbitusLogo className="h-6 w-6 rounded-full shadow-sm" />
            <div className="flex items-center gap-2">
              <span className="font-semibold text-zinc-900 dark:text-white">Orbitus</span>
              <span>• Built for modern schools</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6">
            <Link href="/privacy" className="hover:text-zinc-900 dark:hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-zinc-900 dark:hover:text-white transition-colors">
              Terms of Service
            </Link>
            <Link href="/support" className="hover:text-zinc-900 dark:hover:text-white transition-colors">
              Support &amp; Account Requests
            </Link>
            <Link href="/safety" className="hover:text-zinc-900 dark:hover:text-white transition-colors">
              Safety
            </Link>
            <Link href="/apps" className="hover:text-zinc-900 dark:hover:text-white transition-colors">
              Apps
            </Link>
          </div>
        </footer>
      </main>
    </SmoothScroll>
  );
}
