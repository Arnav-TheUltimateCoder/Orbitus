"use client";

import React from "react";
import { useCampusStore } from "@/context/CampusContext";
import Navbar from "@/components/layout/Navbar";
import ParentDashboard from "@/components/parent/ParentDashboard";
import TeacherStudio from "@/components/quiz/TeacherStudio";
import DriverCockpit from "@/components/transit/DriverCockpit";
import AuthScreen from "@/components/auth/AuthScreen";
import RoleSelectionScreen from "@/components/auth/RoleSelectionScreen";
import SchoolRegistrationPortal from "@/components/registration/SchoolRegistrationPortal";
import { isDevMode } from "@/lib/auth";
import OrbitusLanding from "@/components/landing/OrbitusLanding";
import { AdminCenter, StudentHub } from "@/components/hubs/RoleHubs";
import StudentAdmission from "@/components/admin/StudentAdmission";
import FeeManagement from "@/components/admin/FeeManagement";
import TeacherManagement from "@/components/teacher/TeacherManagement";
import CommunicationCenter from "@/components/communication/CommunicationCenter";
import ReportsCenter from "@/components/reports/ReportsCenter";
import AcademicExamManager from "@/components/admin/AcademicExamManager";
import SystemAdminManager from "@/components/admin/SystemAdminManager";

export default function HomePage() {
  const { role, setRole, signOut } = useCampusStore();

  if (role === "landing") {
    return <OrbitusLanding />;
  }

  if (role === "roles") {
    return <RoleSelectionScreen />;
  }

  if (role === "register") {
    return <SchoolRegistrationPortal />;
  }

  if (role === "auth") {
    return <AuthScreen />;
  }


  return (
    <div className="min-h-screen flex flex-col justify-between">
      <div>
        <Navbar />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {role === "parent" && <ParentDashboard />}
          {role === "teacher" && <TeacherStudio />}
          {role === "driver" && <DriverCockpit />}
          {role === "student" && <StudentHub />}
          {role === "admin" && <AdminCenter />}
          {role === "admin_students" && <StudentAdmission />}
          {role === "admin_fees" && <FeeManagement />}
          {role === "admin_teachers" && <TeacherManagement />}
          {role === "admin_comms" && <CommunicationCenter />}
          {role === "admin_reports" && <ReportsCenter />}
          {role === "admin_academics" && <AcademicExamManager />}
          {role === "admin_system" && <SystemAdminManager />}
        </main>
      </div>

      {/* Modern Platform Footer */}
      <footer className="glass-panel border-t border-white/50 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-700">CampusOS</span>
            <span>· All-in-One Digital Campus Operating System</span>
          </div>

          {isDevMode() ? (
            <div className="flex items-center gap-3 font-medium">
              <span>Quick Switch:</span>
              <button onClick={() => setRole("parent")} className={role === "parent" ? "text-emerald-600 font-bold underline" : "hover:text-slate-900 transition-colors"}>Parent Dashboard</button>
              <span>•</span>
              <button onClick={() => setRole("teacher")} className={role === "teacher" ? "text-purple-600 font-bold underline" : "hover:text-slate-900 transition-colors"}>Teacher Studio</button>
              <span>•</span>
              <button onClick={() => setRole("driver")} className={role === "driver" ? "text-blue-600 font-bold underline" : "hover:text-slate-900 transition-colors"}>Driver View</button>
            </div>
          ) : (
            <button onClick={() => void signOut()} className="font-medium text-slate-500 hover:text-slate-900 transition-colors">Sign out</button>
          )}

          <div className="text-slate-400">
            Powered by Next.js 14 • Gemini 1.5/2.5 • OpenStreetMap • NPCI UPI
          </div>
        </div>
      </footer>
    </div>
  );
}
