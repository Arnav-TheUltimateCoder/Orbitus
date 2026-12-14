"""
Tenant-aware authentication and RBAC resolution for Orbitus MCP Server.
"""

import os
from dataclasses import dataclass, field
from typing import List, Optional
from backend.core.config import get_supabase
from backend.mcp_server.oauth import verify_orbitus_oauth_jwt


@dataclass
class OrbitusMCPContext:
    user_id: str
    email: Optional[str]
    full_name: str
    school_id: str
    roles: List[str] = field(default_factory=list)
    is_superadmin: bool = False


def resolve_mcp_context(
    token: Optional[str] = None,
    requested_school_id: Optional[str] = None,
    requested_tenant_slug: Optional[str] = None,
) -> OrbitusMCPContext:
    """
    Resolve an authenticated Orbitus user and their active school tenant.

    In stdio mode, reads ORBITUS_API_TOKEN (Supabase JWT) and optional
    ORBITUS_SCHOOL_ID / ORBITUS_TENANT_SLUG from environment variables.
    """
    supabase = get_supabase()
    jwt_token = (token or os.environ.get("ORBITUS_API_TOKEN") or "").strip()

    # Check active HTTP OAuth 2.0 AccessToken from MCP middleware if no explicit token was passed
    if not jwt_token:
        try:
            from mcp.server.auth.middleware.auth_context import get_access_token
            access_token = get_access_token()
            if access_token and access_token.token:
                jwt_token = access_token.token
        except Exception:
            pass

    target_school_id = (requested_school_id or os.environ.get("ORBITUS_SCHOOL_ID") or "").strip() or None
    target_slug = (requested_tenant_slug or os.environ.get("ORBITUS_TENANT_SLUG") or "").strip() or None

    if not jwt_token:
        raise PermissionError(
            "Missing OAuth 2.0 Bearer token or ORBITUS_API_TOKEN."
        )

    # Fast-path: Orbitus OAuth 2.0 JWT already carries verified user_id, school_id, and roles
    oauth_claims = verify_orbitus_oauth_jwt(jwt_token)
    if oauth_claims and oauth_claims.get("sub") and oauth_claims.get("school_id"):
        return OrbitusMCPContext(
            user_id=str(oauth_claims["sub"]),
            email=oauth_claims.get("email"),
            full_name=str(oauth_claims.get("name") or ""),
            school_id=str(target_school_id or oauth_claims["school_id"]),
            roles=list(oauth_claims.get("roles") or []),
            is_superadmin=bool(oauth_claims.get("is_superadmin", False)),
        )

    user_res = supabase.auth.get_user(jwt_token)
    auth_user = getattr(user_res, "user", None)
    if not auth_user:
        raise PermissionError("Invalid or expired ORBITUS_API_TOKEN.")

    auth_id = auth_user.id
    user_row_res = (
        supabase.table("users")
        .select("id, email, full_name, school_id, role, is_superadmin")
        .eq("auth_id", auth_id)
        .single()
        .execute()
    )
    u = user_row_res.data
    if not u:
        raise PermissionError("Authenticated user has no profile in public.users.")

    user_id = u["id"]
    is_superadmin = bool(u.get("is_superadmin", False))

    # Resolve tenant slug to school_id if provided
    if not target_school_id and target_slug:
        school_res = (
            supabase.table("schools")
            .select("id")
            .eq("slug", target_slug)
            .single()
            .execute()
        )
        if school_res.data:
            target_school_id = school_res.data["id"]

    # Query active memberships
    mem_res = (
        supabase.table("memberships")
        .select("id, school_id, is_default, status")
        .eq("user_id", user_id)
        .eq("status", "active")
        .execute()
    )
    memberships = mem_res.data or []

    chosen_membership = None
    if target_school_id:
        chosen_membership = next((m for m in memberships if m["school_id"] == target_school_id), None)
        if not chosen_membership and not is_superadmin:
            raise PermissionError(f"Access denied: no active membership in school {target_school_id}.")
    else:
        chosen_membership = next((m for m in memberships if m.get("is_default")), memberships[0] if memberships else None)

    resolved_school_id = (
        target_school_id
        or (chosen_membership["school_id"] if chosen_membership else None)
        or u.get("school_id")
    )
    if not resolved_school_id:
        raise PermissionError("No active school tenant found for this user.")

    roles: List[str] = []
    if chosen_membership:
        roles_res = (
            supabase.table("membership_roles")
            .select("roles(name)")
            .eq("membership_id", chosen_membership["id"])
            .execute()
        )
        roles = [r["roles"]["name"] for r in (roles_res.data or []) if r.get("roles")]

    if u.get("role") and u["role"] not in roles:
        roles.append(u["role"])

    return OrbitusMCPContext(
        user_id=user_id,
        email=u.get("email"),
        full_name=u.get("full_name", ""),
        school_id=resolved_school_id,
        roles=roles,
        is_superadmin=is_superadmin,
    )


def require_roles(ctx: OrbitusMCPContext, *allowed_roles: str) -> None:
    """Raise PermissionError if ctx lacks all specified roles (unless superadmin)."""
    if ctx.is_superadmin or not allowed_roles:
        return
    user_roles = {r.lower() for r in ctx.roles}
    allowed = {r.lower() for r in allowed_roles}
    if not user_roles.intersection(allowed):
        raise PermissionError(
            f"Access denied: requires one of {sorted(allowed)}, but user has {sorted(user_roles)}."
        )
