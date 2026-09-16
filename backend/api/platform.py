
from fastapi import APIRouter, Depends, HTTPException
from backend.core.security import verify_token
from backend.core.config import get_supabase

router = APIRouter()

def verify_superadmin(user: dict = Depends(verify_token)):
    # In a real app, check a specific superadmin claim or platform_admins table
    if user.get("role") != "superadmin":
        raise HTTPException(status_code=403, detail="SuperAdmin access required")
    return user

@router.get("/schools")
async def get_all_schools(admin: dict = Depends(verify_superadmin)):
    sb = get_supabase()
    # Bypass RLS using service role key, or if admin is assigned to a global tenant
    res = sb.table("schools").select("*").execute()
    return res.data

@router.get("/analytics")
async def get_platform_analytics(admin: dict = Depends(verify_superadmin)):
    sb = get_supabase()
    schools = sb.table("schools").select("id", count="exact").execute()
    users = sb.table("users").select("id", count="exact").execute()
    
    return {
        "total_schools": schools.count,
        "total_users": users.count,
        "mrr": 5400.00, # Mocked metric
        "status": "healthy"
    }

