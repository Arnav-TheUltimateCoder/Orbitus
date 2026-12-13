from datetime import date
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from backend.core.security import require_tenant_context
from backend.core.config import get_supabase

router = APIRouter()

class WithdrawalRequest(BaseModel):
    leaving_date: date
    exit_reason: str
    force: bool = False

@router.post("/students/{student_id}/withdraw")
async def withdraw_student(
    student_id: str,
    request: WithdrawalRequest,
    context=Depends(require_tenant_context("receptionist", "admin", "principal", "school_manager")),
):
    supabase = get_supabase()
    policy = (
        supabase.table("tenant_configs")
        .select("authority_rules")
        .eq("tenant_id", context.school_id)
        .limit(1)
        .execute()
    )
    authority_rules = (policy.data[0].get("authority_rules") if policy.data else {}) or {}
    allowed_roles = authority_rules.get("can_issue_tc", ["principal", "school_manager", "admin"])
    if not set(context.roles).intersection(allowed_roles):
        raise HTTPException(status_code=403, detail="Your role cannot issue a transfer certificate")
    if request.force and "admin" not in context.roles:
        raise HTTPException(status_code=403, detail="Only an administrator can confirm clearance exceptions")

    student = supabase.table("students").select("id,status").eq("id", student_id).eq("school_id", context.school_id).limit(1).execute()
    if not student.data:
        raise HTTPException(status_code=404, detail="Student not found")

    result = supabase.rpc("withdraw_student_v2", {
        "p_school_id": context.school_id,
        "p_student_id": student_id,
        "p_leaving_date": request.leaving_date.isoformat(),
        "p_exit_reason": request.exit_reason,
        "p_force": request.force,
    }).execute()
    if getattr(result, "error", None):
        raise HTTPException(status_code=409, detail="Withdrawal could not be completed")
    if not result.data:
        raise HTTPException(status_code=409, detail="Withdrawal returned no result")

    data = result.data
    if isinstance(data, list):
        data = data[0] if data else {}
    if isinstance(data, dict) and data.get("requires_force"):
        return data
    return {"success": True, "result": data}
