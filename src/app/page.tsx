"use client";

import React from "react";
import { useCampusStore } from "@/context/CampusContext";
import AuthScreen from "@/components/auth/AuthScreen";
import RoleSelectionScreen from "@/components/auth/RoleSelectionScreen";
import SchoolRegistrationPortal from "@/components/registration/SchoolRegistrationPortal";
import OrbitusLanding from "@/components/landing/OrbitusLanding";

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

  return <OrbitusLanding />;
}
