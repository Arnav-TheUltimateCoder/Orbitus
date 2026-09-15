"use client";

import React, { useState } from "react";
import { useCampusStore } from "@/context/CampusContext";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Copy,
  GraduationCap,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Phone,
  School,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

export default function SchoolRegistrationPortal() {
  const { registerSchool, fastLogin, setRole, setSelectedSchool } = useCampusStore();

  const [institutionType, setInstitutionType] = useState<"school" | "college">("school");
  const [institutionName, setInstitutionName] = useState("MAD School");
  const [city, setCity] = useState("Pune");
  const [stateName, setStateName] = useState("Maharashtra");
  const [affiliation, setAffiliation] = useState("Autonomous Innovation Board / CBSE");
  const [tagline, setTagline] = useState("Autonomous Test Campus & Creative Technology Hub");
  
  const [adminName, setAdminName] = useState("Campus Administrator");
  const [adminEmail, setAdminEmail] = useState("admin@madschool.orbitus");
  const [adminPhone, setAdminPhone] = useState("+91 98765 43210");
  const [adminPassword, setAdminPassword] = useState("OrbitusTest!2026");

  const [isProvisioning, setIsProvisioning] = useState(false);
  const [provisionStep, setProvisionStep] = useState(0);
  const [provisionedSchool, setProvisionedSchool] = useState<{
    id: string;
    name: string;
    code: string;
    adminEmail: string;
    adminPassword: string;
  } | null>(null);

  const [copied, setCopied] = useState(false);

  // Quick preset loader
  const loadMadSchoolPreset = () => {
    setInstitutionType("school");
    setInstitutionName("MAD School");
    setCity("Pune");
    setStateName("Maharashtra");
    setAffiliation("Autonomous Innovation Board / CBSE");
    setTagline("Autonomous Test Campus & Creative Technology Hub");
    setAdminName("Campus Administrator");
    setAdminEmail("admin@madschool.orbitus");
    setAdminPhone("+91 98765 43210");
    setAdminPassword("OrbitusTest!2026");
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProvisioning(true);
    setProvisionStep(1);

    // Simulated tenant provisioning steps
    setTimeout(() => setProvisionStep(2), 600);
    setTimeout(() => setProvisionStep(3), 1200);
    setTimeout(() => {
      const slug = institutionName
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "-")
        .replace(/-+/g, "-");
      const code = `${institutionName.replace(/[^A-Z]/g, "").slice(0, 4) || "ORB"}-2026`;
      const upiId = `orbitus.${slug.slice(0, 10)}@axisbank`;

      const newSchool = registerSchool({
        name: institutionName,
        slug,
        type: institutionType,
        city,
        state: stateName,
        affiliation,
        tagline,
        adminEmail,
        adminPassword,
        code,
        upiId,
      });

      setSelectedSchool(newSchool.id);

      setProvisionedSchool({
        id: newSchool.id,
        name: newSchool.name,
        code: newSchool.code || code,
        adminEmail: newSchool.adminEmail,
        adminPassword: newSchool.adminPassword,
      });

      setIsProvisioning(false);
    }, 1800);
  };

  const copyCreds = () => {
    if (!provisionedSchool) return;
    const text = `School: ${provisionedSchool.name}\nCode: ${provisionedSchool.code}\nAdmin Email: ${provisionedSchool.adminEmail}\nPassword: ${provisionedSchool.adminPassword}`;
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="min-h-screen bg-[#071a1d] text-white flex flex-col justify-between selection:bg-emerald-400 selection:text-[#071a1d]">
      {/* Top Header */}
      <header className="border-b border-white/10 bg-[#071a1d]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setRole("roles")}
              className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors py-2 px-3 rounded-xl hover:bg-white/5"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Role Selection
            </button>
            <div className="h-5 w-px bg-white/10 hidden sm:block" />
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-emerald-400 text-[#071a1d] grid place-items-center font-black text-sm">
                O
              </span>
              <span className="font-black text-lg tracking-tight">orbitus</span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 ml-1">
                Registration Portal
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={loadMadSchoolPreset}
            className="inline-flex items-center gap-2 text-xs font-bold bg-emerald-400/20 hover:bg-emerald-400/30 text-emerald-300 border border-emerald-400/40 px-3.5 py-2 rounded-xl transition-all active:scale-95"
          >
            <Zap className="w-3.5 h-3.5 fill-current" /> Auto-Fill MAD School
          </button>
        </div>
      </header>

      {/* Main Registration Area */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        {/* Intro */}
        <div className="mb-8">
          <span className="text-emerald-400 font-bold text-xs uppercase tracking-widest block mb-2">
            Institution Onboarding & Sandbox Provisioning
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            Register Your School or College
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
            Create an isolated campus tenant for test evaluation. This provisions a dedicated admin account, realistic bus transit route, student roster, and mock payment gateway.
          </p>
        </div>

        {/* Success / Provisioned Screen */}
        {provisionedSchool ? (
          <div className="rounded-3xl bg-[#0d2e33] border border-emerald-400/40 p-8 sm:p-10 shadow-2xl relative overflow-hidden">
            <div className="w-16 h-16 rounded-2xl bg-emerald-400 text-[#071a1d] flex items-center justify-center mb-6 shadow-lg shadow-emerald-400/30">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 uppercase tracking-wider">
              Tenant Active & Provisioned
            </span>

            <h2 className="text-3xl font-black mt-4 text-white">
              {provisionedSchool.name} is ready for testing!
            </h2>
            <p className="text-sm text-slate-300 mt-2 max-w-xl">
              Your test account and isolated campus database have been configured. You can now launch directly into the Administrator Command Center or share credentials with testers.
            </p>

            {/* Credentials Card */}
            <div className="mt-8 p-6 rounded-2xl bg-[#071a1d] border border-white/10 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Test Credentials
                </span>
                <button
                  onClick={copyCreds}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300"
                >
                  <Copy className="w-3.5 h-3.5" /> {copied ? "Copied to clipboard!" : "Copy Details"}
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-500 font-bold block mb-1">Campus Code</span>
                  <span className="text-sm font-mono font-black text-emerald-300">
                    {provisionedSchool.code}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 font-bold block mb-1">Assigned Role</span>
                  <span className="text-sm font-bold text-white">
                    School / College Admin
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 font-bold block mb-1">Administrator Email</span>
                  <span className="text-sm font-mono font-bold text-white">
                    {provisionedSchool.adminEmail}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 font-bold block mb-1">Master Password</span>
                  <span className="text-sm font-mono font-bold text-white">
                    {provisionedSchool.adminPassword}
                  </span>
                </div>
              </div>
            </div>

            {/* Next Steps Buttons */}
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => fastLogin("admin", provisionedSchool.id)}
                className="flex-1 py-4 px-6 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-[#071a1d] font-black text-sm flex items-center justify-center gap-2 transition-all active:scale-95 shadow-xl shadow-emerald-400/25"
              >
                Launch Command Center as Admin <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => setRole("roles")}
                className="py-4 px-6 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all border border-white/10"
              >
                Go to Role Hubs
              </button>
            </div>
          </div>
        ) : (
          /* Registration Form */
          <form
            onSubmit={handleRegister}
            className="rounded-3xl bg-slate-900/70 border border-white/10 p-6 sm:p-10 shadow-2xl backdrop-blur-md space-y-8"
          >
            {/* Step 1: Type Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                1. Select Institution Format
              </label>
              <div className="grid sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setInstitutionType("school")}
                  className={`p-4 rounded-2xl border text-left flex items-center gap-3 transition-all ${
                    institutionType === "school"
                      ? "bg-emerald-500/15 border-emerald-400 text-white shadow-lg shadow-emerald-950/40"
                      : "bg-white/5 border-white/10 text-slate-400 hover:bg-white/10"
                  }`}
                >
                  <School className={`w-6 h-6 ${institutionType === "school" ? "text-emerald-400" : "text-slate-400"}`} />
                  <div>
                    <span className="font-extrabold text-sm block">K-12 School</span>
                    <span className="text-[11px] opacity-75">Primary, Secondary & High School</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setInstitutionType("college")}
                  className={`p-4 rounded-2xl border text-left flex items-center gap-3 transition-all ${
                    institutionType === "college"
                      ? "bg-emerald-500/15 border-emerald-400 text-white shadow-lg shadow-emerald-950/40"
                      : "bg-white/5 border-white/10 text-slate-400 hover:bg-white/10"
                  }`}
                >
                  <GraduationCap className={`w-6 h-6 ${institutionType === "college" ? "text-emerald-400" : "text-slate-400"}`} />
                  <div>
                    <span className="font-extrabold text-sm block">College / University</span>
                    <span className="text-[11px] opacity-75">Higher Ed, Design & Technical Institutes</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Step 2: Institution Details */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                2. Campus Information
              </label>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] text-slate-400 font-bold mb-1.5">
                    Institution Name
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={institutionName}
                      onChange={(e) => setInstitutionName(e.target.value)}
                      placeholder="e.g. MAD School"
                      className="w-full pl-10 pr-4 py-3 bg-[#071a1d] border border-white/15 rounded-xl text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-all"
                    />
                    <Building2 className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 font-bold mb-1.5">
                    Affiliation / Board / Accreditation
                  </label>
                  <input
                    type="text"
                    required
                    value={affiliation}
                    onChange={(e) => setAffiliation(e.target.value)}
                    placeholder="e.g. CBSE / Autonomous"
                    className="w-full px-4 py-3 bg-[#071a1d] border border-white/15 rounded-xl text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 font-bold mb-1.5">
                    City
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Pune"
                      className="w-full pl-10 pr-4 py-3 bg-[#071a1d] border border-white/15 rounded-xl text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-all"
                    />
                    <MapPin className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 font-bold mb-1.5">
                    State / Region
                  </label>
                  <input
                    type="text"
                    required
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    placeholder="e.g. Maharashtra"
                    className="w-full px-4 py-3 bg-[#071a1d] border border-white/15 rounded-xl text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-all"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] text-slate-400 font-bold mb-1.5">
                    Tagline / Campus Description
                  </label>
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder="e.g. Autonomous Test Campus & Creative Technology Hub"
                    className="w-full px-4 py-3 bg-[#071a1d] border border-white/15 rounded-xl text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Step 3: Admin Test Account Setup */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                3. Lead Administrator Account (For Testing)
              </label>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] text-slate-400 font-bold mb-1.5">
                    Admin Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    placeholder="e.g. Campus Administrator"
                    className="w-full px-4 py-3 bg-[#071a1d] border border-white/15 rounded-xl text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 font-bold mb-1.5">
                    Admin Work Email (Test Account Login)
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      placeholder="admin@madschool.orbitus"
                      className="w-full pl-10 pr-4 py-3 bg-[#071a1d] border border-white/15 rounded-xl text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-all"
                    />
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 font-bold mb-1.5">
                    Contact Phone
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={adminPhone}
                      onChange={(e) => setAdminPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full pl-10 pr-4 py-3 bg-[#071a1d] border border-white/15 rounded-xl text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-all"
                    />
                    <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 font-bold mb-1.5">
                    Master Password
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="OrbitusTest!2026"
                      className="w-full pl-10 pr-4 py-3 bg-[#071a1d] border border-white/15 rounded-xl text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-all"
                    />
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                  </div>
                </div>
              </div>
            </div>

            {/* Submit CTA */}
            <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Zero-risk sandbox environment with pre-loaded mock fleet & students</span>
              </div>

              <button
                type="submit"
                disabled={isProvisioning}
                className="w-full sm:w-auto py-3.5 px-8 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-[#071a1d] font-black text-sm flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-emerald-400/25 disabled:opacity-60"
              >
                {isProvisioning ? (
                  <>
                    <span className="w-4 h-4 border-2 border-[#071a1d] border-t-transparent rounded-full animate-spin" />
                    {provisionStep === 1
                      ? "Creating tenant database..."
                      : provisionStep === 2
                      ? "Generating admin test account..."
                      : "Configuring telemetry & roster..."}
                  </>
                ) : (
                  <>
                    Register Institution & Provision Account <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-white/10 py-6 text-xs text-slate-500">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>Orbitus Institution Gateway · Enterprise Tenancy</span>
          <button
            onClick={() => setRole("roles")}
            className="text-emerald-400 hover:underline font-semibold"
          >
            Switch to Role Hubs
          </button>
        </div>
      </footer>
    </main>
  );
}
