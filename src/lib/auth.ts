import { ActiveRole } from "@/types";

export const DASHBOARD_ROLES = ["parent", "teacher", "driver", "student", "admin"] as const;

export type AppRole = (typeof DASHBOARD_ROLES)[number];

export function isDevMode() {
  return process.env.NEXT_PUBLIC_DEV_MODE === "true";
}

export function roleFromClaims(user: {
  app_metadata?: Record<string, unknown>;
} | null): ActiveRole {
  const role = user?.app_metadata?.role as string | undefined;
  if (role && (DASHBOARD_ROLES as readonly string[]).includes(role)) {
    return role as ActiveRole;
  }
  return "auth";
}

export function schoolIdFromClaims(user: {
  app_metadata?: Record<string, unknown>;
} | null): string | null {
  const id = user?.app_metadata?.school_id as string | undefined;
  return id || null;
}

export function emailForParentPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return `${digits}@parent.orbitus`;
}

export function emailForAdmission(admissionNo: string) {
  return `${admissionNo.trim().toLowerCase()}@student.orbitus`;
}

export const DEMO_STAFF_LOGINS: Record<"teacher" | "driver" | "admin", { email: string; password: string }> = {
  teacher: { email: "teacher@greenvalley.orbitus", password: "1408" },
  driver: { email: "driver@greenvalley.orbitus", password: "1408" },
  admin: { email: "admin@greenvalley.orbitus", password: "4209" },
};
