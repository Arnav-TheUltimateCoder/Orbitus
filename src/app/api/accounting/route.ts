import crypto from "crypto";
import { apiError, apiOk } from "@/lib/api/errors";
import { requireApiRole } from "@/lib/api/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const METHOD_MAP: Record<string, string> = {
  UPI: "upi",
  Cash: "cash",
  "Bank Transfer": "neft",
  upi: "upi",
  cash: "cash",
  neft: "neft",
  cheque: "cheque",
  card: "card",
};

export async function GET() {
  try {
    const { schoolId } = await requireApiRole("admin", "accountant");
    if (!schoolId) return apiError("Missing school context", 403);

    const supabase = await createSupabaseServerClient();
    const [{ data: payments, error: pErr }, { data: expenses, error: eErr }, { data: invoices }] = await Promise.all([
      supabase
        .from("payments")
        .select("id, invoice_id, amount, method, provider_ref, utr, status, verified_at, created_at, verification_meta, invoices(invoice_no, student_id, students(full_name, admission_no))")
        .eq("school_id", schoolId)
        .order("created_at", { ascending: false }),
      supabase
        .from("expenses")
        .select("id, category, description, amount, expense_date, status, created_at")
        .eq("school_id", schoolId)
        .order("created_at", { ascending: false }),
      supabase
        .from("invoices")
        .select("id, invoice_no, total_amount, status, due_date, student_id, students(full_name, admission_no)")
        .eq("school_id", schoolId)
        .order("created_at", { ascending: false }),
    ]);

    if (pErr || eErr) {
      console.error("Accounting GET error:", pErr?.message || eErr?.message);
      return apiError("Failed to load accounting ledger", 500);
    }

    const formattedCollections = (payments || []).map((p: any) => {
      const stu = p.invoices?.students;
      const meta = p.verification_meta || {};
      return {
        id: p.provider_ref || p.id,
        paymentId: p.id,
        student: stu?.full_name || meta.student_name || "Student",
        admissionNo: stu?.admission_no || meta.admission_no || "N/A",
        amount: Number(p.amount),
        method: p.method === "upi" ? "UPI" : p.method === "cash" ? "Cash" : "Bank Transfer",
        status: p.status === "verified" ? "Collected" : "Pending",
        utr: p.utr,
        date: (p.verified_at || p.created_at || "").slice(0, 10),
      };
    });

    // Also include unpaid invoices that have no payment yet
    const pendingInvoices = (invoices || [])
      .filter((inv: any) => inv.status === "unpaid" || inv.status === "overdue" || inv.status === "partial")
      .map((inv: any) => ({
        id: inv.invoice_no,
        invoiceId: inv.id,
        student: inv.students?.full_name || "Student",
        admissionNo: inv.students?.admission_no || "N/A",
        amount: Number(inv.total_amount),
        method: "UPI" as const,
        status: "Pending" as const,
        date: inv.due_date || new Date().toISOString().slice(0, 10),
      }));

    const formattedExpenses = (expenses || []).map((e: any) => ({
      id: e.id,
      category: e.category,
      description: e.description,
      amount: Number(e.amount),
      date: e.expense_date,
      status: e.status,
    }));

    return apiOk({
      collections: [...formattedCollections, ...pendingInvoices],
      expenses: formattedExpenses,
    });
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(
      status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to load accounting ledger",
      status === 401 || status === 403 ? status : 500
    );
  }
}

export async function POST(req: Request) {
  try {
    const { schoolId, dbUserId } = await requireApiRole("admin", "accountant");
    if (!schoolId) return apiError("Missing school context", 403);

    const body = await req.json();
    const supabase = await createSupabaseServerClient();

    if (body.type === "expense") {
      const category = typeof body.category === "string" ? body.category.trim() : "";
      const description = typeof body.description === "string" ? body.description.trim() : "";
      const amount = Number(body.amount);
      if (!category || !description || !Number.isFinite(amount) || amount <= 0) {
        return apiError("Valid category, description, and positive amount are required", 400);
      }

      const { data, error } = await supabase
        .from("expenses")
        .insert({
          school_id: schoolId,
          category,
          description,
          amount,
          expense_date: body.date || new Date().toISOString().slice(0, 10),
          status: "Submitted",
          recorded_by: dbUserId,
        })
        .select()
        .single();

      if (error) return apiError("Failed to record expense", 500);
      return apiOk({ expense: data }, 201);
    }

    // Fee collection: link to student if found by admission_no, create verified invoice + payment
    const studentName = typeof body.student === "string" ? body.student.trim() : "";
    const admissionNo = typeof body.admissionNo === "string" ? body.admissionNo.trim() : "";
    const amount = Number(body.amount);
    const methodKey = METHOD_MAP[String(body.method || "UPI")] || "upi";

    if (!studentName || !admissionNo || !Number.isFinite(amount) || amount <= 0) {
      return apiError("Student name, admission number, and positive amount are required", 400);
    }

    const { data: studentRow } = await supabase
      .from("students")
      .select("id, full_name, admission_no")
      .eq("school_id", schoolId)
      .ilike("admission_no", admissionNo)
      .limit(1)
      .maybeSingle();

    let targetStudentId = studentRow?.id;
    if (!targetStudentId) {
      return apiError(`Student with admission number ${admissionNo} not found in this school`, 404);
    }

    const invoiceNo = `INV-${new Date().getFullYear()}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
    const { data: invoice, error: invErr } = await supabase
      .from("invoices")
      .insert({
        school_id: schoolId,
        student_id: targetStudentId,
        invoice_no: invoiceNo,
        total_amount: Math.round(amount),
        due_date: new Date().toISOString().slice(0, 10),
        status: "paid",
      })
      .select()
      .single();

    if (invErr || !invoice) {
      return apiError(invErr?.message || "Failed to create invoice", 500);
    }

    const receiptRef = `RCPT-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const { data: payment, error: payErr } = await supabase
      .from("payments")
      .insert({
        school_id: schoolId,
        invoice_id: invoice.id,
        amount: Math.round(amount),
        method: methodKey,
        provider_ref: receiptRef,
        utr: body.utr || receiptRef,
        status: "verified",
        verified_at: new Date().toISOString(),
        verification_meta: {
          student_name: studentRow?.full_name || studentName,
          admission_no: studentRow?.admission_no || admissionNo,
          recorded_by: dbUserId,
        },
      })
      .select()
      .single();

    if (payErr || !payment) {
      return apiError(payErr?.message || "Failed to record payment", 500);
    }

    return apiOk({ collection: payment }, 201);
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(
      status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to save ledger item",
      status === 401 || status === 403 ? status : 500
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const { schoolId, dbUserId } = await requireApiRole("admin", "accountant");
    if (!schoolId) return apiError("Missing school context", 403);

    const body = await req.json();
    const supabase = await createSupabaseServerClient();

    if (body.type === "expense" && body.id) {
      const nextStatus = body.status === "Rejected" ? "Rejected" : "Approved";
      const { error } = await supabase
        .from("expenses")
        .update({ status: nextStatus, approved_by: dbUserId, updated_at: new Date().toISOString() })
        .eq("id", body.id)
        .eq("school_id", schoolId);
      if (error) return apiError("Failed to update expense", 500);
      return apiOk({ updated: true });
    }

    const targetInvoiceId = body.invoiceId || body.invoice_id;
    if (targetInvoiceId) {
      await supabase
        .from("invoices")
        .update({ status: "paid", updated_at: new Date().toISOString() })
        .eq("id", targetInvoiceId)
        .eq("school_id", schoolId);
      return apiOk({ updated: true });
    }

    if (body.paymentId) {
      await supabase
        .from("payments")
        .update({
          status: "verified",
          verified_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", body.paymentId)
        .eq("school_id", schoolId);
      return apiOk({ updated: true });
    }

    return apiError("Missing target identifier", 400);
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(
      status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to update ledger item",
      status === 401 || status === 403 ? status : 500
    );
  }
}
