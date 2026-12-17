"use client";

import { useEffect, useState, useCallback } from "react";
import { Lock, ShieldCheck, Unlock } from "lucide-react";
import { useCampusStore } from "@/context/CampusContext";

const STAFF_ROLES = new Set([
  "admin",
  "teacher",
  "receptionist",
  "admissions_officer",
  "accountant",
  "driver",
]);

const IDLE_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes

export function StaffIdleLock() {
  const { role } = useCampusStore();
  const [isLocked, setIsLocked] = useState(false);

  const isStaff = STAFF_ROLES.has((role || "").toLowerCase());

  const lockNow = useCallback(() => {
    if (isStaff) setIsLocked(true);
  }, [isStaff]);

  useEffect(() => {
    if (!isStaff) {
      setIsLocked(false);
      return;
    }

    let timer: ReturnType<typeof setTimeout>;
    const resetTimer = () => {
      clearTimeout(timer);
      timer = setTimeout(() => setIsLocked(true), IDLE_TIMEOUT_MS);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "l") {
        e.preventDefault();
        setIsLocked(true);
        return;
      }
      resetTimer();
    };

    const events: (keyof WindowEventMap)[] = ["mousemove", "mousedown", "touchstart", "scroll"];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    window.addEventListener("keydown", handleKeyDown);
    resetTimer();

    return () => {
      clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isStaff]);

  if (!isStaff) return null;

  return (
    <>
      {/* Quick 1-click lock trigger for shared staff/reception PCs */}
      {!isLocked && (
        <button
          type="button"
          onClick={lockNow}
          title="Lock Staff Screen (Ctrl+Shift+L)"
          className="fixed bottom-4 left-4 md:left-24 z-40 hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0A0A0E]/90 px-3 py-1.5 text-[11px] font-medium text-zinc-400 hover:text-orbitus-gold hover:border-orbitus-gold/40 backdrop-blur-xl transition-all active:scale-95"
        >
          <Lock className="h-3 w-3" />
          <span>Lock Desk</span>
        </button>
      )}

      {/* Full-screen privacy overlay */}
      {isLocked && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050507]/95 backdrop-blur-2xl p-6">
          <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0A0A0E] p-8 text-center shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-orbitus-gold/30 bg-orbitus-gold/10 text-orbitus-gold">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-orbitus-gold">
              Staff Session Protected
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-white">
              Screen Locked
            </h2>
            <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
              Student and school records are hidden while your {role} terminal is unattended.
            </p>

            <button
              type="button"
              onClick={() => setIsLocked(false)}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-full bg-white text-black px-6 py-3 text-xs font-bold uppercase tracking-wider hover:opacity-90 active:scale-[0.98] transition-all"
            >
              <Unlock className="h-3.5 w-3.5" />
              <span>Resume Staff Session</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
