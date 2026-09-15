"use client";

import { useCampusStore } from "@/context/CampusContext";
import { isDevMode } from "@/lib/auth";

export function useAuth() {
  const { role, schoolId, userId, signOut } = useCampusStore();
  return {
    role,
    schoolId,
    userId,
    isAuthenticated: Boolean(userId) || (isDevMode() && role !== "landing" && role !== "auth"),
    signOut,
  };
}
