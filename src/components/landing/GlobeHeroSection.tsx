"use client";

import React from "react";
import Globe from "@/components/ui/globe";

export function GlobeHeroSection() {
  return (
    <div className="relative w-full max-w-4xl mx-auto mt-10 sm:mt-14 mb-4 flex flex-col items-center">
      {/* Ambient Warm Golden Glow */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] sm:w-[480px] h-[320px] sm:h-[480px] rounded-full bg-gradient-to-tr from-amber-500/15 via-[#D4AF37]/10 to-transparent blur-[90px] dark:bg-orbitus-gold/10" />

      {/* Subtle Orbital Background Rings */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] sm:w-[460px] h-[300px] sm:h-[460px] rounded-full border border-dashed border-zinc-300/40 dark:border-white/10 animate-[spin_120s_linear_infinite]" />
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] sm:w-[580px] h-[400px] sm:h-[580px] rounded-full border border-zinc-200/30 dark:border-white/5" />

      {/* Clean Interactive 3D Globe */}
      <div className="relative w-full aspect-square max-w-[340px] sm:max-w-[460px] md:max-w-[520px] flex items-center justify-center">
        <Globe className="w-full h-full" />
      </div>
    </div>
  );
}

export default GlobeHeroSection;
