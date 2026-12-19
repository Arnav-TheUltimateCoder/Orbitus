import { NextResponse } from "next/server";
import { apiError, apiOk } from "@/lib/api/errors";
import { requireApiRole } from "@/lib/api/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  buildErrorCsv,
  parseCsvLines,
  validateStudentImportRows,
  type RawStudentImportRow,
  type StudentImportIssue,
} from "@/lib/imports/studentImport";

export async function GET() {
  const template = [
    "admission_no,full_name,gender,date_of_birth,class_name,section_name,roll_no,blood_group,guardian_phone",
    "ADM-2026-101,Aarav Sharma,male,2012-05-14,Grade 9,A,1,O+,9820011122",
    "ADM-2026-102,Ananya Iyer,female,2012-08-22,Grade 9,A,2,A+,9820033344",
  ].join("\n");

  return new NextResponse(template, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="orbitus_student_import_template.csv"',
    },
  });
}

export async function POST(req: Request) {
  try {
    const { schoolId } = await requireApiRole("admin", "receptionist", "admissions_officer");
    if (!schoolId) return apiError("Missing school context", 403);

    const contentType = req.headers.get("content-type") || "";
    let rows: RawStudentImportRow[] = [];
    let dryRun = false;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File | null;
      dryRun = String(formData.get("dryRun") || "").toLowerCase() === "true";
      if (!file) return apiError("CSV file is required", 400);
      const text = await file.text();
      rows = parseCsvLines(text);
    } else {
      const body = await req.json();
      dryRun = body.dryRun === true;
      const rawCsv =
        typeof body.csv === "string"
          ? body.csv
          : typeof body.csv_text === "string"
            ? body.csv_text
            : null;
      if (rawCsv !== null) {
        rows = parseCsvLines(rawCsv);
      } else if (Array.isArray(body.rows)) {
        rows = body.rows;
      }
    }

    if (rows.length === 0) {
      return apiError("No valid student rows found in CSV", 400);
    }
    if (rows.length > 5000) {
      return apiError("Maximum 5,000 rows per import batch", 400);
    }

    const supabase = await createSupabaseServerClient();
    const [{ data: classes }, { data: sections }, { data: currentYear }, { data: existingStudents }] =
      await Promise.all([
        supabase.from("classes").select("id, name").eq("school_id", schoolId),
        supabase.from("sections").select("id, name, class_id").eq("school_id", schoolId),
        supabase
          .from("academic_years")
          .select("id")
          .eq("school_id", schoolId)
          .eq("is_current", true)
          .limit(1)
          .maybeSingle(),
        supabase.from("students").select("admission_no").eq("school_id", schoolId),
      ]);

    const validation = validateStudentImportRows(
      rows,
      (existingStudents || []).map((s: any) => String(s.admission_no || ""))
    );

    if (dryRun) {
      return apiOk({
        dryRun: true,
        totalRows: validation.totalRows,
        validCount: validation.valid.length,
        skippedCount: validation.duplicates.length,
        errorCount: validation.errors.length,
        preview: validation.valid.slice(0, 50),
        skipped: validation.duplicates.map((d) => ({
          row: d.row,
          admission_no: d.admission_no,
          reason: d.reason,
        })),
        errors: validation.errors.map((e) => ({
          row: e.row,
          admission_no: e.admission_no,
          reason: e.reason,
        })),
        errorCsv: validation.errorCsv,
      });
    }

    const classByName = new Map(
      (classes || []).map((c: any) => [String(c.name).trim().toLowerCase(), c.id])
    );

    const imported: any[] = [];
    const insertErrors: StudentImportIssue[] = [...validation.errors];

    for (const row of validation.valid) {
      const classKey = row.class_name.toLowerCase();
      const classId = classKey ? classByName.get(classKey) || null : null;
      const sectionKey = row.section_name.toLowerCase();
      const matchedSection = (sections || []).find((s: any) => {
        const matchesName = sectionKey && String(s.name).trim().toLowerCase() === sectionKey;
        return classId ? s.class_id === classId && matchesName : matchesName;
      });

      const { data: inserted, error: insertErr } = await supabase
        .from("students")
        .insert({
          school_id: schoolId,
          admission_no: row.admission_no,
          full_name: row.full_name,
          gender: row.gender,
          date_of_birth: row.date_of_birth,
          section_id: matchedSection?.id || null,
          roll_no: row.roll_no,
          blood_group: row.blood_group,
          status: "active",
          is_active: true,
        })
        .select("id, admission_no, full_name, section_id, roll_no")
        .single();

      if (insertErr || !inserted) {
        insertErrors.push({
          row: row.row,
          admission_no: row.admission_no,
          full_name: row.full_name,
          type: "error",
          reason: insertErr?.message || "Insert failed",
          raw: {
            admission_no: row.admission_no,
            full_name: row.full_name,
            class_name: row.class_name,
            section_name: row.section_name,
          },
        });
        continue;
      }

      imported.push(inserted);

      if (currentYear?.id) {
        await supabase.from("enrollments").insert({
          school_id: schoolId,
          student_id: inserted.id,
          academic_year_id: currentYear.id,
          class_id: matchedSection?.class_id || classId || null,
          section_id: matchedSection?.id || null,
          roll_no: row.roll_no,
          effective_from: new Date().toISOString().slice(0, 10),
          status: "active",
        });
      }
    }

    const allIssues = [...validation.duplicates, ...insertErrors];

    return apiOk({
      dryRun: false,
      totalRows: validation.totalRows,
      importedCount: imported.length,
      skippedCount: validation.duplicates.length,
      errorCount: insertErrors.length,
      imported,
      skipped: validation.duplicates.map((d) => ({
        row: d.row,
        admission_no: d.admission_no,
        reason: d.reason,
      })),
      errors: insertErrors.map((e) => ({
        row: e.row,
        admission_no: e.admission_no,
        reason: e.reason,
      })),
      errorCsv: allIssues.length > 0 ? buildErrorCsv(allIssues) : "",
    });
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(
      status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to import students",
      status === 401 || status === 403 ? status : 500
    );
  }
}
