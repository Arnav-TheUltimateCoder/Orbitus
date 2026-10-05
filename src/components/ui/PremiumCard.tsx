import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { motion, HTMLMotionProps } from "framer-motion";

interface PremiumCardProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  glow?: boolean;
}

export function PremiumCard({ children, className, innerClassName, glow = false, ...props }: PremiumCardProps) {
  return (
    <motion.div
      {...props}
      className={cn(
        "group relative flex flex-col rounded-[2rem] bg-black/[0.02] dark:bg-white/[0.02] p-1.5 ring-1 ring-black/5 dark:ring-white/10 transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)]",
        className
      )}
    >
      <div className={cn(
        "relative flex flex-1 flex-col overflow-hidden rounded-[calc(2rem-0.375rem)] bg-white dark:bg-[#080808] p-6 sm:p-8 shadow-[inset_0_1px_1px_rgba(0,0,0,0.05)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:bg-zinc-50 dark:group-hover:bg-[#0a0a0a]",
        innerClassName
      )}>
        {glow && (
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-orbitus-gold/5 blur-[80px] dark:bg-orbitus-gold/10 transition-all duration-700 group-hover:bg-orbitus-gold/10 dark:group-hover:bg-orbitus-gold/20" />
        )}
        <div className="relative z-10">
          {children}
        </div>
      </div>
    </motion.div>
  );
}
