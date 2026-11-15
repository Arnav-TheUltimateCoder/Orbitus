"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Terminal, Copy, Check, ChevronDown, AlertOctagon, WifiOff, ShieldAlert, Orbit, ArrowLeft } from 'lucide-react';

export type ErrorCode = '400' | '401' | '403' | '404' | '429' | '500' | '502' | '503' | '504' | 'offline';
export type Role = 'student' | 'teacher' | 'parent' | 'admin';

interface ErrorProps {
  code: ErrorCode;
  role?: Role;
  customReason?: string;
}

const ERROR_MATRIX = {
  '400': {
    student: { title: "Incomplete Payload", desc: "Missing required answer fields." },
    teacher: { title: "Unrecognized Broadsheet", desc: "CSV column format mismatch." },
    parent: { title: "Invalid Student Passcode", desc: "Unmatched identifier." },
    admin: { title: "Malformed Tenant Payload", desc: "Schema validation failed." },
    telemetry: "400_BAD_PAYLOAD: JSON schema validation rejected by Zod.",
    icon: AlertOctagon
  },
  '401': {
    student: { title: "Session Expired", desc: "Authentication timeout. Please re-enter PIN." },
    teacher: { title: "Badge Expired", desc: "Staff token invalid." },
    parent: { title: "PIN Timed Out", desc: "Re-verify via SMS/OTP." },
    admin: { title: "Root Session Revoked", desc: "Bearer token invalid." },
    telemetry: "401_TOKEN_EXPIRED: Supabase JWT signature invalid or expired.",
    icon: ShieldAlert
  },
  '403': {
    student: { title: "Out of Bounds", desc: "Requires teacher clearance." },
    teacher: { title: "Principal Desk Only", desc: "Requires SU elevation." },
    parent: { title: "Restricted Clearance", desc: "Front reception access required." },
    admin: { title: "Boundary Reached", desc: "Missing master signing key." },
    telemetry: "403_RBAC_REJECT: Session claims lack required role privileges.",
    icon: ShieldAlert
  },
  '404': {
    student: { title: "Bunked Period", desc: "Classroom not on schedule." },
    teacher: { title: "Ghost Protocol", desc: "Module removed or archived." },
    parent: { title: "Notice Not Found", desc: "Circular has been revoked." },
    admin: { title: "Dead End", desc: "Endpoint route unmapped." },
    telemetry: "404_NOT_FOUND: Router failed to match URL path.",
    icon: Orbit
  },
  '500': {
    student: { title: "System Fault", desc: "An internal error occurred." },
    teacher: { title: "System Fault", desc: "An internal error occurred." },
    parent: { title: "System Fault", desc: "An internal error occurred." },
    admin: { title: "Internal Server Error", desc: "Check server logs." },
    telemetry: "500_INTERNAL: Unexpected error during execution.",
    icon: AlertOctagon
  },
  'offline': {
    student: { title: "No Connection", desc: "Check school Wi-Fi." },
    teacher: { title: "No Connection", desc: "Check staff network." },
    parent: { title: "No Connection", desc: "Waiting for network signal." },
    admin: { title: "Connection Lost", desc: "Network connection lost." },
    telemetry: "OFFLINE_NO_CARRIER: navigator.onLine === false.",
    icon: WifiOff
  }
};

export default function OrbitusErrorView({ code: initialCode, role = 'student', customReason }: ErrorProps) {
  const [copied, setCopied] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [isClientOffline, setIsClientOffline] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsClientOffline(false);
    const handleOffline = () => setIsClientOffline(true);
    
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setIsClientOffline(true);
    }
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const activeCode = isClientOffline ? 'offline' : initialCode;
  const content = ERROR_MATRIX[activeCode as keyof typeof ERROR_MATRIX] || ERROR_MATRIX['500'];
  const roleContent = content[role];
  const Icon = content.icon;
  const reason = customReason || content.telemetry;

  const handleCopyDiagnostics = () => {
    const text = `Orbitus Telemetry\nError Code: ${activeCode.toUpperCase()}\nReason: ${reason}\nTimestamp: ${new Date().toISOString()}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center p-6 relative overflow-hidden font-sans">
      
      {/* Absolute minimal background geometry */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] max-w-[800px] max-h-[800px] bg-orbitus-gold/5 blur-[120px] rounded-full pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md bg-[#0a0a0a]/80 backdrop-blur-3xl border border-white/5 rounded-[2rem] p-8 md:p-12 shadow-2xl relative z-10 flex flex-col items-center text-center"
      >
        <div className="mb-6 flex items-center justify-center relative">
          <div className="absolute -inset-8 bg-orbitus-gold/10 rounded-full blur-2xl animate-pulse" />
          <Icon className="h-10 w-10 text-orbitus-gold relative z-10" strokeWidth={1} />
        </div>

        <span className="inline-flex items-center gap-2 mb-4">
          <span className="flex h-2 w-2 rounded-full bg-orbitus-gold animate-pulse"></span>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
            HTTP_{activeCode.toUpperCase()}
          </span>
        </span>

        <h1 className="text-3xl md:text-4xl font-light tracking-tight text-white mb-3">
          {roleContent.title}
        </h1>

        <p className="text-white/40 font-light leading-relaxed mb-8">
          {roleContent.desc}
        </p>

        {/* Action Buttons */}
        <div className="w-full flex flex-col gap-3">
          <button
            onClick={() => window.location.reload()}
            className="w-full flex items-center justify-center gap-3 py-4 rounded-full bg-white hover:bg-gray-100 text-black font-semibold text-xs tracking-widest uppercase transition-all"
          >
            <RefreshCw className="w-4 h-4" />
            Reload Context
          </button>
          
          <button
            onClick={() => window.location.href = '/dashboard'}
            className="w-full flex items-center justify-center gap-3 py-4 rounded-full bg-transparent hover:bg-white/5 border border-white/10 text-white font-semibold text-xs tracking-widest uppercase transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Base
          </button>
        </div>

        {/* Diagnostic Toggle */}
        <div className="mt-8 w-full">
          <button 
            onClick={() => setShowDetails(!showDetails)}
            className="w-full flex items-center justify-center gap-2 py-2 text-[10px] font-bold uppercase tracking-widest text-white/30 hover:text-white/60 transition-colors"
          >
            <Terminal className="w-3 h-3" />
            View Diagnostics
          </button>

          <AnimatePresence>
            {showDetails && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden w-full text-left mt-4"
              >
                <div className="bg-[#050505] border border-white/5 rounded-2xl p-4 font-mono text-[10px] text-white/40 space-y-3">
                  <div>
                    <span className="text-orbitus-gold/60 block mb-1">Reason:</span>
                    <p className="text-white/70 leading-relaxed">{reason}</p>
                  </div>
                  <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                    <span>Role: {role.toUpperCase()}</span>
                    <button
                      onClick={handleCopyDiagnostics}
                      className="flex items-center gap-1 hover:text-white transition-colors"
                    >
                      {copied ? <Check className="w-3 h-3 text-orbitus-gold" /> : <Copy className="w-3 h-3" />}
                      {copied ? 'COPIED' : 'COPY'}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </motion.div>
    </div>
  );
}
