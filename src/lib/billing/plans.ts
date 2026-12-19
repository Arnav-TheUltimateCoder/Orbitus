export type PlanId = "essential" | "plus" | "pro";

export interface OrbitusPlanDefinition {
  id: PlanId;
  name: string;
  tagline: string;
  annualCampusFee: number | null;
  perStudentAnnualFee: number | null;
  pricingApproved: boolean;
}

export interface PlanQuote {
  planId: PlanId;
  planName: string;
  studentCount: number;
  annualCampusFee: number | null;
  perStudentAnnualFee: number | null;
  studentLicenceCharge: number | null;
  totalAnnualFee: number | null;
  pricingApproved: boolean;
  pricingStatus: "approved" | "pending_approved_pricing";
}

function readAmount(raw: string | undefined, fallback: number): number {
  if (!raw || raw.trim() === "") return fallback;
  const num = Number(raw.trim());
  if (!Number.isFinite(num) || num < 0) return fallback;
  return num;
}

/**
 * Single source of truth for the three paid annual Orbitus plans.
 * Approved pricing:
 * - Essential: ₹18,000/yr campus fee + ₹20/student/yr
 * - Plus:      ₹24,000/yr campus fee + ₹20/student/yr
 * - Pro:       ₹32,000/yr campus fee + ₹20/student/yr
 * Environment variables may override these defaults if configured.
 */
export function getOrbitusPlans(): OrbitusPlanDefinition[] {
  return [
    {
      id: "essential",
      name: "Essential",
      tagline: "Core campus operations, attendance, notices, and digital receipts.",
      annualCampusFee: readAmount(process.env.NEXT_PUBLIC_ORBITUS_PLAN_ESSENTIAL_CAMPUS_FEE, 18000),
      perStudentAnnualFee: readAmount(process.env.NEXT_PUBLIC_ORBITUS_PLAN_ESSENTIAL_PER_STUDENT_FEE, 20),
      pricingApproved: true,
    },
    {
      id: "plus",
      name: "Plus",
      tagline: "Full staff workspace, admissions, accounting desk, and document vault.",
      annualCampusFee: readAmount(process.env.NEXT_PUBLIC_ORBITUS_PLAN_PLUS_CAMPUS_FEE, 24000),
      perStudentAnnualFee: readAmount(process.env.NEXT_PUBLIC_ORBITUS_PLAN_PLUS_PER_STUDENT_FEE, 20),
      pricingApproved: true,
    },
    {
      id: "pro",
      name: "Pro",
      tagline: "Complete institutional suite with OrbAI Work Mode and priority onboarding.",
      annualCampusFee: readAmount(process.env.NEXT_PUBLIC_ORBITUS_PLAN_PRO_CAMPUS_FEE, 32000),
      perStudentAnnualFee: readAmount(process.env.NEXT_PUBLIC_ORBITUS_PLAN_PRO_PER_STUDENT_FEE, 20),
      pricingApproved: true,
    },
  ];
}

export function isValidPlanId(value: unknown): value is PlanId {
  return value === "essential" || value === "plus" || value === "pro";
}

/**
 * Parses a student count strictly as a positive whole integer (>= 1).
 * Rejects blank strings, decimals, negatives, zero, scientific notation, and non-numeric values.
 */
export function parseStudentCount(raw: unknown): number | null {
  if (typeof raw === "number") {
    return Number.isInteger(raw) && raw >= 1 ? raw : null;
  }
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!/^[1-9]\d*$/.test(trimmed)) return null;
    const parsed = Number(trimmed);
    return Number.isSafeInteger(parsed) && parsed >= 1 ? parsed : null;
  }
  return null;
}

export function calculatePlanQuote(
  planId: unknown,
  rawStudentCount: unknown
): { ok: true; quote: PlanQuote } | { ok: false; error: string } {
  const normalizedPlanId = typeof planId === "string" ? planId.trim().toLowerCase() : "";
  if (!isValidPlanId(normalizedPlanId)) {
    return { ok: false, error: "Please select a valid annual plan: Essential, Plus, or Pro." };
  }

  const studentCount = parseStudentCount(rawStudentCount);
  if (studentCount === null) {
    return { ok: false, error: "Please enter a valid positive whole-number student count (1 or more)." };
  }

  const plan = getOrbitusPlans().find((p) => p.id === normalizedPlanId);
  if (!plan) {
    return { ok: false, error: "Selected plan could not be found." };
  }

  if (plan.pricingApproved && plan.annualCampusFee !== null && plan.perStudentAnnualFee !== null) {
    const studentLicenceCharge = Math.round(plan.perStudentAnnualFee * studentCount * 100) / 100;
    const totalAnnualFee = Math.round((plan.annualCampusFee + studentLicenceCharge) * 100) / 100;
    return {
      ok: true,
      quote: {
        planId: plan.id,
        planName: plan.name,
        studentCount,
        annualCampusFee: plan.annualCampusFee,
        perStudentAnnualFee: plan.perStudentAnnualFee,
        studentLicenceCharge,
        totalAnnualFee,
        pricingApproved: true,
        pricingStatus: "approved",
      },
    };
  }

  return {
    ok: true,
    quote: {
      planId: plan.id,
      planName: plan.name,
      studentCount,
      annualCampusFee: null,
      perStudentAnnualFee: null,
      studentLicenceCharge: null,
      totalAnnualFee: null,
      pricingApproved: false,
      pricingStatus: "pending_approved_pricing",
    },
  };
}

export function formatInrAmount(amount: number | null): string {
  if (amount === null) return "Pending approved pricing";
  return `₹${amount.toLocaleString("en-IN")}`;
}
