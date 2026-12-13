"""
Orbitus MCP Server — Audit Logging

Tool invocations are written to audit_logs (after tenant resolution) and
pre-resolution auth failures to security_events.

Rules:
  - Never log bearer tokens or raw sensitive arguments.
  - audit_logs.session_id must reference sessions.id; MCP transport session
    IDs are opaque strings, so we never write them into that column.
  - Confirm migration 03_identity_and_mfa_gateway.sql has been applied before
    relying on audit_logs.session_id / actor_email / status columns.
"""

from __future__ import annotations

import json
from typing import Any, Optional

from backend.core.config import get_supabase, logger
from backend.core.security import TenantContext

# Fields that must never be written to audit storage.
_SCRUBBED_KEYS = frozenset(
    {
        "token",
        "authorization",
        "password",
        "otp",
        "secret",
        "api_key",
        "access_token",
        "refresh_token",
        "bearer",
        "jwt",
        "credential",
    }
)


def _scrub(value: Any) -> Any:
    """Recursively remove sensitive keys from a payload dict before logging."""
    if isinstance(value, dict):
        return {
            k: _scrub(v)
            for k, v in value.items()
            if k.lower() not in _SCRUBBED_KEYS
        }
    if isinstance(value, list):
        return [_scrub(item) for item in value]
    return value


def log_tool_call(
    context: TenantContext,
    tool_name: str,
    arguments: dict[str, Any],
    status: str = "success",
    actor_email: Optional[str] = None,
) -> None:
    """
    Write a row to audit_logs for a completed (or attempted) tool invocation.

    Safe to call after tenant resolution only.  On write failure the error is
    logged but NOT re-raised — a logging failure must never abort a tool call.
    """
    try:
        supabase = get_supabase()
        safe_args = _scrub(arguments)
        payload: dict[str, Any] = {
            "school_id": context.school_id,
            "user_id": context.user_id,
            "action": f"mcp.{tool_name}",
            "resource": "mcp_tool",
            "details": safe_args,
            "status": status,
        }
        # actor_email is optional; only include if the caller supplies it and
        # migration 03 (which adds the column) has been applied.
        if actor_email:
            payload["actor_email"] = actor_email

        supabase.table("audit_logs").insert(payload).execute()
    except Exception as exc:
        logger.warning("audit_log write failed for tool=%s: %s", tool_name, exc)


def log_auth_failure(
    event_type: str,
    ip_address: Optional[str] = None,
    user_agent: Optional[str] = None,
    metadata: Optional[dict[str, Any]] = None,
) -> None:
    """
    Write a row to security_events for pre-tenant-resolution failures (bad
    tokens, missing headers, inactive tenants, etc.).

    Tokens and secrets are never included; only the event type and safe metadata.
    """
    try:
        supabase = get_supabase()
        safe_meta = _scrub(metadata or {})
        supabase.table("security_events").insert(
            {
                "event_type": event_type,
                "ip_address": ip_address,
                "user_agent": user_agent,
                "metadata": safe_meta,
            }
        ).execute()
    except Exception as exc:
        logger.warning("security_event write failed for event=%s: %s", event_type, exc)
