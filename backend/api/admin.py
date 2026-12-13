import csv
import io
import datetime
from datetime import date
from pydantic import BaseModel, Field
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from backend.core.security import require_tenant_context
from backend.core.config import get_supabase

router = APIRouter()

class DivisionTransferRequest(BaseModel):
    academic_year_id: str
    effective_date: date
    new_class_id: str
    new_section_id: str
    new_roll_no: int | None = Field(default=None, gt=0)
    exit_reason: str | None = None

class PromotionBatchRequest(BaseModel):
    from_year_id: str
    to_year_id: str
    effective_date: date
    final_grade: int = Field(gt=0, le=12)
    repeat_student_ids: list[str] = Field(default_factory=list, max_length=1000)

class SectionAssignment(BaseModel):
    student_id: str
    section_id: str

class SectionShuffleRequest(BaseModel):
    academic_year_id: str
    effective_date: date
    assignments: list[SectionAssignment] = Field(min_length=1, max_length=5000)

@router.post("/students/{student_id}/transfer-division")
async def transfer_student_division(
    student_id: str,
    request: DivisionTransferRequest,
    context=Depends(require_tenant_context("admin", "principal", "vp", "hm", "coordinator")),
):
    supabase = get_supabase()
    student = supabase.table("students").select("id").eq("id", student_id).eq("school_id", context.school_id).limit(1).execute()
    if not student.data:
        raise HTTPException(status_code=404, detail="Student not found")

    target_section = (
        supabase.table("sections")
        .select("id,class_id")
        .eq("id", request.new_section_id)
        .eq("school_id", context.school_id)
        .eq("class_id", request.new_class_id)
        .limit(1)
        .execute()
    )
    if not target_section.data:
        raise HTTPException(status_code=422, detail="Target class and section must belong to this school")
    roll_no = request.new_roll_no
    if roll_no is None:
        enrollments = (
            supabase.table("enrollments")
            .select("roll_no")
            .eq("school_id", context.school_id)
            .eq("academic_year_id", request.academic_year_id)
            .eq("class_id", request.new_class_id)
            .eq("section_id", request.new_section_id)
            .eq("status", "active")
            .execute()
        )
        roll_no = max((row.get("roll_no") or 0 for row in enrollments.data or []), default=0) + 1

    result = supabase.rpc("transfer_student_division_v2", {
        "p_school_id": context.school_id,
        "p_student_id": student_id,
        "p_academic_year_id": request.academic_year_id,
        "p_effective_date": request.effective_date.isoformat(),
        "p_new_class_id": request.new_class_id,
        "p_new_section_id": request.new_section_id,
        "p_new_roll_no": roll_no,
        "p_exit_reason": request.exit_reason,
    }).execute()
    if getattr(result, "error", None) or not result.data:
        raise HTTPException(status_code=409, detail="Division transfer could not be completed")
    return {"success": True, "result": result.data}

@router.post("/students/promote-batch")
async def promote_students(
    request: PromotionBatchRequest,
    context=Depends(require_tenant_context("admin", "principal")),
):
    result = get_supabase().rpc("promote_student_batch", {
        "p_school_id": context.school_id,
        "p_from_year_id": request.from_year_id,
        "p_to_year_id": request.to_year_id,
        "p_effective_date": request.effective_date.isoformat(),
        "p_final_grade": request.final_grade,
        "p_repeat_student_ids": request.repeat_student_ids,
    }).execute()
    if getattr(result, "error", None):
        raise HTTPException(status_code=409, detail="Student promotion could not be completed")
    if not result.data:
        raise HTTPException(status_code=500, detail="Promotion returned no result")
    return {"success": True, "result": result.data}

@router.post("/students/shuffle-sections")
async def shuffle_student_sections(
    request: SectionShuffleRequest,
    context=Depends(require_tenant_context("admin", "principal", "vp", "hm", "coordinator")),
):
    result = get_supabase().rpc("shuffle_student_sections", {
        "p_school_id": context.school_id,
        "p_academic_year_id": request.academic_year_id,
        "p_effective_date": request.effective_date.isoformat(),
        "p_assignments": [row.model_dump() for row in request.assignments],
    }).execute()
    if getattr(result, "error", None):
        raise HTTPException(status_code=409, detail="Section shuffle could not be completed")
    if not result.data:
        raise HTTPException(status_code=500, detail="Section shuffle returned no result")
    return {"success": True, "result": result.data}

@router.post("/students/shuffle-sections/csv")
async def shuffle_student_sections_csv(
    academic_year_id: str,
    effective_date: date,
    file: UploadFile = File(...),
    context=Depends(require_tenant_context("admin", "principal", "vp", "hm", "coordinator")),
):
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="A CSV file is required")
    try:
        reader = csv.DictReader(io.StringIO((await file.read()).decode("utf-8-sig")))
    except UnicodeDecodeError as exc:
        raise HTTPException(status_code=400, detail="CSV must use UTF-8 encoding") from exc
    required = {"student_id", "section_id"}
    if not required.issubset(set(reader.fieldnames or [])):
        raise HTTPException(status_code=400, detail="CSV must contain student_id and section_id headers")
    assignments = [
        {"student_id": (row.get("student_id") or "").strip(), "section_id": (row.get("section_id") or "").strip()}
        for row in reader
    ]
    if not assignments or any(not row["student_id"] or not row["section_id"] for row in assignments):
        raise HTTPException(status_code=400, detail="CSV contains an empty student_id or section_id")
    result = get_supabase().rpc("shuffle_student_sections", {
        "p_school_id": context.school_id,
        "p_academic_year_id": academic_year_id,
        "p_effective_date": effective_date.isoformat(),
        "p_assignments": assignments,
    }).execute()
    if getattr(result, "error", None):
        raise HTTPException(status_code=409, detail="Section shuffle could not be completed")
    return {"success": True, "result": result.data}

@router.post("/students/bulk-import")
async def bulk_import_students(
    file: UploadFile = File(...),
    context=Depends(require_tenant_context("admin", "receptionist")),
):
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="A CSV file is required")

    content = await file.read()
    try:
        text = content.decode("utf-8-sig")
    except UnicodeDecodeError:
        raise HTTPException(status_code=400, detail="CSV must use UTF-8 encoding")

    reader = csv.DictReader(io.StringIO(text))
    required = {"name", "roll_no", "class_name", "section", "parent_name", "parent_phone"}
    missing_headers = sorted(required.difference(set(reader.fieldnames or [])))
    if missing_headers:
        raise HTTPException(
            status_code=400,
            detail=f"Missing CSV headers: {', '.join(missing_headers)}",
        )

    inserted = []
    errors = []
    rows = list(reader)
    for line_number, row in enumerate(rows, start=2):
        name = (row.get("name") or "").strip()
        roll_no = (row.get("roll_no") or "").strip()
        class_name = (row.get("class_name") or "").strip()
        section = (row.get("section") or "").strip()
        parent_name = (row.get("parent_name") or "").strip()
        parent_phone = (row.get("parent_phone") or "").strip()

        if not name or not roll_no or not class_name or not section:
            errors.append({
                "line": line_number,
                "error": "name, roll_no, class_name, and section are required",
            })
            continue

        digits = "".join(character for character in parent_phone if character.isdigit())
        if parent_phone and len(digits) < 10:
            errors.append({"line": line_number, "error": "Invalid parent phone number"})
            continue

        if not roll_no.isdigit():
            errors.append({"line": line_number, "error": "roll_no must be numeric"})
            continue

        inserted.append({
            "school_id": context.school_id,
            "admission_no": f"ADM-{datetime.datetime.now().year}-{line_number:05d}",
            "full_name": name,
            "roll_no": int(roll_no),
            "parent_name": parent_name,
            "parent_phone": parent_phone,
            "class_name": class_name,
            "section_name": section,
        })

    if inserted:
        supabase = get_supabase()
        section_query = supabase.table("sections").select("id,name,classes(name)").eq("school_id", context.school_id).execute()
        sections = section_query.data or []

        payload = []
        for row in inserted:
            section_id = None
            for candidate in sections:
                class_name = ((candidate.get("classes") or {}).get("name") or "")
                if candidate.get("name") == row["section_name"] and class_name == row["class_name"]:
                    section_id = candidate["id"]
                    break
            payload.append({
                "school_id": row["school_id"],
                "admission_no": row["admission_no"],
                "full_name": row["full_name"],
                "roll_no": row["roll_no"],
                "section_id": section_id,
            })

        response = supabase.table("students").upsert(payload, on_conflict="school_id,admission_no").execute()
        inserted_count = len(response.data or payload)

        if response.data:
            for student, source in zip(response.data, inserted):
                if not source["parent_name"] and not source["parent_phone"]:
                    continue
                parent = supabase.table("users").select("id").eq("school_id", context.school_id).eq("phone", source["parent_phone"]).limit(1).execute()
                if parent.data:
                    parent_id = parent.data[0]["id"]
                else:
                    created_parent = supabase.table("users").insert({
                        "school_id": context.school_id,
                        "full_name": source["parent_name"] or "Parent",
                        "phone": source["parent_phone"] or None,
                        "role": "parent",
                        "is_active": True,
                    }).execute()
                    if not created_parent.data:
                        continue
                    parent_id = created_parent.data[0]["id"]
                supabase.table("student_parents").insert({
                    "student_id": student["id"],
                    "parent_id": parent_id,
                    "relation": "guardian",
                    "is_primary": True,
                }).execute()
    else:
        inserted_count = 0

    return {
        "success": True,
        "inserted": inserted_count,
        "failed": len(errors),
        "errors": errors,
    }

@router.post("/demo/reset")
async def reset_demo_tenant(context=Depends(require_tenant_context("admin"))):
    supabase = get_supabase()
    school = supabase.table("schools").select("config").eq("id", context.school_id).limit(1).execute()
    if not school.data or not (school.data[0].get("config") or {}).get("demo"):
        raise HTTPException(status_code=403, detail="Demo reset is restricted to demo tenants")

    for table in ("attendance", "invoices", "notices", "visitors"):
        try:
            supabase.table(table).delete().eq("school_id", context.school_id).execute()
        except Exception:
            continue

    try:
        supabase.table("notices").insert({
            "school_id": context.school_id,
            "title": "School Fair Demo",
            "body": "Orbitus demo environment is ready.",
            "content": "Orbitus demo environment is ready.",
            "category": "administrative",
            "priority": "normal",
            "target_audience": "all",
            "created_by": context.user_id,
        }).execute()
    except Exception:
        pass

    return {"success": True, "status": "demo reset"}
