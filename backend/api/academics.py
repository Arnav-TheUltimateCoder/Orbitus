
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import Optional
from backend.core.security import verify_token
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
async def get_assignments(class_id: str = None, user: dict = Depends(verify_token)):
    sb = get_supabase()
    query = sb.table("assignments").select("*").eq("school_id", user.get("school_id"))
    if class_id:
        query = query.eq("class_id", class_id)
    res = query.execute()
    return res.data

@router.post("/assignments")
async def create_assignment(assignment: AssignmentCreate, user: dict = Depends(verify_token)):
    sb = get_supabase()
    payload = assignment.dict()
    payload["school_id"] = user.get("school_id")
    payload["teacher_id"] = user.get("user_id")
    res = sb.table("assignments").insert(payload).execute()
    return res.data

