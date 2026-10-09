"use client";

import React, { useEffect, useState } from "react";

export function AndroidLayout({ children }: { children: React.ReactNode }) {
  const [isAndroid, setIsAndroid] = useState(false);

  useEffect(() => {
    // Detect Android for specific UI adjustments (bug & web problem management)
    const userAgent = navigator.userAgent || navigator.vendor;
    if (/android/i.test(userAgent)) {
      setIsAndroid(true);
      document.documentElement.classList.add("platform-android");
    }
  }, []);

  return (
    <div className={`android-ui-wrapper ${isAndroid ? "android-optimizations-active" : ""}`}>
      {/* Android specific UI fixes can go here */}
      {children}
    </div>
  );
}
