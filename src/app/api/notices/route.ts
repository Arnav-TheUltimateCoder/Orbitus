import { apiError, apiOk } from "@/lib/api/errors";
import { requireApiUser } from "@/lib/api/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    await requireApiUser();
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("notices")
      .select("id, title, category, priority, content, published_at")
      .order("published_at", { ascending: false });

    if (error) return apiError("Failed to load notices", 500);
    return apiOk({ notices: data ?? [] });
  } catch (err) {
    const status = (err as { status?: number }).status === 401 ? 401 : 500;
    return apiError(status === 401 ? "Unauthorized" : "Failed to load notices", status);
  }
}
