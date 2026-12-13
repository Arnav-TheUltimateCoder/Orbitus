"""
Shared domain services for academic data.

All functions accept an explicit TenantContext.  The service-role Supabase
client bypasses RLS, so every query filters by school_id explicitly.
"""

from __future__ import annotations

from typing import Any, Optional

from backend.core.config import get_supabase
from backend.core.security import TenantContext


def list_students(
    context: TenantContext,
    class_id: Optional[str] = None,
    section_id: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = 50,
) -> list[dict[str, Any]]:
    sb = get_supabase()
    query = (
        sb.table("students")
        .select(
            "id, admission_no, full_name, roll_no, section_id, status, "
            "sections(name, classes(name))"
        )
        .eq("school_id", context.school_id)
        .eq("status", "active")
        .limit(min(limit, 200))
    )
    if section_id:
        query = query.eq("section_id", section_id)
    if class_id:
        # Filter via enrollment for class-level queries
        enroll_res = (
            sb.table("enrollments")
            .select("student_id")
            .eq("school_id", context.school_id)
            .eq("class_id", class_id)
            .eq("status", "active")
            .execute()
        )
        ids = [r["student_id"] for r in (enroll_res.data or [])]
        if not ids:
            return []
        query = query.in_("id", ids)
    if search:
        query = query.ilike("full_name", f"%{search}%")
    return query.execute().data or []


def get_student_deadlines(
    context: TenantContext,
    student_id: str,
) -> list[dict[str, Any]]:
    sb = get_supabase()
    # Verify the student belongs to this tenant
    student = (
        sb.table("students")
        .select("id, section_id")
        .eq("id", student_id)
        .eq("school_id", context.school_id)
        .limit(1)
        .execute()
    )
    if not student.data:
        return []

    section_id = student.data[0].get("section_id")
    query = (
        sb.table("assignments")
        .select("id, title, subject_id, due_date, description")
        .eq("school_id", context.school_id)
        .gte("due_date", "today")
        .order("due_date")
        .limit(50)
    )
    if section_id:
        query = query.eq("section_id", section_id)
    return query.execute().data or []


def list_assignments(
    context: TenantContext,
    class_id: Optional[str] = None,
    subject_id: Optional[str] = None,
) -> list[dict[str, Any]]:
    sb = get_supabase()
    query = (
        sb.table("assignments")
        .select("*")
        .eq("school_id", context.school_id)
        .order("due_date", desc=True)
        .limit(100)
    )
    if class_id:
        query = query.eq("class_id", class_id)
    if subject_id:
        query = query.eq("subject_id", subject_id)
    return query.execute().data or []


def create_assignment(
    context: TenantContext,
    title: str,
    class_id: str,
    subject_id: str,
    due_date: str,
    section_id: Optional[str] = None,
    description: Optional[str] = None,
) -> dict[str, Any]:
    sb = get_supabase()
    payload: dict[str, Any] = {
        "school_id": context.school_id,
        "teacher_id": context.user_id,
        "title": title,
        "class_id": class_id,
        "subject_id": subject_id,
        "due_date": due_date,
    }
    if section_id:
        payload["section_id"] = section_id
    if description:
        payload["description"] = description
    res = sb.table("assignments").insert(payload).execute()
    return res.data[0] if res.data else {}


def get_attendance_summary(
    context: TenantContext,
    date: Optional[str] = None,
    class_id: Optional[str] = None,
    section_id: Optional[str] = None,
) -> list[dict[str, Any]]:
    sb = get_supabase()
    query = (
        sb.table("attendance")
        .select("student_id, session_date, status, section_id")
        .eq("school_id", context.school_id)
        .limit(500)
    )
    if date:
        query = query.eq("session_date", date)
    if section_id:
        query = query.eq("section_id", section_id)
    rows = query.execute().data or []

    # If class_id filter, further restrict by enrollment
    if class_id:
        enroll_res = (
            sb.table("enrollments")
            .select("student_id")
            .eq("school_id", context.school_id)
            .eq("class_id", class_id)
            .eq("status", "active")
            .execute()
        )
        ids = {r["student_id"] for r in (enroll_res.data or [])}
        rows = [r for r in rows if r["student_id"] in ids]

    return rows


def mark_attendance(
    context: TenantContext,
    date: str,
    section_id: str,
    records: list[dict[str, Any]],
) -> dict[str, Any]:
    """
    Idempotent — upserts on (student_id, session_date).

    records: [{"student_id": "...", "status": "present"|"absent"|"late"}, ...]
    """
    sb = get_supabase()
    # Verify section belongs to tenant
    sec = (
        sb.table("sections")
        .select("id")
        .eq("id", section_id)
        .eq("school_id", context.school_id)
        .limit(1)
        .execute()
    )
    if not sec.data:
        raise ValueError("Section not found in this tenant")

    rows = [
        {
            "school_id": context.school_id,
            "student_id": r["student_id"],
            "section_id": section_id,
            "session_date": date,
            "status": r["status"],
            "marked_by": context.user_id,
        }
        for r in records
        if r.get("student_id") and r.get("status") in {"present", "absent", "late"}
    ]
    if not rows:
        return {"marked": 0}

    res = sb.table("attendance").upsert(rows, on_conflict="student_id,session_date").execute()
    return {"marked": len(res.data or rows)}
