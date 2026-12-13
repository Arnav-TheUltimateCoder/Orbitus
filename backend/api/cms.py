
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import Optional
from backend.core.security import require_tenant_context
from backend.core.config import get_supabase

router = APIRouter()

class WebsiteSettingsUpdate(BaseModel):
    hero_title: Optional[str] = None
    hero_subtitle: Optional[str] = None
    about_text: Optional[str] = None
    primary_color: Optional[str] = None
    secondary_color: Optional[str] = None
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None
    address: Optional[str] = None
    is_published: Optional[bool] = None

@router.get("/settings")
async def get_cms_settings(context=Depends(require_tenant_context("admin","teacher","student","parent","receptionist","accountant"))):
    sb = get_supabase()
    res = sb.table("school_website_settings").select("*").eq("school_id", context.school_id).execute()
    # Return first or empty config
    return res.data[0] if res.data else {}

@router.patch("/settings")
async def update_cms_settings(settings: WebsiteSettingsUpdate, context=Depends(require_tenant_context("admin"))):
    sb = get_supabase()
    school_id = context.school_id
    
    # Check if exists
    existing = sb.table("school_website_settings").select("id").eq("school_id", school_id).execute()
    payload = {k: v for k, v in settings.dict().items() if v is not None}
    
    if existing.data:
        res = sb.table("school_website_settings").update(payload).eq("school_id", school_id).execute()
    else:
        payload["school_id"] = school_id
        res = sb.table("school_website_settings").insert(payload).execute()
    
    return res.data

