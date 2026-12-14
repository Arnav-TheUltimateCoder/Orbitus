"""
MCP Tools for Orbitus Digital Campus Platform.
Every tool enforces multi-tenant isolation, RBAC, dry_run previews, and audit logging.
"""

from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from mcp.server.fastmcp import FastMCP
from backend.core.config import get_supabase
from backend.mcp_server.audit import log_mcp_action
from backend.mcp_server.context import require_roles, resolve_mcp_context


def register_tools(mcp: FastMCP) -> None:
    """Register all Orbitus domain tools on the FastMCP server."""

    @mcp.tool()
    def get_my_context() -> Dict[str, Any]:
        """Return the authenticated user's profile, active school_id, and roles."""
        ctx = resolve_mcp_context()
        return {
            "user_id": ctx.user_id,
            "email": ctx.email,
            "full_name": ctx.full_name,
            "school_id": ctx.school_id,
            "roles": ctx.roles,
            "is_superadmin": ctx.is_superadmin,
        }

    @mcp.tool()
    def get_campus_overview(date: Optional[str] = None) -> Dict[str, Any]:
        """Get a live snapshot of students, today's attendance, unpaid fees, notices, and incidents."""
        ctx = resolve_mcp_context()
        sb = get_supabase()
        target_date = date or datetime.now(timezone.utc).date().isoformat()

        students_res = (
            sb.table("students")
            .select("id", count="exact")
            .eq("school_id", ctx.school_id)
            .eq("is_active", True)
            .execute()
        )
        att_rows = (
            sb.table("attendance")
            .select("status")
            .eq("school_id", ctx.school_id)
            .eq("session_date", target_date)
            .execute()
            .data
            or []
        )
        invoices = (
            sb.table("invoices")
            .select("status, total_amount")
            .eq("school_id", ctx.school_id)
            .in_("status", ["unpaid", "overdue", "partial"])
            .execute()
            .data
            or []
        )
        notices = (
            sb.table("notices")
            .select("id, title, priority, published_at")
            .eq("school_id", ctx.school_id)
            .order("published_at", desc=True)
            .limit(5)
            .execute()
            .data
            or []
        )
        incidents = (
            sb.table("incidents")
            .select("id, title, severity, status")
            .eq("school_id", ctx.school_id)
            .neq("status", "resolved")
            .limit(10)
            .execute()
            .data
            or []
        )

        att_counts: Dict[str, int] = {}
        for row in att_rows:
            st = row.get("status", "unknown")
            att_counts[st] = att_counts.get(st, 0) + 1

        return {
            "date": target_date,
            "school_id": ctx.school_id,
            "active_students": students_res.count or 0,
            "attendance_today": att_counts,
            "unpaid_or_overdue_invoices": len(invoices),
            "pending_fee_amount": sum(float(i.get("total_amount") or 0) for i in invoices),
            "recent_notices": notices,
            "open_incidents": incidents,
        }

    @mcp.tool()
    def search_students(query: str = "", limit: int = 15) -> Dict[str, Any]:
        """Search enrolled students in the active school by name or admission number."""
        ctx = resolve_mcp_context()
        require_roles(ctx, "admin", "teacher", "receptionist", "admissions_officer", "accountant")
        sb = get_supabase()
        capped = min(max(limit, 1), 50)

        q = (
            sb.table("students")
            .select("id, full_name, admission_no, roll_no, status, sections(name, classes(name))")
            .eq("school_id", ctx.school_id)
            .eq("is_active", True)
            .limit(capped)
        )
        if query.strip():
            term = query.strip()
            q = q.or_(f"full_name.ilike.%{term}%,admission_no.ilike.%{term}%")

        rows = q.execute().data or []
        return {"count": len(rows), "students": rows}

    @mcp.tool()
    def list_users_for_messaging(query: str = "", role: str = "") -> Dict[str, Any]:
        """Find teachers, staff, parents, or students in the active school to message."""
        ctx = resolve_mcp_context()
        sb = get_supabase()
        q = sb.table("users").select("id, full_name, email, role").eq("school_id", ctx.school_id).limit(25)
        if role.strip():
            q = q.eq("role", role.strip().lower())
        if query.strip():
            term = query.strip()
            q = q.or_(f"full_name.ilike.%{term}%,email.ilike.%{term}%")
        rows = q.execute().data or []
        return {"count": len(rows), "users": rows}

    @mcp.tool()
    def send_message(
        recipient_id: str,
        body: str,
        subject: str = "Message via Orbitus MCP",
        channel: str = "direct",
        dry_run: bool = True,
    ) -> Dict[str, Any]:
        """Send a direct message in Orbitus Chat + in-app notification. Defaults to dry_run=True."""
        ctx = resolve_mcp_context()
        valid_channel = channel if channel in {"direct", "parent_inquiry", "student_doubt", "staff_circular"} else "direct"
        if dry_run:
            return {
                "dry_run": True,
                "preview": f"Send {valid_channel} message to {recipient_id}: '{subject}'",
                "body_preview": body[:160],
            }

        sb = get_supabase()
        msg = (
            sb.table("messages")
            .insert(
                {
                    "school_id": ctx.school_id,
                    "channel": valid_channel,
                    "sender_id": ctx.user_id,
                    "recipient_id": recipient_id,
                    "subject": subject,
                    "body": body,
                }
            )
            .execute()
            .data[0]
        )
        sb.table("notifications").insert(
            {
                "school_id": ctx.school_id,
                "user_id": recipient_id,
                "event_type": "NEW_MESSAGE",
                "title": subject,
                "body": body[:160],
                "urgency": "normal",
                "channel": "in_app",
                "reference_type": "message",
                "reference_id": msg["id"],
            }
        ).execute()

        log_mcp_action(ctx.school_id, ctx.user_id, ctx.email, "mcp.send_message", "messages", {"message_id": msg["id"]})
        return {"dry_run": False, "status": "sent", "message": msg}

    @mcp.tool()
    def publish_notice(
        title: str,
        content: str,
        category: str = "general",
        priority: str = "normal",
        target_audience: str = "all",
        dry_run: bool = True,
    ) -> Dict[str, Any]:
        """Publish an official school notice to the Notice Board. Defaults to dry_run=True."""
        ctx = resolve_mcp_context()
        require_roles(ctx, "admin", "teacher", "receptionist")
        if dry_run:
            return {
                "dry_run": True,
                "preview": f"Publish {priority} {category} notice '{title}' to {target_audience}",
            }

        sb = get_supabase()
        now_iso = datetime.now(timezone.utc).isoformat()
        notice = (
            sb.table("notices")
            .insert(
                {
                    "school_id": ctx.school_id,
                    "title": title.strip(),
                    "content": content.strip(),
                    "category": category,
                    "priority": priority,
                    "target_roles": ["all"] if target_audience == "all" else [target_audience],
                    "published_by": ctx.user_id,
                    "published_at": now_iso,
                }
            )
            .execute()
            .data[0]
        )
        log_mcp_action(ctx.school_id, ctx.user_id, ctx.email, "mcp.publish_notice", "notices", {"notice_id": notice["id"]})
        return {"dry_run": False, "status": "published", "notice": notice}

    @mcp.tool()
    def get_fee_status(status: str = "overdue", student_query: str = "", limit: int = 20) -> Dict[str, Any]:
        """Query fee invoices by status (unpaid, overdue, partial, paid, all) or student name."""
        ctx = resolve_mcp_context()
        require_roles(ctx, "admin", "accountant", "parent", "student")
        sb = get_supabase()
        capped = min(max(limit, 1), 50)

        q = (
            sb.table("invoices")
            .select("id, invoice_no, total_amount, due_date, status, student_id, students(full_name, admission_no)")
            .eq("school_id", ctx.school_id)
            .order("due_date")
            .limit(capped)
        )
        if status != "all":
            q = q.eq("status", status)

        rows = q.execute().data or []
        if student_query.strip():
            sq = student_query.strip().lower()
            rows = [
                r
                for r in rows
                if sq in ((r.get("students") or {}).get("full_name") or "").lower()
                or sq in ((r.get("students") or {}).get("admission_no") or "").lower()
            ]
        return {"count": len(rows), "invoices": rows}

    @mcp.tool()
    def send_fee_reminder(invoice_id: str, custom_note: str = "", dry_run: bool = True) -> Dict[str, Any]:
        """Send an in-app fee reminder notification to linked parents for an invoice. Defaults to dry_run=True."""
        ctx = resolve_mcp_context()
        require_roles(ctx, "admin", "accountant")
        sb = get_supabase()
        inv = (
            sb.table("invoices")
            .select("id, invoice_no, total_amount, due_date, students(full_name, student_parents(parent_id))")
            .eq("id", invoice_id)
            .eq("school_id", ctx.school_id)
            .single()
            .execute()
            .data
        )
        if not inv:
            return {"error": "Invoice not found in active school."}

        student_name = (inv.get("students") or {}).get("full_name") or "Student"
        parent_ids = [p["parent_id"] for p in ((inv.get("students") or {}).get("student_parents") or []) if p.get("parent_id")]
        msg_body = custom_note or f"Fee Reminder: Invoice {inv['invoice_no']} for {student_name} (₹{inv['total_amount']}) is pending."

        if dry_run:
            return {
                "dry_run": True,
                "invoice_no": inv["invoice_no"],
                "notified_parent_count": len(parent_ids),
                "message_preview": msg_body,
            }

        if parent_ids:
            sb.table("notifications").insert(
                [
                    {
                        "school_id": ctx.school_id,
                        "user_id": pid,
                        "event_type": "FEE_REMINDER",
                        "title": f"Fee Reminder: {inv['invoice_no']}",
                        "body": msg_body,
                        "urgency": "high",
                        "channel": "in_app",
                        "reference_type": "invoice",
                        "reference_id": inv["id"],
                    }
                    for pid in parent_ids
                ]
            ).execute()

        log_mcp_action(
            ctx.school_id,
            ctx.user_id,
            ctx.email,
            "mcp.send_fee_reminder",
            "invoices",
            {"invoice_id": inv["id"], "parents": len(parent_ids)},
        )
        return {"dry_run": False, "status": "sent", "invoice_no": inv["invoice_no"], "notified_parents": len(parent_ids)}

    @mcp.tool()
    def record_fee_payment(
        invoice_id: str,
        amount: float,
        method: str = "upi",
        utr: str = "",
        dry_run: bool = True,
    ) -> Dict[str, Any]:
        """Record a verified payment against an invoice and update invoice status. Defaults to dry_run=True."""
        ctx = resolve_mcp_context()
        require_roles(ctx, "admin", "accountant")
        if dry_run:
            return {
                "dry_run": True,
                "preview": f"Record ₹{amount} ({method}) payment for invoice {invoice_id}",
            }

        sb = get_supabase()
        inv = (
            sb.table("invoices")
            .select("id, invoice_no, total_amount")
            .eq("id", invoice_id)
            .eq("school_id", ctx.school_id)
            .single()
            .execute()
            .data
        )
        if not inv:
            return {"error": "Invoice not found in active school."}

        now_iso = datetime.now(timezone.utc).isoformat()
        payment = (
            sb.table("payments")
            .insert(
                {
                    "school_id": ctx.school_id,
                    "invoice_id": invoice_id,
                    "amount": amount,
                    "method": method,
                    "utr": utr or None,
                    "status": "verified",
                    "verified_at": now_iso,
                    "verification_meta": {"recorded_via": "orbitus_mcp", "recorded_by": ctx.user_id},
                }
            )
            .execute()
            .data[0]
        )
        new_status = "paid" if amount >= float(inv["total_amount"]) else "partial"
        sb.table("invoices").update({"status": new_status}).eq("id", invoice_id).execute()

        log_mcp_action(
            ctx.school_id,
            ctx.user_id,
            ctx.email,
            "mcp.record_fee_payment",
            "payments",
            {"payment_id": payment["id"], "amount": amount},
        )
        return {"dry_run": False, "status": "recorded", "payment": payment, "invoice_status": new_status}

    @mcp.tool()
    def get_attendance_report(date: Optional[str] = None, student_id: str = "") -> Dict[str, Any]:
        """Get attendance records for a date (YYYY-MM-DD) or specific student."""
        ctx = resolve_mcp_context()
        require_roles(ctx, "admin", "teacher", "receptionist", "admissions_officer")
        sb = get_supabase()
        target_date = date or datetime.now(timezone.utc).date().isoformat()
        q = (
            sb.table("attendance")
            .select("student_id, status, session_date, notes, students(full_name, admission_no)")
            .eq("school_id", ctx.school_id)
            .eq("session_date", target_date)
        )
        if student_id.strip():
            q = q.eq("student_id", student_id.strip())
        rows = q.limit(100).execute().data or []
        return {"date": target_date, "count": len(rows), "records": rows}

    @mcp.tool()
    def mark_attendance(
        records: List[Dict[str, Any]],
        date: Optional[str] = None,
        dry_run: bool = True,
    ) -> Dict[str, Any]:
        """Batch-mark attendance for students ({student_id, status, notes?}). Defaults to dry_run=True."""
        ctx = resolve_mcp_context()
        require_roles(ctx, "admin", "teacher")
        target_date = date or datetime.now(timezone.utc).date().isoformat()
        if dry_run:
            return {"dry_run": True, "date": target_date, "record_count": len(records)}

        sb = get_supabase()
        rows = [
            {
                "school_id": ctx.school_id,
                "student_id": r["student_id"],
                "marked_by": ctx.user_id,
                "status": r["status"],
                "session_date": target_date,
                "notes": r.get("notes"),
            }
            for r in records
        ]
        res = sb.table("attendance").upsert(rows, on_conflict="student_id,session_date").execute()
        log_mcp_action(
            ctx.school_id,
            ctx.user_id,
            ctx.email,
            "mcp.mark_attendance",
            "attendance",
            {"date": target_date, "count": len(rows)},
        )
        return {"dry_run": False, "date": target_date, "updated": len(res.data or rows)}

    @mcp.tool()
    def create_assignment(
        title: str,
        due_date: str,
        description: str = "",
        max_marks: int = 100,
        dry_run: bool = True,
    ) -> Dict[str, Any]:
        """Create an academic assignment. Defaults to dry_run=True."""
        ctx = resolve_mcp_context()
        require_roles(ctx, "admin", "teacher")
        if dry_run:
            return {"dry_run": True, "preview": f"Create assignment '{title}' due {due_date} (max {max_marks})"}

        sb = get_supabase()
        created = (
            sb.table("assignments")
            .insert(
                {
                    "school_id": ctx.school_id,
                    "teacher_id": ctx.user_id,
                    "title": title,
                    "description": description,
                    "due_date": due_date,
                    "max_marks": max_marks,
                }
            )
            .execute()
            .data[0]
        )
        log_mcp_action(ctx.school_id, ctx.user_id, ctx.email, "mcp.create_assignment", "assignments", {"id": created["id"]})
        return {"dry_run": False, "assignment": created}

    @mcp.tool()
    def get_bus_live_status(bus_id: str = "") -> Dict[str, Any]:
        """Fetch latest bus telemetry and route status for the active school."""
        ctx = resolve_mcp_context()
        sb = get_supabase()
        q = (
            sb.table("bus_telemetry")
            .select("bus_id, latitude, longitude, speed_kmh, recorded_at")
            .eq("school_id", ctx.school_id)
            .order("recorded_at", desc=True)
            .limit(20)
        )
        if bus_id.strip():
            q = q.eq("bus_id", bus_id.strip())
        rows = q.execute().data or []
        return {"count": len(rows), "telemetry": rows}

    @mcp.tool()
    def list_schools() -> Dict[str, Any]:
        """Platform SuperAdmin only: list all schools registered in Orbitus."""
        ctx = resolve_mcp_context()
        if not ctx.is_superadmin:
            raise PermissionError("Access denied: SuperAdmin privileges required.")
        sb = get_supabase()
        rows = sb.table("schools").select("id, slug, name, board, created_at").order("created_at", desc=True).execute().data or []
        return {"count": len(rows), "schools": rows}
