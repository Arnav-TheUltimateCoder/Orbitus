import { calculatePlanQuote, type PlanId, type PlanQuote } from "./plans";

export type SubscriptionStatus =
  | "active"
  | "renewal_window"
  | "grace_period"
  | "read_only"
  | "suspended";

export interface SubscriptionPermissions {
  canView: boolean;
  canExport: boolean;
  canWrite: boolean;
  canUseAiWorkMode: boolean;
  canStaffSignIn: boolean;
  canRenew: boolean;
}

export interface SubscriptionEvaluation {
  status: SubscriptionStatus;
  statusLabel: string;
  summary: string;
  periodStart: string | null;
  periodEnd: string | null;
  daysRemaining: number | null;
  daysOverdue: number;
  permissions: SubscriptionPermissions;
  quote: PlanQuote | null;
  dataRetentionNote: string;
}

export interface LifecycleStageSpec {
  id: SubscriptionStatus | "archive";
  title: string;
  window: string;
  access: string;
  reminders: string;
}

export const RENEWAL_WINDOW_DAYS = 60;
export const GRACE_PERIOD_DAYS = 30;
export const READ_ONLY_DAYS = 60;
export const ARCHIVE_RETENTION_DAYS = 180;

const MANAGEMENT_ROLES = new Set([
  "admin",
  "school_admin",
  "principal",
  "vice_principal",
  "owner",
  "school_owner",
  "trustee",
  "super_admin",
  "platform_super_admin",
  "accountant",
]);

export function canRoleManageSubscription(role: string | null | undefined): boolean {
  if (!role) return false;
  return MANAGEMENT_ROLES.has(role.trim().toLowerCase());
}

export function getLifecycleStages(): LifecycleStageSpec[] {
  return [
    {
      id: "active",
      title: "Active",
      window: "More than 60 days left",
      access: "Full campus workspace, write access, exports, and OrbAI Work Mode.",
      reminders: "No renewal alerts required.",
    },
    {
      id: "renewal_window",
      title: "Renewal Window",
      window: "60 to 0 days before expiry",
      access: "Full access continues with the upcoming annual quote ready for review.",
      reminders: "Automated reminders at 60, 30, 14, 7, and 1 day before expiry.",
    },
    {
      id: "grace_period",
      title: "Grace Period",
      window: "Days 1–30 past due",
      access: "Full access remains enabled so exams and attendance are never disrupted.",
      reminders: "Admin-only banner and notices on days 1, 7, 15, and 25.",
    },
    {
      id: "read_only",
      title: "Read-Only Mode",
      window: "Days 31–60 past due",
      access: "View and export existing records and pay to renew. New entries and bulk actions pause.",
      reminders: "Escalated notice to Owner, Principal, and Accountant.",
    },
    {
      id: "suspended",
      title: "Suspended",
      window: "Day 61+ past due",
      access: "Only Owner, Principal, or Accountant can sign in to renew or download a full archive.",
      reminders: "Final notice with instant reactivation upon payment verification.",
    },
    {
      id: "archive",
      title: "Archive & Retention",
      window: "After day 180 past due",
      access: "Encrypted cold retention for statutory records. Zero silent deletion.",
      reminders: "Written notice issued prior to any archival action.",
    },
  ];
}

function startOfUtcDay(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

export function evaluateSubscriptionLifecycle(params: {
  planId?: string | null;
  studentCount?: number | string | null;
  periodStart?: string | null;
  periodEnd?: string | null;
  now?: Date;
}): SubscriptionEvaluation {
  const now = params.now ?? new Date();
  const quoteResult = calculatePlanQuote(params.planId ?? "", params.studentCount ?? "");
  const quote = quoteResult.ok ? quoteResult.quote : null;

  const periodStart = params.periodStart ?? null;
  const periodEnd = params.periodEnd ?? null;

  const parsedEnd = periodEnd ? new Date(periodEnd) : null;
  const validEnd = parsedEnd && !Number.isNaN(parsedEnd.getTime()) ? parsedEnd : null;

  if (!validEnd) {
    return {
      status: "active",
      statusLabel: "Active",
      summary: "No expiry date is currently recorded for this institution.",
      periodStart,
      periodEnd,
      daysRemaining: null,
      daysOverdue: 0,
      permissions: {
        canView: true,
        canExport: true,
        canWrite: true,
        canUseAiWorkMode: true,
        canStaffSignIn: true,
        canRenew: true,
      },
      quote,
      dataRetentionNote: "Institutional records are never deleted automatically.",
    };
  }

  const diffDays = Math.floor((startOfUtcDay(validEnd) - startOfUtcDay(now)) / 86_400_000);

  if (diffDays > RENEWAL_WINDOW_DAYS) {
    return {
      status: "active",
      statusLabel: "Active",
      summary: `Your annual licence is active with ${diffDays} days remaining.`,
      periodStart,
      periodEnd,
      daysRemaining: diffDays,
      daysOverdue: 0,
      permissions: {
        canView: true,
        canExport: true,
        canWrite: true,
        canUseAiWorkMode: true,
        canStaffSignIn: true,
        canRenew: true,
      },
      quote,
      dataRetentionNote: "All student, attendance, and financial records are preserved.",
    };
  }

  if (diffDays >= 0) {
    return {
      status: "renewal_window",
      statusLabel: "Renewal Window",
      summary:
        diffDays === 0
          ? "Your annual licence expires today. Renew now to avoid interruption."
          : `Renewal is open — ${diffDays} day${diffDays === 1 ? "" : "s"} remaining in your current term.`,
      periodStart,
      periodEnd,
      daysRemaining: diffDays,
      daysOverdue: 0,
      permissions: {
        canView: true,
        canExport: true,
        canWrite: true,
        canUseAiWorkMode: true,
        canStaffSignIn: true,
        canRenew: true,
      },
      quote,
      dataRetentionNote: "Renewing extends your term with zero downtime or data migration.",
    };
  }

  const daysOverdue = Math.abs(diffDays);

  if (daysOverdue <= GRACE_PERIOD_DAYS) {
    return {
      status: "grace_period",
      statusLabel: "Grace Period",
      summary: `Subscription is ${daysOverdue} day${daysOverdue === 1 ? "" : "s"} past due. Full access remains enabled until day ${GRACE_PERIOD_DAYS}.`,
      periodStart,
      periodEnd,
      daysRemaining: 0,
      daysOverdue,
      permissions: {
        canView: true,
        canExport: true,
        canWrite: true,
        canUseAiWorkMode: true,
        canStaffSignIn: true,
        canRenew: true,
      },
      quote,
      dataRetentionNote: `Read-only mode begins automatically after day ${GRACE_PERIOD_DAYS} past due.`,
    };
  }

  if (daysOverdue <= READ_ONLY_DAYS) {
    return {
      status: "read_only",
      statusLabel: "Read-Only Mode",
      summary: `Subscription is ${daysOverdue} days past due. Staff can view and export records while new entries are paused.`,
      periodStart,
      periodEnd,
      daysRemaining: 0,
      daysOverdue,
      permissions: {
        canView: true,
        canExport: true,
        canWrite: false,
        canUseAiWorkMode: false,
        canStaffSignIn: true,
        canRenew: true,
      },
      quote,
      dataRetentionNote: `Account suspension begins after day ${READ_ONLY_DAYS}. Existing records remain intact.`,
    };
  }

  return {
    status: "suspended",
    statusLabel: "Suspended",
    summary: `Subscription is ${daysOverdue} days past due. Only Owner, Principal, or Accountant can sign in to renew or export archives.`,
    periodStart,
    periodEnd,
    daysRemaining: 0,
    daysOverdue,
    permissions: {
      canView: true,
      canExport: true,
      canWrite: false,
      canUseAiWorkMode: false,
      canStaffSignIn: false,
      canRenew: true,
    },
    quote,
    dataRetentionNote: `Encrypted records are retained for at least ${ARCHIVE_RETENTION_DAYS} days with zero silent deletion.`,
  };
}
