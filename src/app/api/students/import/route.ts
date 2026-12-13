import { NextResponse } from "next/server";
import { apiError, apiOk } from "@/lib/api/errors";
import { requireApiRole } from "@/lib/api/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function parseCsvLines(csvText: string): Record<string, string>[] {
  const lines = csvText
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const splitLine = (line: string) => {
    const cols: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === "," && !inQuotes) {
        cols.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
    cols.push(current.trim());
    return cols;
  };

  const headers = splitLine(lines[0]).map((h) => h.toLowerCase().replace(/\s+/g, "_"));
  return lines.slice(1).map((line) => {
    const values = splitLine(line);
    const obj: Record<string, string> = {};
    headers.forEach((header, idx) => {
      obj[header] = values[idx] || "";
    });
    return obj;
  });
}

export async function GET() {
  const template = [
    "admission_no,full_name,gender,date_of_birth,class_name,section_name,roll_no,blood_group",
    "ADM-2026-101,Aarav Sharma,male,2012-05-14,Grade 9,A,1,O+",
    "ADM-2026-102,Ananya Iyer,female,2012-08-22,Grade 9,A,2,A+",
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
    let rows: Record<string, string>[] = [];

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File | null;
      if (!file) return apiError("CSV file is required", 400);
      const text = await file.text();
      rows = parseCsvLines(text);
    } else {
      const body = await req.json();
      const rawCsv = typeof body.csv === "string" ? body.csv : typeof body.csv_text === "string" ? body.csv_text : null;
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
    const [{ data: classes }, { data: sections }, { data: currentYear }, { data: existingStudents }] = await Promise.all([
      supabase.from("classes").select("id, name").eq("school_id", schoolId),
      supabase.from("sections").select("id, name, class_id").eq("school_id", schoolId),
      supabase.from("academic_years").select("id").eq("school_id", schoolId).eq("is_current", true).limit(1).maybeSingle(),
      supabase.from("students").select("admission_no").eq("school_id", schoolId),
    ]);

    const existingSet = new Set((existingStudents || []).map((s: any) => String(s.admission_no).toLowerCase()));
    const classByName = new Map((classes || []).map((c: any) => [String(c.name).trim().toLowerCase(), c.id]));

    const imported: any[] = [];
    const skipped: { row: number; admission_no: string; reason: string }[] = [];
    const errors: { row: number; reason: string }[] = [];

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNum = i + 2;
      const admissionNo = (row.admission_no || "").trim();
      const fullName = (row.full_name || "").trim();

      if (!admissionNo || !fullName) {
        errors.push({ row: rowNum, reason: "Missing admission_no or full_name" });
        continue;
      }
      if (existingSet.has(admissionNo.toLowerCase())) {
        skipped.push({ row: rowNum, admission_no: admissionNo, reason: "Duplicate admission_no" });
        continue;
      }

      const classKey = (row.class_name || "").trim().toLowerCase();
      const classId = classKey ? classByName.get(classKey) || null : null;
      const sectionKey = (row.section_name || "").trim().toLowerCase();
      const matchedSection = (sections || []).find((s: any) => {
        const matchesName = sectionKey && String(s.name).trim().toLowerCase() === sectionKey;
        return classId ? s.class_id === classId && matchesName : matchesName;
      });

      const rollNo = row.roll_no && Number.isFinite(Number(row.roll_no)) && Number(row.roll_no) > 0
        ? Math.floor(Number(row.roll_no))
        : null;
      const gender = ["male", "female", "other"].includes((row.gender || "").trim().toLowerCase())
        ? row.gender.trim().toLowerCase()
        : null;

      const { data: inserted, error: insertErr } = await supabase
        .from("students")
        .insert({
          school_id: schoolId,
          admission_no: admissionNo,
          full_name: fullName,
          gender,
          date_of_birth: row.date_of_birth || null,
          section_id: matchedSection?.id || null,
          roll_no: rollNo,
          blood_group: row.blood_group || null,
          status: "active",
          is_active: true,
        })
        .select("id, admission_no, full_name, section_id, roll_no")
        .single();

      if (insertErr || !inserted) {
        errors.push({ row: rowNum, reason: insertErr?.message || "Insert failed" });
        continue;
      }

      existingSet.add(admissionNo.toLowerCase());
      imported.push(inserted);

      if (currentYear?.id) {
        await supabase.from("enrollments").insert({
          school_id: schoolId,
          student_id: inserted.id,
          academic_year_id: currentYear.id,
          class_id: matchedSection?.class_id || classId || null,
          section_id: matchedSection?.id || null,
          roll_no: rollNo,
          effective_from: new Date().toISOString().slice(0, 10),
          status: "active",
        });
      }
    }

    return apiOk({
      importedCount: imported.length,
      skippedCount: skipped.length,
      errorCount: errors.length,
      imported,
      skipped,
      errors,
    });
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(
      status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to import students",
      status === 401 || status === 403 ? status : 500
    );
  }
}
