"use client";

import { OrbitusAnimatedLogo } from "@/components/ui/OrbitusAnimatedLogo";
import { motion } from "framer-motion";
import { useCampusStore } from "@/context/CampusContext";
import { useEffect, useState } from "react";

export default function LoadingPreviewPage() {
  const { role } = useCampusStore();
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#f4f5f6] dark:bg-[#050505] text-zinc-900 dark:text-white overflow-hidden">
      
      {/* Visuals in BG: Subtle Grid & Animated Ambient Orbs */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.03)_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_10%,transparent_100%)] pointer-events-none" />
      <motion.div 
        animate={{ 
          scale: [1, 1.2, 1],
          opacity: [0.1, 0.2, 0.1]
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-orbitus-gold/5 blur-[120px] pointer-events-none" 
      />

      {/* Main Center Content */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] }}
        className="flex flex-col items-center gap-10 relative z-10"
      >
        <OrbitusAnimatedLogo className="h-28 w-28 text-orbitus-gold" />

        <div className="flex flex-col items-center gap-4">
          <h2 className="text-[10px] font-bold tracking-[0.4em] uppercase text-zinc-400 dark:text-white/50">
            Establishing Link
          </h2>
          <div className="flex items-center gap-2">
            <span className="h-[3px] w-[3px] rounded-full bg-orbitus-gold animate-ping" style={{ animationDuration: '1.5s', animationDelay: "0ms" }}></span>
            <span className="h-[3px] w-[3px] rounded-full bg-orbitus-gold animate-ping" style={{ animationDuration: '1.5s', animationDelay: "300ms" }}></span>
            <span className="h-[3px] w-[3px] rounded-full bg-orbitus-gold animate-ping" style={{ animationDuration: '1.5s', animationDelay: "600ms" }}></span>
          </div>
        </div>
      </motion.div>

      {/* Bottom Left: Username */}
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="absolute bottom-8 left-8 flex flex-col pointer-events-none"
      >
        <span className="text-[9px] font-bold tracking-[0.3em] uppercase text-zinc-400 dark:text-white/30">User</span>
        <span className="text-xs font-light tracking-widest text-zinc-900 dark:text-white/90 mt-1">Demo User</span>
      </motion.div>

      {/* Bottom Right: Type/Role */}
      <motion.div 
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="absolute bottom-8 right-8 flex flex-col items-end pointer-events-none"
      >
        <span className="text-[9px] font-bold tracking-[0.3em] uppercase text-zinc-400 dark:text-white/30">Clearance</span>
        <span className="text-xs font-light tracking-widest text-orbitus-gold mt-1 uppercase">TYPE: {role}</span>
      </motion.div>

    </div>
  );
}
