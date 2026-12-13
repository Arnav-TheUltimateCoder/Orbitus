
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import Optional
from backend.core.security import require_tenant_context
from backend.core.config import get_supabase

router = APIRouter()

class AssignmentCreate(BaseModel):
    title: str
    description: Optional[str] = None
    subject_id: str
    class_id: str
    section_id: str
    due_date: str

@router.get("/assignments")
async def get_assignments(class_id: str = None, context=Depends(require_tenant_context("admin","teacher","student","parent"))):
    sb = get_supabase()
    query = sb.table("assignments").select("*").eq("school_id", context.school_id)
    if class_id:
        query = query.eq("class_id", class_id)
    res = query.execute()
    return res.data

@router.post("/assignments")
async def create_assignment(assignment: AssignmentCreate, context=Depends(require_tenant_context("admin","teacher"))):
    sb = get_supabase()
    payload = assignment.dict()
    payload["school_id"] = context.school_id
    payload["teacher_id"] = context.user_id
    res = sb.table("assignments").insert(payload).execute()
    return res.data

