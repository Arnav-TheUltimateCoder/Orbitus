"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flushOutbox, getOutbox } from "@/lib/syncOutbox";

export type ConnectionStatus = "Online · Synced" | "Waking server..." | `Offline · ${number} queued`;

export function useConnectionStatus() {
  const [status, setStatus] = useState<ConnectionStatus>("Waking server...");
  const [queued, setQueued] = useState(0);
  const retryCount = useRef(0);

  const check = useCallback(async () => {
    setQueued(getOutbox().length);
    if (!navigator.onLine) {
      setStatus(`Offline · ${getOutbox().length} queued`);
      return;
    }

    try {
      const response = await fetch("/api/health", {
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw new Error("Health check failed");
      await flushOutbox();
      retryCount.current = 0;
      const remaining = getOutbox().length;
      setQueued(remaining);
      setStatus(remaining ? `Offline · ${remaining} queued` : "Online · Synced");
    } catch {
      const remaining = getOutbox().length;
      setStatus(remaining ? `Offline · ${remaining} queued` : "Waking server...");
      retryCount.current = Math.min(retryCount.current + 1, 5);
      const delay = Math.min(5000 * (2 ** retryCount.current), 60000);
      window.setTimeout(check, delay);
    }
  }, []);

  useEffect(() => {
    check();
    const interval = window.setInterval(check, 30000);
    window.addEventListener("online", check);
    window.addEventListener("offline", check);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("online", check);
      window.removeEventListener("offline", check);
    };
  }, [check]);

  return { status, queued };
}
