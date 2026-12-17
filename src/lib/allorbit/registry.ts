export type AllOrbitCategory =
  | "Core & Governance"
  | "Finance & Commerce"
  | "Academics & People"
  | "Operations & Safety"
  | "Productivity & Web";

export type AllOrbitStatus = "implemented" | "partial" | "requires_config";

export interface AllOrbitApp {
  id: string;
  name: string;
  shortName: string;
  description: string;
  category: AllOrbitCategory;
  href: string;
  status: AllOrbitStatus;
  allowedRoles: string[];
  dependencies: string[];
  iconName: string;
}

export const ALLORBIT_APPS: AllOrbitApp[] = [
  {
    id: "orbit-erp",
    name: "Orbit ERP",
    shortName: "ERP",
    description: "School configuration, student institutional records, policies, and administrative workflows.",
    category: "Core & Governance",
    href: "/students",
    status: "implemented",
    allowedRoles: ["admin", "receptionist", "admissions_officer"],
    dependencies: [],
    iconName: "Building2",
  },
  {
    id: "orbit-accounts",
    name: "Orbit Accounts",
    shortName: "Accounts",
    description: "Accounting control desk, ledgers, expense approvals, and financial audit reports.",
    category: "Finance & Commerce",
    href: "/accounting",
    status: "implemented",
    allowedRoles: ["admin", "accountant"],
    dependencies: ["orbit-erp"],
    iconName: "BookOpenCheck",
  },
  {
    id: "orbit-admissions",
    name: "Orbit Admissions",
    shortName: "Admissions",
    description: "Admission inquiries, appointments, document verification, and enrollment management.",
    category: "Core & Governance",
    href: "/appointments",
    status: "implemented",
    allowedRoles: ["admin", "receptionist", "admissions_officer"],
    dependencies: ["orbit-erp"],
    iconName: "UserPlus",
  },
  {
    id: "orbit-fees",
    name: "Orbit Fees",
    shortName: "Fees",
    description: "Fee structures, dues, UPI/cash/bank collections, and verifiable digital receipts.",
    category: "Finance & Commerce",
    href: "/fees",
    status: "implemented",
    allowedRoles: ["admin", "accountant"],
    dependencies: ["orbit-erp", "orbit-accounts"],
    iconName: "CreditCard",
  },
  {
    id: "orbit-drive",
    name: "Orbit Drive",
    shortName: "Drive",
    description: "Tenant-isolated institutional document vault, uploads, and access logs.",
    category: "Productivity & Web",
    href: "/vault",
    status: "implemented",
    allowedRoles: ["admin", "teacher", "receptionist", "admissions_officer"],
    dependencies: ["orbit-erp"],
    iconName: "HardDrive",
  },
  {
    id: "orbit-attendance",
    name: "Orbit Attendance",
    shortName: "Attendance",
    description: "Class-wise student attendance, register sealing, and offline outbox sync.",
    category: "Academics & People",
    href: "/attendance",
    status: "implemented",
    allowedRoles: ["admin", "teacher"],
    dependencies: ["orbit-erp"],
    iconName: "CheckSquare",
  },
  {
    id: "orbit-schedule",
    name: "Orbit Schedule",
    shortName: "Schedule",
    description: "Class timetables, period configuration, and automated substitute teacher matching.",
    category: "Academics & People",
    href: "/substitutes",
    status: "implemented",
    allowedRoles: ["admin", "teacher"],
    dependencies: ["orbit-erp"],
    iconName: "Calendar",
  },
  {
    id: "orbit-exams",
    name: "Orbit Exams",
    shortName: "Exams",
    description: "Curriculum-aligned exam paper generation, marking keys, and assessment workflows.",
    category: "Academics & People",
    href: "/exam-maker",
    status: "implemented",
    allowedRoles: ["admin", "teacher"],
    dependencies: ["orbit-erp"],
    iconName: "GraduationCap",
  },
  {
    id: "orbit-learn",
    name: "Orbit Learn",
    shortName: "Learn",
    description: "Teacher-side lesson planning, syllabus tracking, and OrbAI academic copilot.",
    category: "Academics & People",
    href: "/ai",
    status: "implemented",
    allowedRoles: ["admin", "teacher"],
    dependencies: ["orbit-erp"],
    iconName: "Bot",
  },
  {
    id: "orbit-connect",
    name: "Orbit Connect",
    shortName: "Connect",
    description: "Internal staff messaging, circulars, announcements, and email/Telegram dispatch.",
    category: "Productivity & Web",
    href: "/notices",
    status: "implemented",
    allowedRoles: ["admin", "teacher", "receptionist", "accountant"],
    dependencies: ["orbit-erp"],
    iconName: "Megaphone",
  },
  {
    id: "orbit-fleet",
    name: "Orbit Fleet",
    shortName: "Fleet",
    description: "Live bus GPS telemetry, route management, driver console, and boarding logs.",
    category: "Operations & Safety",
    href: "/driver",
    status: "implemented",
    allowedRoles: ["admin", "driver"],
    dependencies: ["orbit-erp"],
    iconName: "Bus",
  },
  {
    id: "orbit-pay",
    name: "Orbit Pay",
    shortName: "Pay",
    description: "Direct Bharat UPI QR settlement, transaction records, and payment verification.",
    category: "Finance & Commerce",
    href: "/fees",
    status: "implemented",
    allowedRoles: ["admin", "accountant"],
    dependencies: ["orbit-fees"],
    iconName: "QrCode",
  },
  {
    id: "orbit-secure",
    name: "Orbit Secure",
    shortName: "Secure",
    description: "Gate visitor passes, security incident reporting, and staff desk idle protection.",
    category: "Operations & Safety",
    href: "/visitors",
    status: "implemented",
    allowedRoles: ["admin", "receptionist"],
    dependencies: ["orbit-erp"],
    iconName: "ShieldAlert",
  },
];
