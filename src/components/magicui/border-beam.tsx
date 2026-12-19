"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface BorderBeamProps {
  className?: string;
  size?: number;
  duration?: number;
  colorFrom?: string;
  colorTo?: string;
}

export function BorderBeam({
  className,
  size = 160,
  duration = 8,
  colorFrom = "#D4AF37",
  colorTo = "#10B981",
}: BorderBeamProps) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden",
        className
      )}
    >
      <motion.div
        aria-hidden="true"
        className="absolute -top-24 -right-24 rounded-full blur-3xl opacity-15"
        style={{
          width: size,
          height: size,
          background: `radial-gradient(circle, ${colorFrom}, ${colorTo} 45%, transparent 70%)`,
        }}
        animate={{ scale: [1, 1.15, 1], opacity: [0.12, 0.22, 0.12] }}
        transition={{ repeat: Infinity, duration, ease: "easeInOut" }}
      />
    </div>
  );
}
