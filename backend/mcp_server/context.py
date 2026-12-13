"""
Orbitus MCP Server — Auth & Tenant Context Resolution

Resolves an AuthenticatedUser and TenantContext from MCP transport credentials.
Reuses the shared auth helpers extracted from backend/core/security.py so both
the FastAPI routes and MCP tools follow the same validation path.

Transport variants:
  stdio  — ORBITUS_API_TOKEN (Supabase access JWT) + ORBITUS_SCHOOL_ID or
            ORBITUS_TENANT_SLUG environment variables.
  HTTP   — Authorization: Bearer <jwt>  +  X-School-ID / X-Tenant-Slug headers
            forwarded from the MCP request meta dict.
"""

from __future__ import annotations

import os
from typing import Optional

from mcp import McpError
from mcp.types import ErrorCode

from backend.core.config import get_supabase, logger
from backend.core.security import (
    AuthenticatedUser,
    TenantContext,
    UserMembership,
)

# ---------------------------------------------------------------------------
# Internal helpers — mirrors backend/core/security.py logic without FastAPI
# ---------------------------------------------------------------------------


def _validate_token(token: str) -> str:
    """Validate a Supabase access token and return the Supabase auth.uid."""
    try:
        supabase = get_supabase()
    except Exception as exc:
        raise McpError(ErrorCode.InternalError, "Database not configured") from exc

    try:
        resp = supabase.auth.get_user(token)
        if not resp or not resp.user:
            raise McpError(ErrorCode.InvalidRequest, "Invalid or expired token")
        return resp.user.id
    except McpError:
        raise
    except Exception as exc:
        raise McpError(ErrorCode.InvalidRequest, "Token validation failed") from exc


def _resolve_authenticated_user(auth_id: str, token: str) -> AuthenticatedUser:
    """Resolve the full AuthenticatedUser from a validated Supabase auth_id."""
    supabase = get_supabase()

    user_res = (
        supabase.table("users")
        .select("id, email, full_name, school_id, is_superadmin, mfa_enabled")
        .eq("auth_id", auth_id)
        .single()
        .execute()
    )
    if not user_res.data:
        raise McpError(ErrorCode.InvalidRequest, "User record not found")

    u = user_res.data

    memberships_res = (
        supabase.table("memberships")
        .select("id, school_id, status, is_default, schools(name)")
        .eq("user_id", u["id"])
        .eq("status", "active")
        .execute()
    )

    memberships: list[UserMembership] = []
    for m in memberships_res.data or []:
        roles_res = (
            supabase.table("membership_roles")
            .select("roles(name)")
            .eq("membership_id", m["id"])
            .execute()
        )
        roles = [r["roles"]["name"] for r in (roles_res.data or []) if r.get("roles")]
        school_name = m["schools"]["name"] if m.get("schools") else None
        memberships.append(
            UserMembership(
                membership_id=m["id"],
                school_id=m["school_id"],
                school_name=school_name,
                status=m["status"],
                is_default=m.get("is_default", False),
                roles=roles,
            )
        )

    # Try to read tenant_id from token app_metadata
    token_tenant_id: Optional[str] = None
    try:
        auth_user_res = supabase.auth.get_user(token)
        auth_user = getattr(auth_user_res, "user", None)
        app_meta = getattr(auth_user, "app_metadata", None) or {}
        token_tenant_id = app_meta.get("tenant_id") or app_meta.get("school_id")
    except Exception:
        token_tenant_id = None

    default_membership = next(
        (m for m in memberships if m.is_default), memberships[0] if memberships else None
    )
    resolved_tenant_id = (
        token_tenant_id
        or (default_membership.school_id if default_membership else None)
        or u.get("school_id")
    )

    return AuthenticatedUser(
        auth_id=auth_id,
        user_id=u["id"],
        email=u.get("email"),
        full_name=u.get("full_name", ""),
        is_superadmin=u.get("is_superadmin", False),
        mfa_enabled=u.get("mfa_enabled", False),
        tenant_id=resolved_tenant_id,
        memberships=memberships,
    )


def _resolve_tenant_context(
    user: AuthenticatedUser,
    school_id_hint: Optional[str],
    tenant_slug_hint: Optional[str],
    allowed_roles: tuple[str, ...],
) -> TenantContext:
    """
    Resolve TenantContext using the same logic as require_tenant_context().
    Raises McpError on auth/tenant failures.
    """
    supabase = get_supabase()

    resolved_school_id: Optional[str] = None

    # Slug-based resolution
    slug = tenant_slug_hint
    if slug and slug not in {"www", "app", "localhost"}:
        try:
            school_resp = (
                supabase.table("schools")
                .select("id, status, is_active")
                .ilike("subdomain_slug", slug)
                .limit(1)
                .execute()
            )
        except Exception as exc:
            logger.error("MCP tenant slug lookup failed: %s", exc)
            raise McpError(ErrorCode.InternalError, "Tenant could not be resolved") from exc

        if not school_resp.data:
            raise McpError(ErrorCode.InvalidRequest, "Tenant subdomain not found")

        school = school_resp.data[0]
        school_status = school.get("status") or ("active" if school.get("is_active") else "pending")
        if school_status != "active" or not school.get("is_active", True):
            raise McpError(ErrorCode.InvalidRequest, f"Tenant is {school_status}")
        resolved_school_id = school["id"]

        if school_id_hint and school_id_hint != resolved_school_id:
            raise McpError(
                ErrorCode.InvalidRequest,
                "Tenant context does not match the provided school ID",
            )

    if user.is_superadmin:
        final_school_id = resolved_school_id or school_id_hint
        if not final_school_id:
            raise McpError(ErrorCode.InvalidRequest, "Tenant context required for superadmin")
        return TenantContext(
            auth_id=user.auth_id or "",
            user_id=user.user_id,
            school_id=final_school_id,
            roles=["superadmin"],
            is_superadmin=True,
        )

    target_school_id = resolved_school_id or school_id_hint

    selected: Optional[UserMembership] = None
    if target_school_id:
        selected = next(
            (m for m in user.memberships if m.school_id == target_school_id), None
        )
        if not selected:
            raise McpError(
                ErrorCode.InvalidRequest,
                "Access denied: No active membership for this tenant",
            )
    elif len(user.memberships) == 1:
        selected = user.memberships[0]
    else:
        selected = next(
            (m for m in user.memberships if m.is_default),
            user.memberships[0] if user.memberships else None,
        )

    if not selected:
        raise McpError(ErrorCode.InvalidRequest, "Tenant context missing")

    if allowed_roles and not set(selected.roles).intersection(set(allowed_roles)):
        raise McpError(
            ErrorCode.InvalidRequest,
            f"Access denied: tool requires one of {allowed_roles}",
        )

    return TenantContext(
        auth_id=user.auth_id or "",
        user_id=user.user_id,
        school_id=selected.school_id,
        roles=selected.roles,
        is_superadmin=False,
    )


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------


def resolve_context_from_env() -> tuple[AuthenticatedUser, Optional[str], Optional[str]]:
    """
    Read credentials for stdio transport from environment variables.
    Returns (user, school_id_hint, tenant_slug_hint).
    """
    token = os.environ.get("ORBITUS_API_TOKEN")
    if not token:
        raise McpError(
            ErrorCode.InvalidRequest,
            "ORBITUS_API_TOKEN environment variable is required for stdio transport",
        )
    school_id = os.environ.get("ORBITUS_SCHOOL_ID")
    tenant_slug = os.environ.get("ORBITUS_TENANT_SLUG")

    auth_id = _validate_token(token)
    user = _resolve_authenticated_user(auth_id, token)
    return user, school_id, tenant_slug


def resolve_context_from_request(
    meta: dict,
) -> tuple[AuthenticatedUser, Optional[str], Optional[str]]:
    """
    Extract credentials from the MCP request meta dict (HTTP transport).
    Expects meta["authorization"] = "Bearer <jwt>" and optionally
    meta["x-school-id"] / meta["x-tenant-slug"].
    """
    authorization = meta.get("authorization") or meta.get("Authorization", "")
    if not authorization.startswith("Bearer "):
        raise McpError(ErrorCode.InvalidRequest, "Authorization header missing or malformed")

    token = authorization[len("Bearer "):]
    school_id = meta.get("x-school-id") or meta.get("X-School-ID")
    tenant_slug = meta.get("x-tenant-slug") or meta.get("X-Tenant-Slug")

    auth_id = _validate_token(token)
    user = _resolve_authenticated_user(auth_id, token)
    return user, school_id, tenant_slug


def get_tenant_context(
    meta: dict,
    *allowed_roles: str,
    school_id_override: Optional[str] = None,
    tenant_slug_override: Optional[str] = None,
) -> TenantContext:
    """
    Unified entry point for all MCP tools.

    For stdio transport: meta should be an empty dict ({}); credentials come
    from env vars.  For HTTP transport: meta holds the request headers.

    Raises McpError on any auth or authorization failure.
    """
    # Determine transport mode
    if meta.get("authorization") or meta.get("Authorization"):
        user, school_id_hint, tenant_slug_hint = resolve_context_from_request(meta)
    else:
        # Fall back to env-based stdio credentials
        user, school_id_hint, tenant_slug_hint = resolve_context_from_env()

    # Explicit overrides from tool arguments win over transport hints
    final_school_id = school_id_override or school_id_hint
    final_slug = tenant_slug_override or tenant_slug_hint

    return _resolve_tenant_context(user, final_school_id, final_slug, allowed_roles)
