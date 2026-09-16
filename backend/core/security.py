from fastapi import Header, HTTPException, Depends
from backend.core.config import get_supabase, logger

async def verify_token(authorization: str = Header(None)):
    """
    Verifies the Bearer token from the Authorization header.
    Returns the authenticated user's auth_id.
    """
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid Authorization header")
    
    try:
        supabase = get_supabase()
    except Exception:
        raise HTTPException(status_code=500, detail="Database not configured")
    
    token = authorization.replace("Bearer ", "")
    
    try:
        user_response = supabase.auth.get_user(token)
        if not user_response or not user_response.user:
            raise HTTPException(status_code=401, detail="Invalid or expired token")
        return user_response.user.id
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

def get_user_id(auth_id: str) -> str | None:
    try:
        supabase = get_supabase()
        result = supabase.table("users").select("id").eq("auth_id", auth_id).single().execute()
        return result.data["id"] if result.data else None
    except Exception:
        return None

def get_school_id(auth_id: str) -> str | None:
    try:
        supabase = get_supabase()
        result = supabase.table("users").select("school_id").eq("auth_id", auth_id).single().execute()
        return result.data["school_id"] if result.data else None
    except Exception:
        return None

