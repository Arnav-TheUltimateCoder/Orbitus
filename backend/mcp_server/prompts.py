"""
MCP Prompts (reusable executive & academic workflows for Orbitus).
"""

from datetime import date as dt_date
from mcp.server.fastmcp import FastMCP


def register_prompts(mcp: FastMCP) -> None:
    """Register workflow prompts on the FastMCP server."""

    @mcp.prompt()
    def daily_campus_briefing(target_date: str = "") -> str:
        """Executive morning briefing for Principals and School Admins."""
        day = target_date or dt_date.today().isoformat()
        return (
            f"Prepare an executive campus briefing for {day}.\n"
            f"1. Call `get_campus_overview(date='{day}')`.\n"
            f"2. Call `get_attendance_report(date='{day}')`.\n"
            f"3. Call `get_fee_status(status='overdue')`.\n"
            "4. Summarize attendance %, pending fee exposure, open incidents, recent notices, "
            "and top 3 recommended actions for today."
        )

    @mcp.prompt()
    def substitution_planner(target_date: str = "") -> str:
        """Cross-reference staff absences with timetable slots to propose substitutions."""
        day = target_date or dt_date.today().isoformat()
        return (
            f"Plan teacher substitutions for {day}.\n"
            "1. Read `orbitus://academics/structure`.\n"
            "2. Call `list_users_for_messaging(role='teacher')` to see available teaching staff.\n"
            "3. Propose conflict-free substitute coverage and wait for confirmation before messaging teachers."
        )

    @mcp.prompt()
    def student_360_review(student_id: str) -> str:
        """Prepare a comprehensive PTM/counseling summary for a student."""
        return (
            f"Prepare a 360-degree review for student `{student_id}`.\n"
            f"1. Call `search_students(query='{student_id}')`.\n"
            f"2. Call `get_attendance_report(student_id='{student_id}')`.\n"
            f"3. Call `get_fee_status(student_query='{student_id}')`.\n"
            "4. Present attendance trends, fee status, and any follow-up recommendations."
        )

    @mcp.prompt()
    def fee_reminder_draft(overdue_days: int = 7) -> str:
        """Summarize overdue invoices and stage parent fee reminders."""
        return (
            f"Review fee invoices overdue by at least {overdue_days} days.\n"
            "1. Call `get_fee_status(status='overdue', limit=25)`.\n"
            "2. Group by urgency and draft polite parent reminder messages.\n"
            "3. Stage `send_fee_reminder` with `dry_run=True` for review before sending."
        )
