import { apiError, apiOk } from "@/lib/api/errors";
import { requireApiUser } from "@/lib/api/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const { schoolId, dbUserId, role } = await requireApiUser();
    if (!schoolId) {
      return apiOk({
        totalStudents: 0,
        presentToday: 0,
        attendanceRate: 0,
        activeRoutes: 0,
        noticesCount: 0,
        unpaidFeesCount: 0,
      });
    }

    const today = new Date().toISOString().slice(0, 10);
    const supabase = await createSupabaseServerClient();

    const [
      { count: totalStudents },
      { data: todayAttendance },
      { count: activeRoutes },
      { count: noticesCount },
      { data: pendingInvoices },
      { data: subjects },
    ] = await Promise.all([
      supabase.from("students").select("id", { count: "exact", head: true }).eq("school_id", schoolId).eq("is_active", true),
      supabase.from("attendance").select("status").eq("school_id", schoolId).eq("session_date", today),
      supabase.from("routes").select("id", { count: "exact", head: true }).eq("school_id", schoolId).eq("is_active", true),
      supabase.from("notices").select("id", { count: "exact", head: true }).eq("school_id", schoolId),
      supabase.from("invoices").select("id, total_amount, status").eq("school_id", schoolId).in("status", ["unpaid", "partial", "overdue"]),
      supabase.from("subjects").select("id, name").eq("school_id", schoolId).limit(3),
    ]);

    const attList = todayAttendance || [];
    const presentToday = attList.filter((a: any) => a.status === "present" || a.status === "late").length;
    const attendanceRate = attList.length > 0 ? Math.round((presentToday / attList.length) * 1000) / 10 : 0;

    return apiOk({
      schoolId,
      role,
      dbUserId,
      totalStudents: totalStudents ?? 0,
      presentToday,
      markedToday: attList.length,
      attendanceRate,
      activeRoutes: activeRoutes ?? 0,
      noticesCount: noticesCount ?? 0,
      unpaidFeesCount: (pendingInvoices || []).length,
      unpaidFeesTotal: (pendingInvoices || []).reduce((sum: number, i: any) => sum + Number(i.total_amount || 0), 0),
      nextSubject: subjects?.[0]?.name || null,
    });
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(
      status === 401 ? "Unauthorized" : "Failed to load summary",
      status === 401 ? 401 : 500
    );
  }
}
