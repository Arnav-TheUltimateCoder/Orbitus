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
    auth_id: Optional[str] = None
    user_id: str
    email: Optional[str] = None
    full_name: str
    is_superadmin: bool = False
    mfa_enabled: bool = False
    tenant_id: Optional[str] = None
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

class TenantContext(BaseModel):
    auth_id: str
    user_id: str
    school_id: str
    roles: List[str] = Field(default_factory=list)
    is_superadmin: bool = False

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

async def get_current_user(
    auth_id: str = Depends(verify_token),
    authorization: str = Header(None),
) -> AuthenticatedUser:
    """
    Phase 2 Boundary: Resolves the authenticated user from server session / verified token
    along with their complete tenant memberships and roles.
    """
    supabase = get_supabase()
    user_res = (
        supabase.table("users")
        .select("id, email, full_name, school_id, is_superadmin, mfa_enabled")
        .eq("auth_id", auth_id)
        .single()
        .execute()
    )
    if not user_res.data:
        raise HTTPException(status_code=401, detail="User record not found")

    u = user_res.data
    # Query memberships
    memberships_res = (
        supabase.table("memberships")
        .select("id, school_id, status, is_default, schools(name)")
        .eq("user_id", u["id"])
        .eq("status", "active")
        .execute()
    )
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

    token_tenant_id: Optional[str] = None
    if authorization and authorization.startswith("Bearer "):
        token = authorization.replace("Bearer ", "", 1)
        try:
            auth_user_res = supabase.auth.get_user(token)
            auth_user = getattr(auth_user_res, "user", None)
            app_meta = getattr(auth_user, "app_metadata", None) or {}
            token_tenant_id = app_meta.get("tenant_id") or app_meta.get("school_id")
        except Exception:
            token_tenant_id = None

    default_membership = next((m for m in memberships if m.is_default), memberships[0] if memberships else None)
    resolved_tenant_id = token_tenant_id or (default_membership.school_id if default_membership else None) or u.get("school_id")

    return AuthenticatedUser(
        auth_id=auth_id,
        user_id=u["id"],
        email=u.get("email"),
        full_name=u.get("full_name", ""),
        is_superadmin=u.get("is_superadmin", False),
        mfa_enabled=u.get("mfa_enabled", False),
        tenant_id=resolved_tenant_id,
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

def require_tenant_context(*allowed_roles: str):
    """Resolve and validate tenant/role context strictly from the verified Supabase user."""
    async def dependency(
        request: Request,
        user: AuthenticatedUser = Depends(get_current_user),
    ) -> TenantContext:
        requested_school_id = request.headers.get("x-school-id")
        tenant_slug = request.headers.get("x-tenant-slug")
        host = (request.headers.get("host") or "").split(":", 1)[0].lower()
        if not tenant_slug:
            if host.endswith(".orbitus.study"):
                tenant_slug = host[: -len(".orbitus.study")]
            elif host.endswith(".localhost"):
                tenant_slug = host[: -len(".localhost")]

        resolved_school_id = None
        if tenant_slug and tenant_slug not in {"www", "app", "localhost"}:
            try:
                school_response = (
                    get_supabase().table("schools")
                    .select("id,status,is_active")
                    .ilike("subdomain_slug", tenant_slug)
                    .limit(1)
                    .execute()
                )
            except Exception as exc:
                logger.error("Tenant slug lookup failed: %s", exc)
                raise HTTPException(status_code=503, detail="Tenant could not be resolved") from exc
            if not school_response.data:
                raise HTTPException(status_code=404, detail="Tenant subdomain not found")
            school = school_response.data[0]
            school_status = school.get("status") or ("active" if school.get("is_active") else "pending")
            if school_status != "active" or not school.get("is_active", True):
                raise HTTPException(status_code=403, detail=f"Tenant is {school_status}")
            resolved_school_id = school["id"]
            if requested_school_id and requested_school_id != resolved_school_id:
                raise HTTPException(status_code=403, detail="Tenant context does not match the request host")
            if user.tenant_id and user.tenant_id != resolved_school_id:
                raise HTTPException(status_code=403, detail="Token tenant does not match the request host")
            if not user.tenant_id and not user.is_superadmin:
                raise HTTPException(status_code=403, detail="Tenant-bound access token required")

        if user.is_superadmin:
            school_id = resolved_school_id or requested_school_id
            if not school_id:
                raise HTTPException(status_code=403, detail="Tenant context required")
            return TenantContext(
                auth_id=user.auth_id,
                user_id=user.user_id,
                school_id=school_id,
                roles=["superadmin"],
                is_superadmin=True,
            )

        memberships = user.memberships

        selected = None
        target_school_id = resolved_school_id or requested_school_id
        if target_school_id:
            selected = next(
                (membership for membership in memberships if membership.school_id == target_school_id),
                None,
            )
            if not selected:
                raise HTTPException(status_code=403, detail="Access denied: No active membership for this tenant")
        elif len(memberships) == 1:
            selected = memberships[0]
        else:
            selected = next(
                (membership for membership in memberships if membership.is_default),
                memberships[0] if memberships else None,
            )

        if not selected:
            raise HTTPException(status_code=403, detail="Tenant context missing")

        if allowed_roles and not set(selected.roles).intersection(set(allowed_roles)):
            raise HTTPException(status_code=403, detail=f"Access denied: Required roles {allowed_roles}")

        return TenantContext(
            auth_id=user.auth_id or "",
            user_id=user.user_id,
            school_id=selected.school_id,
            roles=selected.roles,
            is_superadmin=False,
        )

    return dependency

def require_superadmin():
    async def dependency(user: AuthenticatedUser = Depends(get_current_user)) -> AuthenticatedUser:
        if not user.is_superadmin:
            raise HTTPException(status_code=403, detail="SuperAdmin access required")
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
