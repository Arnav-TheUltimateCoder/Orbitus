"use client";

import { motion } from "framer-motion";
import { useParams } from "next/navigation";
import { FlaskConical } from "lucide-react";

export default function BetaFeaturePage() {
  const params = useParams();
  const featureName = params.feature as string;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-12 pb-24 pt-4">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] }}
        className="flex flex-col gap-4"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-3 w-3 rounded-full bg-orbitus-gold animate-pulse shadow-[0_0_10px_rgba(212,175,55,0.8)]"></span>
          <span className="text-[11px] font-bold uppercase tracking-widest text-orbitus-gold">Sandbox Environment</span>
        </div>
        <h1 className="text-4xl font-normal tracking-tighter text-gray-900 md:text-5xl lg:text-6xl dark:text-white flex items-center gap-4">
          Beta: <span className="text-orbitus-gold italic font-light capitalize">{featureName}</span>
        </h1>
        <p className="max-w-xl text-lg text-gray-500 dark:text-white/60 font-light mt-4">
          You are testing an isolated implementation of '{featureName}'. This route is not linked anywhere in the main UI.
        </p>
      </motion.div>

      {/* Feature content goes here */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="min-h-[500px] rounded-[2rem] border border-white/5 bg-[#0a0a0a]/50 backdrop-blur-3xl p-8 flex flex-col items-center justify-center border-dashed"
      >
        <FlaskConical className="h-16 w-16 text-white/10 mb-6" strokeWidth={1} />
        <h3 className="text-xl font-light text-white/30">Canvas Ready</h3>
        <p className="text-xs tracking-widest uppercase text-white/20 mt-2">Inject components here</p>
      </motion.div>
    </div>
  );
}
