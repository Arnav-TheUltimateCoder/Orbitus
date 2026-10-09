"use client";

import React, { useEffect, useState } from "react";

export function IphoneLayout({ children }: { children: React.ReactNode }) {
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    // Detect iOS (iPhone/iPad) for specific UI adjustments (bug & web problem management)
    const userAgent = navigator.userAgent || navigator.vendor;
    if (/iPad|iPhone|iPod/.test(userAgent) && !(window as any).MSStream) {
      setIsIos(true);
      document.documentElement.classList.add("platform-ios");
      
      // Fix for iOS Safari 100vh issue
      const setVh = () => {
        let vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty('--vh', `${vh}px`);
      };
      setVh();
      window.addEventListener('resize', setVh);
      return () => window.removeEventListener('resize', setVh);
    }
  }, []);

  return (
    <div className={`iphone-ui-wrapper ${isIos ? "ios-optimizations-active pb-safe" : ""}`}>
      {/* iOS specific UI fixes (like safe-area padding) go here */}
      {children}
    </div>
  );
}
