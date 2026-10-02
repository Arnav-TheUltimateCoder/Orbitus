"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, AlertCircle, Send, KeyRound, Loader2 } from "lucide-react";
import { useCampusStore } from "@/context/CampusContext";

export default function OTPLogin() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [step, setStep] = useState<"send" | "verify">("send");
  const [chatId, setChatId] = useState("");
  const [otp, setOtp] = useState("");
  
  const router = useRouter();
  const { setRole } = useCampusStore();

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatId) return;
    
    setLoading(true);
    setStatus("");
    setError("");

    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId }),
      });

      const data = await res.json();
      if (data.success) {
        setStatus("OTP delivered to your Telegram!");
        setStep("verify");
      } else {
        setError(data.error || "Failed to send OTP.");
      }
    } catch {
      setError("Network error sending OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp) return;

    setLoading(true);
    setStatus("");
    setError("");

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId, otp }),
      });

      const data = await res.json();
      if (data.success) {
        setStatus("Verification successful! Redirecting...");
        // Ensure CampusStore state updates correctly for UI fallback
        setRole("student");
        setTimeout(() => {
          router.push("/dashboard");
        }, 1000);
      } else {
        setError(data.error || "Failed to verify OTP.");
      }
    } catch {
      setError("Network error verifying OTP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-6 border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 rounded-2xl w-full">
      <div className="flex flex-col">
        <h3 className="font-semibold text-lg text-neutral-900 dark:text-white flex items-center gap-2">
          <Send className="w-5 h-5 text-blue-500" /> Telegram Login
        </h3>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
          Receive a secure code directly via Telegram bot.
        </p>
      </div>

      {step === "send" ? (
        <form onSubmit={handleSendOTP} className="flex flex-col gap-3">
          <div>
            <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1 block">Telegram Chat ID</label>
            <input 
              type="text"
              value={chatId}
              onChange={(e) => setChatId(e.target.value)}
              placeholder="e.g. 7818314046"
              className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading || !chatId}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2.5 px-4 rounded-lg transition-colors font-medium text-sm disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Send Verification Code"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOTP} className="flex flex-col gap-3">
          <div>
            <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1 block">Enter 6-digit Code</label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input 
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                className="w-full pl-9 pr-3 py-2 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 tracking-widest"
                required
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading || otp.length < 6}
            className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 px-4 rounded-lg transition-colors font-medium text-sm disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify & Login"}
          </button>
          <button 
            type="button" 
            onClick={() => { setStep("send"); setOtp(""); setError(""); setStatus(""); }}
            className="text-xs font-medium text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 mt-1"
          >
            Use a different account
          </button>
        </form>
      )}

      {status && (
        <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 p-2.5 rounded-lg border border-emerald-100 dark:border-emerald-900/50">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <p>{status}</p>
        </div>
      )}
      
      {error && (
        <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 p-2.5 rounded-lg border border-red-100 dark:border-red-900/50">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <p>{error}</p>
        </div>
      )}
    </div>
  );
}
