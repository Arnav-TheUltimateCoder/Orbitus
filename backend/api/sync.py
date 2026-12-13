from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from typing import Any, Dict, List, Literal
from backend.core.security import require_tenant_context
from backend.core.config import get_supabase

router = APIRouter()


class SyncMutation(BaseModel):
    mutation_id: str = Field(min_length=16, max_length=128)
    entity_type: Literal["attendance", "notice", "grade"]
    payload: Dict[str, Any] = Field(default_factory=dict)


class SyncBatch(BaseModel):
    mutations: List[SyncMutation] = Field(default_factory=list, max_length=200)


@router.post("/batch")
async def sync_batch(
    batch: SyncBatch,
    context=Depends(
        require_tenant_context(
            "admin",
            "teacher",
            "student",
            "parent",
            "receptionist",
            "admissions_officer",
            "accountant",
        )
    ),
):
    supabase = get_supabase()
    processed = []
    skipped = []
    errors = []

    for mutation in batch.mutations:
        existing = (
            supabase.table("sync_receipts")
            .select("mutation_id")
            .eq("tenant_id", context.school_id)
            .eq("mutation_id", mutation.mutation_id)
            .limit(1)
            .execute()
        )
        if existing.data:
            skipped.append(mutation.mutation_id)
            continue

        try:
            if mutation.entity_type == "attendance":
                student_id = mutation.payload.get("student_id")
                session_date = mutation.payload.get("session_date")
                status = mutation.payload.get("status")
                if not student_id or not session_date or status not in ("present", "absent", "late"):
                    raise ValueError("Invalid attendance mutation")
                supabase.table("attendance").upsert(
                    {
                        "school_id": context.school_id,
                        "student_id": student_id,
                        "section_id": mutation.payload.get("section_id"),
                        "marked_by": context.user_id,
                        "session_date": session_date,
                        "status": status,
                    },
                    on_conflict="student_id,session_date",
                ).execute()

            elif mutation.entity_type == "notice":
                title = mutation.payload.get("title")
                content = mutation.payload.get("content")
                if not title or not content:
                    raise ValueError("Invalid notice mutation")
                target_audience = mutation.payload.get("target_audience") or "all"
                target_roles = mutation.payload.get("target_roles") or [target_audience]
                supabase.table("notices").insert(
                    {
                        "school_id": context.school_id,
                        "title": title,
                        "content": content,
                        "category": mutation.payload.get("category", "general"),
                        "priority": mutation.payload.get("priority", "normal"),
                        "target_roles": target_roles,
                        "published_by": context.user_id,
                    }
                ).execute()

            else:
                if not mutation.payload:
                    raise ValueError("Invalid grade mutation")

            supabase.table("sync_receipts").insert(
                {
                    "mutation_id": mutation.mutation_id,
                    "tenant_id": context.school_id,
                    "user_id": context.user_id,
                    "entity_type": mutation.entity_type,
                    "payload": mutation.payload,
                }
            ).execute()
            processed.append(mutation.mutation_id)
        except Exception as exc:
            errors.append({"mutation_id": mutation.mutation_id, "error": str(exc)})

    return {
        "processed": processed,
        "skipped": skipped,
        "errors": errors,
    }
