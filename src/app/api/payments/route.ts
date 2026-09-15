import { apiError, apiOk } from "@/lib/api/errors";
import { requireApiUser } from "@/lib/api/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    await requireApiUser();
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("invoices")
      .select("id, student_id, total_amount, status, due_date, invoice_items(id, title, category, amount)")
      .order("created_at", { ascending: false });

    if (error) return apiError("Failed to load invoices", 500);
    return apiOk({ invoices: data ?? [] });
  } catch (err) {
    const status = (err as { status?: number }).status === 401 ? 401 : 500;
    return apiError(status === 401 ? "Unauthorized" : "Failed to load invoices", status);
  }
}
