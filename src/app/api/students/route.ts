import { apiError, apiOk } from "@/lib/api/errors";
import { requireApiRole } from "@/lib/api/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: Request) {
  try {
    const { schoolId } = await requireApiRole("admin", "teacher", "receptionist", "admissions_officer", "accountant");
    if (!schoolId) return apiError("Missing school context", 403);

    const { searchParams } = new URL(req.url);
    const includeInactive = searchParams.get("includeInactive") === "true";

    const supabase = await createSupabaseServerClient();

    let studentsQuery = supabase
      .from("students")
      .select("id, school_id, admission_no, full_name, date_of_birth, gender, section_id, roll_no, blood_group, medical_notes, status, is_active, sections(id, name, class_id, classes(id, name, grade_num))")
      .eq("school_id", schoolId)
      .order("full_name");

    if (!includeInactive) {
      studentsQuery = studentsQuery.eq("is_active", true);
    }

    const [{ data: students, error }, { data: academicYears }, { data: classes }, { data: sections }] = await Promise.all([
      studentsQuery,
      supabase.from("academic_years").select("id, name, is_current, effective_from, effective_to").eq("school_id", schoolId).order("effective_from", { ascending: false }),
      supabase.from("classes").select("id, name, grade_num").eq("school_id", schoolId).order("grade_num"),
      supabase.from("sections").select("id, name, class_id").eq("school_id", schoolId).order("name"),
    ]);

    if (error) {
      console.error("Failed to load students:", error.message);
      return apiError("Failed to load students", 500);
    }

    const formatted = (students || []).map((row: any) => {
      const sec = row.sections;
      const cls = sec?.classes;
      const gradeLabel = cls ? `${cls.name}${sec?.name ? `-${sec.name}` : ""}` : "Unassigned";
      return {
        ...row,
        grade: gradeLabel,
        section: sec?.name || gradeLabel,
        class_id: cls?.id || sec?.class_id || null,
      };
    });

    return apiOk({
      students: formatted,
      academicYears: academicYears ?? [],
      classes: classes ?? [],
      sections: sections ?? [],
    });
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(
      status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to load students",
      status === 401 || status === 403 ? status : 500
    );
  }
}

export async function POST(req: Request) {
  try {
    const { schoolId } = await requireApiRole("admin", "receptionist", "admissions_officer");
    if (!schoolId) return apiError("Missing school context", 403);

    const body = await req.json();
    const fullName = typeof body.full_name === "string" ? body.full_name.trim() : "";
    const admissionNo = typeof body.admission_no === "string" ? body.admission_no.trim() : "";
    if (!fullName || !admissionNo) {
      return apiError("Student name and admission number are required", 400);
    }

    const rawSectionId = typeof body.section_id === "string" ? body.section_id.trim() : "";
    const sectionId = UUID_RE.test(rawSectionId) ? rawSectionId : null;

    const supabase = await createSupabaseServerClient();
    const { data: student, error } = await supabase
      .from("students")
      .insert({
        school_id: schoolId,
        full_name: fullName,
        admission_no: admissionNo,
        date_of_birth: body.date_of_birth || null,
        gender: body.gender && ["male", "female", "other"].includes(body.gender) ? body.gender : null,
        roll_no: body.roll_no ? Number(body.roll_no) : null,
        section_id: sectionId,
        blood_group: body.blood_group || null,
        medical_notes: body.medical_notes || null,
        status: "active",
        is_active: true,
      })
      .select()
      .single();

    if (error || !student) {
      console.error("Failed to create student:", error?.message);
      return apiError(error?.message || "Failed to create student", 500);
    }

    // Create initial active enrollment segment for the current academic year if present
    try {
      const { data: currentYear } = await supabase
        .from("academic_years")
        .select("id")
        .eq("school_id", schoolId)
        .eq("is_current", true)
        .limit(1)
        .maybeSingle();

      if (currentYear?.id) {
        let classId: string | null = null;
        if (sectionId) {
          const { data: secRow } = await supabase
            .from("sections")
            .select("class_id")
            .eq("id", sectionId)
            .limit(1)
            .maybeSingle();
          classId = secRow?.class_id || null;
        }
        let resolvedRoll = student.roll_no ?? null;
        if (!resolvedRoll && sectionId) {
          const { data: maxRow } = await supabase
            .from("enrollments")
            .select("roll_no")
            .eq("school_id", schoolId)
            .eq("academic_year_id", currentYear.id)
            .eq("section_id", sectionId)
            .eq("status", "active")
            .order("roll_no", { ascending: false })
            .limit(1);
          resolvedRoll = (Number(maxRow?.[0]?.roll_no) || 0) + 1;
        }
        const { error: enrollErr } = await supabase.from("enrollments").insert({
          school_id: schoolId,
          student_id: student.id,
          academic_year_id: currentYear.id,
          class_id: classId,
          section_id: sectionId,
          roll_no: resolvedRoll,
          effective_from: new Date().toISOString().slice(0, 10),
          status: "active",
        });
        if (enrollErr) {
          const { data: fallbackRow } = await supabase
            .from("enrollments")
            .select("roll_no")
            .eq("school_id", schoolId)
            .eq("academic_year_id", currentYear.id)
            .eq("section_id", sectionId)
            .eq("status", "active")
            .order("roll_no", { ascending: false })
            .limit(1);
          const nextRoll = (Number(fallbackRow?.[0]?.roll_no) || 0) + 1;
          await supabase.from("enrollments").insert({
            school_id: schoolId,
            student_id: student.id,
            academic_year_id: currentYear.id,
            class_id: classId,
            section_id: sectionId,
            roll_no: nextRoll,
            effective_from: new Date().toISOString().slice(0, 10),
            status: "active",
          });
          await supabase.from("students").update({ roll_no: nextRoll }).eq("id", student.id);
        }
      }
    } catch (enrollErr) {
      console.warn("Enrollment segment creation notice:", enrollErr);
    }

    return apiOk({ student }, 201);
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(
      status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to create student",
      status === 401 || status === 403 ? status : 500
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { schoolId } = await requireApiRole("admin", "receptionist", "admissions_officer");
    if (!schoolId) return apiError("Missing school context", 403);

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id || !UUID_RE.test(id)) {
      return apiError("Valid student id is required", 400);
    }

    const supabase = await createSupabaseServerClient();
    const { error } = await supabase
      .from("students")
      .update({ is_active: false, status: "alumni", updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("school_id", schoolId);

    if (error) return apiError("Failed to remove student", 500);
    return apiOk({ removed: true });
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(
      status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to remove student",
      status === 401 || status === 403 ? status : 500
    );
  }
}
