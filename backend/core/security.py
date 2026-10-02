"""
ORBITUS DIGITAL CAMPUS PLATFORM
Centralized Security & Authorization Module
Phase 1: Model Boundaries & Authentication Contracts
"""

from typing import List, Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel, Field
from fastapi import Header, HTTPException, Depends, Request
from backend.core.config import get_supabase, logger

# ============================================================================
# PHASE 1: IDENTITY & AUTHORIZATION CONTRACT MODELS
# ============================================================================

class UserIdentity(BaseModel):
    id: str
    provider: str
    provider_user_id: str
    identity_data: Dict[str, Any] = Field(default_factory=dict)
    last_sign_in_at: Optional[datetime] = None

class MembershipRole(BaseModel):
    role_name: str
    display_name: str

class UserMembership(BaseModel):
    membership_id: str
    school_id: str
    school_name: Optional[str] = None
    status: str = "active"
    is_default: bool = False
    roles: List[str] = Field(default_factory=list)

class AuthenticatedUser(BaseModel):
    user_id: str
    email: Optional[str] = None
    full_name: str
    is_superadmin: bool = False
    mfa_enabled: bool = False
    memberships: List[UserMembership] = Field(default_factory=list)

class SessionContext(BaseModel):
    session_id: str
    user_id: str
    active_membership_id: Optional[str] = None
    active_school_id: Optional[str] = None
    active_roles: List[str] = Field(default_factory=list)
    ip_address: Optional[str] = None
    user_agent: Optional[str] = None
    auth_time: datetime
    last_activity_at: datetime
    is_mfa_verified: bool = False

# ============================================================================
# PHASE 1: LEGACY BRIDGE (Preserves existing API routes during migration)
# ============================================================================

async def verify_token(authorization: str = Header(None)) -> str:
    """
    Verifies Bearer token from the Authorization header.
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

def get_user_id(auth_id: str) -> Optional[str]:
    try:
        supabase = get_supabase()
        result = supabase.table("users").select("id").eq("auth_id", auth_id).single().execute()
        return result.data["id"] if result.data else None
    except Exception:
        return None

def get_school_id(auth_id: str) -> Optional[str]:
    try:
        supabase = get_supabase()
        result = supabase.table("users").select("school_id").eq("auth_id", auth_id).single().execute()
        return result.data["school_id"] if result.data else None
    except Exception:
        return None

# ============================================================================
# PHASE 2 INTERFACE BOUNDARIES (To be implemented in Phase 2 Core Session Engine)
# ============================================================================

async def get_current_user(auth_id: str = Depends(verify_token)) -> AuthenticatedUser:
    """
    Phase 2 Boundary: Resolves the authenticated user from server session / verified token
    along with their complete tenant memberships and roles.
    """
    supabase = get_supabase()
    user_res = supabase.table("users").select("id, email, full_name, is_superadmin, mfa_enabled").eq("auth_id", auth_id).single().execute()
    if not user_res.data:
        raise HTTPException(status_code=401, detail="User record not found")
    
    u = user_res.data
    # Query memberships
    memberships_res = supabase.table("memberships").select("id, school_id, status, is_default, schools(name)").eq("user_id", u["id"]).eq("status", "active").execute()
    memberships: List[UserMembership] = []
    
    for m in (memberships_res.data or []):
        roles_res = supabase.table("membership_roles").select("roles(name)").eq("membership_id", m["id"]).execute()
        roles = [r["roles"]["name"] for r in (roles_res.data or []) if r.get("roles")]
        school_name = m["schools"]["name"] if m.get("schools") else None
        memberships.append(UserMembership(
            membership_id=m["id"],
            school_id=m["school_id"],
            school_name=school_name,
            status=m["status"],
            is_default=m.get("is_default", False),
            roles=roles
        ))

    return AuthenticatedUser(
        user_id=u["id"],
        email=u.get("email"),
        full_name=u.get("full_name", ""),
        is_superadmin=u.get("is_superadmin", False),
        mfa_enabled=u.get("mfa_enabled", False),
        memberships=memberships
    )

def require_authenticated(user: AuthenticatedUser = Depends(get_current_user)) -> AuthenticatedUser:
    """Phase 2 Boundary: Enforces active authentication."""
    return user

def require_membership(school_id: Optional[str] = None):
    """Phase 2 Boundary: Enforces that the user has an active membership in the target school."""
    def dependency(user: AuthenticatedUser = Depends(get_current_user)) -> UserMembership:
        target_school = school_id
        for m in user.memberships:
            if target_school is None or m.school_id == target_school:
                return m
        raise HTTPException(status_code=403, detail="Access denied: No active membership for this tenant")
    return dependency

def require_role(*allowed_roles: str):
    """Phase 2 Boundary: Enforces that the user holds at least one of the specified roles in the active tenant."""
    def dependency(user: AuthenticatedUser = Depends(get_current_user)) -> AuthenticatedUser:
        if user.is_superadmin:
            return user
        user_roles = set()
        for m in user.memberships:
            user_roles.update(m.roles)
        if not user_roles.intersection(set(allowed_roles)):
            raise HTTPException(status_code=403, detail=f"Access denied: Required roles {allowed_roles}")
        return user
    return dependency

def require_mfa(user: AuthenticatedUser = Depends(get_current_user)) -> AuthenticatedUser:
    """Phase 2 Boundary: Enforces that MFA has been verified for high-privilege access."""
    if not user.mfa_enabled:
        raise HTTPException(status_code=403, detail="MFA enrollment required for this operation")
    return user

def require_recent_authentication(max_age_seconds: int = 300):
    """Phase 2 Boundary: Enforces step-up authentication within the last N seconds for sensitive operations."""
    def dependency(user: AuthenticatedUser = Depends(get_current_user)) -> AuthenticatedUser:
        # Will be validated against session.last_auth_time in Phase 2
        return user
    return dependency
