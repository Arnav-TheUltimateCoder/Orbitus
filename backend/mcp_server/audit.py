"""
Audit logging helper for Orbitus MCP Server actions.
"""

from typing import Any, Dict, Optional
from backend.core.config import get_supabase, logger


def log_mcp_action(
    school_id: str,
    user_id: str,
    actor_email: Optional[str],
    action: str,
    resource: str,
    details: Dict[str, Any],
    status: str = "success",
) -> None:
    """Persist an MCP tool invocation to audit_logs (non-fatal on failure)."""
    try:
        supabase = get_supabase()
        supabase.table("audit_logs").insert(
            {
                "school_id": school_id,
                "user_id": user_id,
                "actor_email": actor_email,
                "action": action,
                "resource": resource,
                "details": {**details, "source": "orbitus_mcp"},
                "status": status,
            }
        ).execute()
    except Exception as exc:
        logger.warning("Failed to write MCP audit log (%s): %s", action, exc)
