
from fastapi import APIRouter, Depends
from backend.core.security import require_tenant_context
from backend.core.config import get_supabase
from backend.models.schemas import VisitorCreate, PTMEventCreate, PTMAppointmentCreate

router = APIRouter()

@router.get("/visitors")
async def list_visitors(context=Depends(require_tenant_context("admin","receptionist","teacher"))):
    sb = get_supabase()
    school_id = context.school_id
    res = sb.table("visitors").select("*").eq("school_id", school_id).execute()
    return res.data

@router.post("/visitors")
async def register_visitor(visitor: VisitorCreate, context=Depends(require_tenant_context("admin","receptionist"))):
    sb = get_supabase()
    payload = visitor.dict()
    payload["school_id"] = context.school_id
    payload["created_by"] = context.user_id
    res = sb.table("visitors").insert(payload).execute()
    return res.data

@router.get("/ptm")
async def list_ptm_events(context=Depends(require_tenant_context("admin","teacher","parent","receptionist"))):
    sb = get_supabase()
    res = sb.table("ptm_events").select("*").eq("school_id", context.school_id).eq("is_deleted", False).execute()
    return res.data

