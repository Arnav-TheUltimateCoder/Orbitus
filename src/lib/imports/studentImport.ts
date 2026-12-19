export interface RawStudentImportRow {
  admission_no?: string;
  full_name?: string;
  gender?: string;
  date_of_birth?: string;
  class_name?: string;
  section_name?: string;
  roll_no?: string;
  blood_group?: string;
  guardian_phone?: string;
  [key: string]: string | undefined;
}

export interface StudentImportIssue {
  row: number;
  admission_no: string;
  full_name: string;
  type: "error" | "duplicate";
  reason: string;
  raw: RawStudentImportRow;
}

export interface ValidatedStudentRow {
  row: number;
  admission_no: string;
  full_name: string;
  gender: "male" | "female" | "other" | null;
  date_of_birth: string | null;
  class_name: string;
  section_name: string;
  roll_no: number | null;
  blood_group: string | null;
}

export interface StudentImportValidationResult {
  totalRows: number;
  valid: ValidatedStudentRow[];
  duplicates: StudentImportIssue[];
  errors: StudentImportIssue[];
  errorCsv: string;
}

export function parseCsvLines(csvText: string): RawStudentImportRow[] {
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
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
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
    const obj: RawStudentImportRow = {};
    headers.forEach((header, idx) => {
      obj[header] = values[idx] || "";
    });
    return obj;
  });
}

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

function escapeCsvCell(value: string | undefined | null): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildErrorCsv(issues: StudentImportIssue[]): string {
  const headers = [
    "row",
    "admission_no",
    "full_name",
    "gender",
    "date_of_birth",
    "class_name",
    "section_name",
    "roll_no",
    "blood_group",
    "issue_type",
    "import_error",
  ];
  const lines = [headers.join(",")];
  for (const issue of issues) {
    lines.push(
      [
        String(issue.row),
        issue.raw.admission_no || issue.admission_no,
        issue.raw.full_name || issue.full_name,
        issue.raw.gender || "",
        issue.raw.date_of_birth || "",
        issue.raw.class_name || "",
        issue.raw.section_name || "",
        issue.raw.roll_no || "",
        issue.raw.blood_group || "",
        issue.type,
        issue.reason,
      ]
        .map(escapeCsvCell)
        .join(",")
    );
  }
  return lines.join("\n");
}

export function validateStudentImportRows(
  rows: RawStudentImportRow[],
  existingAdmissionNos: Iterable<string>
): StudentImportValidationResult {
  const seenAdmission = new Set(
    Array.from(existingAdmissionNos).map((v) => String(v).trim().toLowerCase()).filter(Boolean)
  );
  const seenNameDob = new Set<string>();

  const valid: ValidatedStudentRow[] = [];
  const duplicates: StudentImportIssue[] = [];
  const errors: StudentImportIssue[] = [];

  for (let i = 0; i < rows.length; i++) {
    const raw = rows[i] || {};
    const rowNum = i + 2;
    const admissionNo = (raw.admission_no || "").trim();
    const fullName = (raw.full_name || "").trim();
    const dobRaw = (raw.date_of_birth || "").trim();
    const genderRaw = (raw.gender || "").trim().toLowerCase();
    const rollRaw = (raw.roll_no || "").trim();
    const phoneRaw = (raw.guardian_phone || "").trim();

    if (!admissionNo || !fullName) {
      errors.push({
        row: rowNum,
        admission_no: admissionNo,
        full_name: fullName,
        type: "error",
        reason: "Missing required admission_no or full_name",
        raw,
      });
      continue;
    }

    const admKey = admissionNo.toLowerCase();
    if (seenAdmission.has(admKey)) {
      duplicates.push({
        row: rowNum,
        admission_no: admissionNo,
        full_name: fullName,
        type: "duplicate",
        reason: "Duplicate admission_no (already exists or repeated in file)",
        raw,
      });
      continue;
    }

    if (dobRaw && !isValidIsoDate(dobRaw)) {
      errors.push({
        row: rowNum,
        admission_no: admissionNo,
        full_name: fullName,
        type: "error",
        reason: "Invalid date_of_birth (expected YYYY-MM-DD)",
        raw,
      });
      continue;
    }

    if (dobRaw) {
      const nameDobKey = `${fullName.toLowerCase()}|${dobRaw}`;
      if (seenNameDob.has(nameDobKey)) {
        duplicates.push({
          row: rowNum,
          admission_no: admissionNo,
          full_name: fullName,
          type: "duplicate",
          reason: "Possible duplicate student (same full_name and date_of_birth in file)",
          raw,
        });
        continue;
      }
      seenNameDob.add(nameDobKey);
    }

    if (genderRaw && !["male", "female", "other"].includes(genderRaw)) {
      errors.push({
        row: rowNum,
        admission_no: admissionNo,
        full_name: fullName,
        type: "error",
        reason: "Invalid gender (expected male, female, or other)",
        raw,
      });
      continue;
    }

    let rollNo: number | null = null;
    if (rollRaw) {
      if (!/^[1-9]\d*$/.test(rollRaw)) {
        errors.push({
          row: rowNum,
          admission_no: admissionNo,
          full_name: fullName,
          type: "error",
          reason: "Invalid roll_no (must be a positive whole number)",
          raw,
        });
        continue;
      }
      rollNo = Number(rollRaw);
    }

    if (phoneRaw) {
      const digits = phoneRaw.replace(/\D/g, "");
      if (digits.length < 10) {
        errors.push({
          row: rowNum,
          admission_no: admissionNo,
          full_name: fullName,
          type: "error",
          reason: "Invalid guardian_phone (minimum 10 digits)",
          raw,
        });
        continue;
      }
    }

    seenAdmission.add(admKey);
    valid.push({
      row: rowNum,
      admission_no: admissionNo,
      full_name: fullName,
      gender: (genderRaw || null) as "male" | "female" | "other" | null,
      date_of_birth: dobRaw || null,
      class_name: (raw.class_name || "").trim(),
      section_name: (raw.section_name || "").trim(),
      roll_no: rollNo,
      blood_group: (raw.blood_group || "").trim() || null,
    });
  }

  return {
    totalRows: rows.length,
    valid,
    duplicates,
    errors,
    errorCsv: buildErrorCsv([...duplicates, ...errors]),
  };
}
