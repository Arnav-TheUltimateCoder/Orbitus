"use client";

import React, { CSSProperties } from "react";

interface ShinyTextProps {
  text: string;
  disabled?: boolean;
  speed?: number;
  className?: string;
}

export function ShinyText({
  text,
  disabled = false,
  speed = 4,
  className = "",
}: ShinyTextProps) {
  const animationDuration = `${speed}s`;

  return (
    <span
      className={`inline-block bg-clip-text ${
        disabled
          ? "text-zinc-400 dark:text-zinc-500"
          : "text-[#7A520E] dark:text-transparent dark:bg-[linear-gradient(110deg,#ffffff,45%,#d4af37,55%,#ffffff)] dark:bg-[length:250%_100%] dark:animate-[shine_linear_infinite]"
      } ${className}`}
      style={
        {
          "--shiny-duration": animationDuration,
          animationDuration: animationDuration,
        } as CSSProperties
      }
    >
      {text}
    </span>
  );
}

export default ShinyText;
