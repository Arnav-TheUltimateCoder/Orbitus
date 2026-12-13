
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from backend.core.security import require_tenant_context
from backend.core.config import get_supabase
from backend.services.notifications import notification_service

router = APIRouter()

class AnnouncementCreate(BaseModel):
    title: str
    content: str
    target_roles: list[str] # e.g. ["student", "parent", "teacher"]

@router.get("/announcements")
async def get_announcements(context=Depends(require_tenant_context("admin","teacher","student","parent","receptionist","accountant"))):
    sb = get_supabase()
    res = sb.table("notices").select("*").eq("school_id", context.school_id).order("created_at", desc=True).execute()
    return res.data

@router.post("/announcements")
async def create_announcement(announcement: AnnouncementCreate, context=Depends(require_tenant_context("admin","teacher"))):
    sb = get_supabase()
    payload = announcement.dict()
    payload["school_id"] = context.school_id
    payload["created_by"] = context.user_id
    
    # Insert announcement
    res = sb.table("notices").insert(payload).execute()
    
    # Optionally trigger WhatsApp mock notifications to affected roles
    # notification_service.send_message(...)
    return res.data

