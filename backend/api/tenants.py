import re
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field

from backend.core.config import get_supabase
from backend.core.security import require_tenant_context, require_superadmin
from backend.core.tenant_policy import TenantPolicy, interpret_policy_description

public_router = APIRouter()
policy_router = APIRouter()
superadmin_router = APIRouter()


class PolicyInterpretRequest(BaseModel):
    description: str = Field(min_length=8, max_length=8000)


class SchoolApprovalRequest(BaseModel):
    subdomain_slug: str = Field(min_length=1, max_length=63, pattern=r"^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$")


@public_router.get("/tenant-branding")
async def tenant_branding(slug: str = Query(min_length=1, max_length=63)):
    supabase = get_supabase()
    result = (
        supabase.table("schools")
        .select("id,slug,subdomain_slug,name,logo_url,accent_color,is_active,status,config")
        .ilike("subdomain_slug", slug)
        .limit(1)
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="School subdomain not found")
    school = result.data[0]
    configs = (
        supabase.table("tenant_configs")
        .select("wings")
        .eq("tenant_id", school["id"])
        .limit(1)
        .execute()
    )
    school_config = school.get("config") or {}
    status_value = school.get("status") or school_config.get("status") or (
        "active" if school.get("is_active") else "pending"
    )
    return {
        "tenant_id": school["id"],
        "school_name": school["name"],
        "logo_url": school.get("logo_url"),
        "theme_accent": school.get("accent_color") or "#059669",
        "active_wings": (configs.data[0].get("wings") if configs.data else []) or [],
        "status": status_value,
    }


@policy_router.get("/policy")
async def read_policy(context=Depends(require_tenant_context("admin", "principal", "school_manager"))):
    result = (
        get_supabase().table("tenant_configs")
        .select("wings,rollover_time,authority_rules,substitution_rules,custom_schemas")
        .eq("tenant_id", context.school_id)
        .limit(1)
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="School policy is not configured")
    return result.data[0]


@policy_router.post("/policy/interpret")
async def preview_policy(
    request: PolicyInterpretRequest,
    context=Depends(require_tenant_context("admin", "principal", "school_manager")),
):
    del context
    try:
        preview = interpret_policy_description(request.description)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    return {"tenant_config": preview.model_dump(mode="json"), "warnings": [
        "Review the generated wing and defaults before saving; interpretation is a preview only."
    ]}


@policy_router.put("/policy")
async def save_policy(
    policy: TenantPolicy,
    context=Depends(require_tenant_context("admin", "principal", "school_manager")),
):
    payload = policy.model_dump(mode="json")
    supabase = get_supabase()
    result = (
        supabase.table("tenant_configs")
        .upsert(
            {
                "tenant_id": context.school_id,
                **payload,
                "updated_by": context.user_id,
            },
            on_conflict="tenant_id",
        )
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=500, detail="School policy could not be saved")
    return result.data[0]


@policy_router.post("/rollover/ensure")
async def ensure_rollover(
    local_date: date,
    context=Depends(require_tenant_context("admin", "principal", "school_manager", "teacher")),
):
    result = get_supabase().rpc(
        "ensure_daily_rollover",
        {"p_tenant_id": context.school_id, "p_local_date": local_date.isoformat()},
    ).execute()
    if getattr(result, "error", None):
        raise HTTPException(status_code=500, detail="Daily rollover could not be initialized")
    return {"initialized": bool(result.data), "tenant_id": context.school_id, "local_date": local_date.isoformat()}


@superadmin_router.post("/schools/{school_id}/approve")
async def approve_school(
    school_id: str,
    request: SchoolApprovalRequest,
    _admin=Depends(require_superadmin()),
):
    supabase = get_supabase()
    school = (
        supabase.table("schools")
        .select("id")
        .eq("id", school_id)
        .limit(1)
        .execute()
    )
    if not school.data:
        raise HTTPException(status_code=404, detail="School not found")

    conflict = (
        supabase.table("schools")
        .select("id")
        .ilike("subdomain_slug", request.subdomain_slug)
        .neq("id", school_id)
        .limit(1)
        .execute()
    )
    if conflict.data:
        raise HTTPException(status_code=409, detail="Subdomain slug is already in use")

    approved = (
        supabase.table("schools")
        .update({
            "subdomain_slug": request.subdomain_slug,
            "slug": request.subdomain_slug,
            "status": "active",
            "is_active": True,
        })
        .eq("id", school_id)
        .execute()
    )
    if not approved.data:
        raise HTTPException(status_code=500, detail="School approval could not be completed")

    configured = (
        supabase.table("tenant_configs")
        .upsert({"tenant_id": school_id}, on_conflict="tenant_id")
        .execute()
    )
    if not configured.data:
        raise HTTPException(status_code=500, detail="School was approved but default policy provisioning failed")
    return {"success": True, "school_id": school_id, "subdomain_slug": request.subdomain_slug, "status": "active"}
