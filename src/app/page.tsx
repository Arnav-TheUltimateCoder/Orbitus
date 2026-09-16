"use client";

import React from "react";
import { useCampusStore } from "@/context/CampusContext";
import AuthScreen from "@/components/auth/AuthScreen";
import RoleSelectionScreen from "@/components/auth/RoleSelectionScreen";
import SchoolRegistrationPortal from "@/components/registration/SchoolRegistrationPortal";
import OrbitusLanding from "@/components/landing/OrbitusLanding";
import Navbar from "@/components/layout/Navbar";
import ParentDashboard from "@/components/parent/ParentDashboard";
import TeacherStudio from "@/components/quiz/TeacherStudio";
import DriverCockpit from "@/components/transit/DriverCockpit";
import { AdminCenter, StudentHub } from "@/components/hubs/RoleHubs";

export default function HomePage() {
  const { role } = useCampusStore();

  if (role === "roles") {
    return <RoleSelectionScreen />;
  }

  if (role === "register") {
    return <SchoolRegistrationPortal />;
  }

  if (role === "auth") {
    return <AuthScreen />;
  }

  const portal =
    role === "parent" ? <ParentDashboard /> :
    role === "teacher" ? <TeacherStudio /> :
    role === "driver" ? <DriverCockpit /> :
    role === "student" ? <StudentHub /> :
    role === "admin" ? <AdminCenter /> : null;

  if (portal) {
    return (
      <div className="min-h-screen flex flex-col justify-between">
        <Navbar />
        <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {portal}
        </main>
      </div>
    );
  }

  return <OrbitusLanding />;
}
