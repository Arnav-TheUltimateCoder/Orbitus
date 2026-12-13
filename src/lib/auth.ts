export const DASHBOARD_ROLES = [
  "parent",
  "teacher",
  "driver",
  "student",
  "admin",
  "receptionist",
  "accountant",
  "admissions_officer",
] as const;

export type AppRole = (typeof DASHBOARD_ROLES)[number];

export function isDevMode() {
  return process.env.NEXT_PUBLIC_DEV_MODE === "true";
}

export function roleFromClaims(user: {
  app_metadata?: Record<string, unknown>;
  user_metadata?: Record<string, unknown>;
  email?: string;
} | null): AppRole {
  if (user?.email?.toLowerCase() === "arnavshesh@gmail.com") {
    return "admin";
  }

  const role = (user?.app_metadata?.role || user?.user_metadata?.role) as string | undefined;
  if (role && (DASHBOARD_ROLES as readonly string[]).includes(role)) {
    return role as AppRole;
  }

  if (isDevMode() && typeof window !== "undefined") {
    const localRole = localStorage.getItem("orbitus_mock_role");
    if (localRole && (DASHBOARD_ROLES as readonly string[]).includes(localRole)) {
      return localRole as AppRole;
    }
  }

  return "student";
}

export function schoolIdFromClaims(user: {
  app_metadata?: Record<string, unknown>;
  user_metadata?: Record<string, unknown>;
} | null): string | null {
  const id = (user?.app_metadata?.school_id || user?.user_metadata?.school_id) as string | undefined;
  return id || null;
}

export function emailForParentPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return `${digits}@parent.orbitus`;
}

export function emailForAdmission(admissionNo: string) {
  return `${admissionNo.trim().toLowerCase()}@student.orbitus`;
}

export const DEMO_STAFF_LOGINS: Record<"teacher" | "driver" | "admin" | "receptionist" | "accountant" | "admissions_officer", { email: string; password: string }> = {
  teacher: { email: "teacher@madschool.orbitus", password: "OrbitusTest!2026" },
  driver: { email: "driver@madschool.orbitus", password: "OrbitusTest!2026" },
  admin: { email: "admin@madschool.orbitus", password: "OrbitusTest!2026" },
  receptionist: { email: "reception@madschool.orbitus", password: "OrbitusTest!2026" },
  accountant: { email: "accounts@madschool.orbitus", password: "OrbitusTest!2026" },
  admissions_officer: { email: "admissions@madschool.orbitus", password: "OrbitusTest!2026" },
};

export const SCHOOL_DEMO_LOGINS: Record<
  string,
  Record<"teacher" | "driver" | "admin" | "student" | "parent" | "receptionist" | "accountant" | "admissions_officer", { emailOrId: string; passwordOrPin: string }>
> = {
  "mad-school": {
    admin: { emailOrId: "admin@madschool.orbitus", passwordOrPin: "OrbitusTest!2026" },
    teacher: { emailOrId: "teacher@madschool.orbitus", passwordOrPin: "OrbitusTest!2026" },
    driver: { emailOrId: "driver@madschool.orbitus", passwordOrPin: "OrbitusTest!2026" },
    receptionist: { emailOrId: "reception@madschool.orbitus", passwordOrPin: "OrbitusTest!2026" },
    accountant: { emailOrId: "accounts@madschool.orbitus", passwordOrPin: "OrbitusTest!2026" },
    admissions_officer: { emailOrId: "admissions@madschool.orbitus", passwordOrPin: "OrbitusTest!2026" },
    student: { emailOrId: "GR-MAD-2026", passwordOrPin: "1408" },
    parent: { emailOrId: "9876543210", passwordOrPin: "4209" },
  },
  "green-valley": {
    admin: { emailOrId: "admin@greenvalley.orbitus", passwordOrPin: "4209" },
    teacher: { emailOrId: "teacher@greenvalley.orbitus", passwordOrPin: "1408" },
    driver: { emailOrId: "driver@greenvalley.orbitus", passwordOrPin: "1408" },
    receptionist: { emailOrId: "reception@greenvalley.orbitus", passwordOrPin: "OrbitusTest!2026" },
    accountant: { emailOrId: "accounts@greenvalley.orbitus", passwordOrPin: "OrbitusTest!2026" },
    admissions_officer: { emailOrId: "admissions@greenvalley.orbitus", passwordOrPin: "OrbitusTest!2026" },
    student: { emailOrId: "GR-2024-418", passwordOrPin: "1408" },
    parent: { emailOrId: "9876543210", passwordOrPin: "4209" },
  },
};
