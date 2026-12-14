"""
MCP Resources (orbitus://) exposing read-only campus context.
"""

import json
from mcp.server.fastmcp import FastMCP
from backend.core.config import get_supabase
from backend.mcp_server.context import resolve_mcp_context


def register_resources(mcp: FastMCP) -> None:
    """Register all orbitus:// resources on the FastMCP server."""

    @mcp.resource("orbitus://tenant/current")
    def get_current_tenant() -> str:
        """Active school metadata, academic years, and tenant policies."""
        ctx = resolve_mcp_context()
        sb = get_supabase()
        school = (
            sb.table("schools")
            .select("id, slug, name, board, email, phone, address")
            .eq("id", ctx.school_id)
            .single()
            .execute()
            .data
        )
        years = (
            sb.table("academic_years")
            .select("id, name, is_current, effective_from, effective_to")
            .eq("school_id", ctx.school_id)
            .order("effective_from", desc=True)
            .execute()
            .data
            or []
        )
        return json.dumps(
            {"school": school, "academic_years": years, "active_roles": ctx.roles},
            indent=2,
            default=str,
        )

    @mcp.resource("orbitus://academics/structure")
    def get_academics_structure() -> str:
        """Classes, sections, and subjects for the active school."""
        ctx = resolve_mcp_context()
        sb = get_supabase()
        classes = (
            sb.table("classes")
            .select("id, name, grade_num")
            .eq("school_id", ctx.school_id)
            .order("grade_num")
            .execute()
            .data
            or []
        )
        sections = (
            sb.table("sections")
            .select("id, name, class_id")
            .eq("school_id", ctx.school_id)
            .order("name")
            .execute()
            .data
            or []
        )
        subjects = (
            sb.table("subjects")
            .select("id, name, code")
            .eq("school_id", ctx.school_id)
            .execute()
            .data
            or []
        )
        return json.dumps(
            {"classes": classes, "sections": sections, "subjects": subjects},
            indent=2,
            default=str,
        )

    @mcp.resource("orbitus://comms/notices")
    def get_recent_notices() -> str:
        """Latest 20 published school notices and circulars."""
        ctx = resolve_mcp_context()
        sb = get_supabase()
        notices = (
            sb.table("notices")
            .select("id, title, content, category, priority, target_roles, published_at")
            .eq("school_id", ctx.school_id)
            .order("published_at", desc=True)
            .limit(20)
            .execute()
            .data
            or []
        )
        return json.dumps({"notices": notices}, indent=2, default=str)

    @mcp.resource("orbitus://transport/fleet")
    def get_transport_fleet() -> str:
        """School buses, routes, and stops for the active tenant."""
        ctx = resolve_mcp_context()
        sb = get_supabase()
        buses = (
            sb.table("buses")
            .select("id, bus_number, capacity, driver_name, status")
            .eq("school_id", ctx.school_id)
            .execute()
            .data
            or []
        )
        routes = (
            sb.table("routes")
            .select("id, name, bus_id")
            .eq("school_id", ctx.school_id)
            .execute()
            .data
            or []
        )
        return json.dumps({"buses": buses, "routes": routes}, indent=2, default=str)
