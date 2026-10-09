"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Vault, Shield, Download, FileText, CheckCircle2, Lock, Search, 
  Filter, Key, ExternalLink, ArrowUpRight, QrCode, FileArchive, 
  Sparkles, HardDrive, RefreshCw, Eye, Check, AlertCircle, Share2
} from "lucide-react";

interface VaultDocument {
  id: string;
  title: string;
  category: "credentials" | "passes" | "finance" | "study";
  filename: string;
  size: string;
  date: string;
  hash: string;
  isVerified: boolean;
  isEncrypted: boolean;
  issuer: string;
}

const VAULT_DOCS: VaultDocument[] = [
  {
    id: "doc-1",
    title: "Official Grade Transcript • Term 1",
    category: "credentials",
    filename: "TRANSCRIPT_TERM1_2026_VERIFIED.pdf",
    size: "1.4 MB",
    date: "Oct 02, 2026",
    hash: "sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    isVerified: true,
    isEncrypted: true,
    issuer: "Office of the Academic Registrar"
  },
  {
    id: "doc-2",
    title: "Mid-Term Examination Hall Ticket & QR Gate Pass",
    category: "passes",
    filename: "HALL_TICKET_OCT2026_SEAT_B42.pdf",
    size: "820 KB",
    date: "Oct 04, 2026",
    hash: "sha256:4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945",
    isVerified: true,
    isEncrypted: true,
    issuer: "Campus Examination Controller"
  },
  {
    id: "doc-3",
    title: "Annual Tuition Settlement & Zero-Fee UPI Receipt",
    category: "finance",
    filename: "RECEIPT_UPI_SETTLEMENT_2026_8812.pdf",
    size: "450 KB",
    date: "Sep 28, 2026",
    hash: "sha256:a1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef0",
    isVerified: true,
    isEncrypted: true,
    issuer: "Campus Treasury & Finance Desk"
  },
  {
    id: "doc-4",
    title: "Physics & Calculus Offline Revision Master Pack",
    category: "study",
    filename: "STUDY_BUNDLE_PHYS_MATH_TERM1.zip",
    size: "24.6 MB",
    date: "Oct 01, 2026",
    hash: "sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
    isVerified: true,
    isEncrypted: false,
    issuer: "AI Quiz & Study Studio"
  },
  {
    id: "doc-5",
    title: "NFC Student Identity & Biometric Verification Badge",
    category: "credentials",
    filename: "BIOMETRIC_IDENTITY_BADGE_DIGITAL.pkpass",
    size: "620 KB",
    date: "Aug 15, 2026",
    hash: "sha256:7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069",
    isVerified: true,
    isEncrypted: true,
    issuer: "Campus Security & Identity Unit"
  },
  {
    id: "doc-6",
    title: "CBSE Regional Science Olympiad Accreditation",
    category: "credentials",
    filename: "CERT_OLYMPIAD_DISTINCTION_2026.pdf",
    size: "1.1 MB",
    date: "Sep 14, 2026",
    hash: "sha256:5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8",
    isVerified: true,
    isEncrypted: true,
    issuer: "National Science Assessment Board"
  }
];

export default function VaultPage() {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  const filteredDocs = VAULT_DOCS.filter(doc => {
    const matchesCategory = activeCategory === "all" || doc.category === activeCategory;
    const matchesSearch = doc.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          doc.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          doc.issuer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleDownload = (id: string, filename: string) => {
    setDownloadingId(id);
    setTimeout(() => {
      setDownloadingId(null);
      // Trigger browser download simulation
      const element = document.createElement("a");
      const file = new Blob([`Orbitus Cryptographic Vault Document: ${filename}\nStatus: Verified\nTimestamp: ${new Date().toISOString()}`], { type: "text/plain" });
      element.href = URL.createObjectURL(file);
      element.download = filename;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    }, 800);
  };

  const copyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 pb-24 pt-2">
      
      {/* Top Banner / Hero */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.21, 0.47, 0.32, 0.98] }}
        className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between border-b border-zinc-200/80 dark:border-white/10 pb-8"
      >
        <div>
          <div className="flex items-center gap-2.5 mb-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.6)]" />
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#946E1E] dark:text-orbitus-gold">
              Zero-Knowledge Hardware Enclave
            </span>
          </div>
          <h1 className="text-3xl font-medium tracking-tight text-zinc-950 dark:text-white sm:text-4xl md:text-5xl flex items-center gap-3">
            Campus <span className="italic font-serif font-light text-[#946E1E] dark:text-orbitus-gold">Vault</span>
            <Vault className="h-8 w-8 text-[#946E1E] dark:text-orbitus-gold" strokeWidth={1.5} />
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Tamper-proof academic depository. Every report card, hall ticket pass, and fee settlement is digitally signed with cryptographic SHA-256 integrity and cached offline.
          </p>
        </div>

        {/* Storage Enclave Metric */}
        <div className="flex items-center gap-4 rounded-2xl border border-zinc-200 dark:border-white/10 bg-white/80 dark:bg-white/[0.03] p-4 backdrop-blur-xl shadow-sm">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-500/25 bg-[#FDF8ED] dark:bg-white/5 text-[#946E1E] dark:text-orbitus-gold">
            <Shield className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-zinc-900 dark:text-white">Encrypted Allocation</span>
              <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                AES-256 GCM
              </span>
            </div>
            <div className="mt-1 flex items-center gap-2">
              <div className="h-1.5 w-28 rounded-full bg-zinc-100 dark:bg-white/10 overflow-hidden">
                <div className="h-full w-[18%] rounded-full bg-gradient-to-r from-amber-500 to-[#946E1E] dark:from-orbitus-gold dark:to-amber-300" />
              </div>
              <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">2.7 GB / 15 GB</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 hide-scrollbar">
          {[
            { id: "all", label: "All Items" },
            { id: "credentials", label: "Credentials & Certs" },
            { id: "passes", label: "Admit Passes & QR" },
            { id: "finance", label: "Fee Receipts" },
            { id: "study", label: "Study Bundles" }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveCategory(tab.id)}
              className={`whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                activeCategory === tab.id
                  ? "bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 shadow-sm"
                  : "bg-white dark:bg-white/5 text-zinc-600 dark:text-zinc-400 border border-zinc-200/70 dark:border-white/10 hover:bg-zinc-50 dark:hover:bg-white/10 hover:text-zinc-900 dark:hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Search credentials, hashes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-white/5 py-2 pl-9 pr-4 text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 outline-none focus:border-[#946E1E] dark:focus:border-orbitus-gold transition-colors"
          />
        </div>
      </div>

      {/* The Vault Documents Grid - Doppelrand Architecture */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {filteredDocs.map((doc, idx) => (
            <motion.div
              key={doc.id}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.5, delay: idx * 0.05 }}
              className="group rounded-[2rem] border border-black/[0.04] dark:border-white/5 bg-black/[0.015] dark:bg-white/[0.02] p-2 backdrop-blur-3xl shadow-[0_12px_32px_-10px_rgba(0,0,0,0.03)] dark:shadow-none hover:shadow-lg transition-all duration-500"
            >
              {/* Inner Core Slab */}
              <div className="h-full rounded-[calc(2rem-0.5rem)] border border-black/[0.03] dark:border-white/10 bg-white/90 dark:bg-[#0a0a0a] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,1)] dark:shadow-none flex flex-col justify-between">
                
                {/* Header: Icon & Verification Badge */}
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-500/20 dark:border-orbitus-gold/25 bg-[#FDF8ED] dark:bg-orbitus-gold/10 text-[#946E1E] dark:text-orbitus-gold shadow-sm">
                      {doc.category === "passes" ? (
                        <QrCode className="h-6 w-6" strokeWidth={1.5} />
                      ) : doc.category === "study" ? (
                        <FileArchive className="h-6 w-6" strokeWidth={1.5} />
                      ) : (
                        <FileText className="h-6 w-6" strokeWidth={1.5} />
                      )}
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      {doc.isVerified && (
                        <span className="flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                          <CheckCircle2 className="h-3 w-3" /> Signed
                        </span>
                      )}
                      {doc.isEncrypted && (
                        <span className="flex items-center gap-1 text-[10px] font-medium text-zinc-400">
                          <Lock className="h-2.5 w-2.5 text-[#946E1E] dark:text-orbitus-gold" /> AES-256
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Issuer */}
                  <h3 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-white group-hover:text-[#946E1E] dark:group-hover:text-orbitus-gold transition-colors leading-snug">
                    {doc.title}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                    {doc.issuer}
                  </p>
                </div>

                {/* Cryptographic Hash Bar & Metadata */}
                <div className="my-5 pt-4 border-t border-zinc-100 dark:border-white/5 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                    <span>{doc.size}</span>
                    <span>{doc.date}</span>
                  </div>

                  <div 
                    onClick={() => copyHash(doc.hash)}
                    className="flex items-center justify-between p-2 rounded-xl bg-zinc-50 dark:bg-white/5 border border-zinc-200/60 dark:border-white/5 cursor-pointer hover:bg-zinc-100 dark:hover:bg-white/10 transition-colors group/hash"
                    title="Click to copy SHA-256 checksum"
                  >
                    <span className="font-mono text-[10px] text-zinc-400 truncate max-w-[190px]">
                      {doc.hash}
                    </span>
                    <span className="text-[10px] font-medium text-amber-700 dark:text-orbitus-gold flex items-center gap-1">
                      {copiedHash === doc.hash ? <Check className="h-3 w-3 text-emerald-600" /> : <Key className="h-3 w-3" />}
                    </span>
                  </div>
                </div>

                {/* Action CTA */}
                <button
                  onClick={() => handleDownload(doc.id, doc.filename)}
                  disabled={downloadingId === doc.id}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-zinc-950 dark:bg-white px-4 py-2.5 text-xs font-semibold text-white dark:text-zinc-950 shadow-sm transition-all hover:bg-zinc-800 dark:hover:bg-zinc-100 active:scale-[0.98] disabled:opacity-70"
                >
                  {downloadingId === doc.id ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      <span>Decrypting & Exporting...</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-3.5 w-3.5" />
                      <span>Download Encrypted File</span>
                    </>
                  )}
                </button>

              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

    </div>
  );
}
