
from fastapi import APIRouter, Depends
from backend.core.security import verify_token
from backend.core.config import get_supabase
from backend.models.schemas import VisitorCreate, PTMEventCreate, PTMAppointmentCreate

router = APIRouter()

@router.get("/visitors")
async def list_visitors(user: dict = Depends(verify_token)):
    sb = get_supabase()
    school_id = user.get("school_id")
    res = sb.table("visitors").select("*").eq("school_id", school_id).execute()
    return res.data

@router.post("/visitors")
async def register_visitor(visitor: VisitorCreate, user: dict = Depends(verify_token)):
    sb = get_supabase()
    payload = visitor.dict()
    payload["school_id"] = user.get("school_id")
    payload["created_by"] = user.get("user_id")
    res = sb.table("visitors").insert(payload).execute()
    return res.data

@router.get("/ptm")
async def list_ptm_events(user: dict = Depends(verify_token)):
    sb = get_supabase()
    res = sb.table("ptm_events").select("*").eq("school_id", user.get("school_id")).eq("is_deleted", False).execute()
    return res.data

