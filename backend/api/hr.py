
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from backend.core.security import require_tenant_context
from backend.core.config import get_supabase
from backend.models.schemas import EmployeeProfileCreate, PayrollRecordCreate
from typing import List

router = APIRouter()

@router.get("/employees")
async def list_employees(context=Depends(require_tenant_context("admin","accountant"))):
    sb = get_supabase()
    school_id = context.school_id
    if not school_id:
        raise HTTPException(status_code=403, detail="Tenant context missing")
        
    res = sb.table("employee_profiles").select("*, users(email, phone)").eq("school_id", school_id).execute()
    return res.data

@router.post("/employees")
async def create_employee(emp: EmployeeProfileCreate, context=Depends(require_tenant_context("admin"))):
    sb = get_supabase()
    school_id = context.school_id
    
    payload = emp.dict()
    payload["school_id"] = school_id
    
    # RLS will ensure they can only insert for their own school
    res = sb.table("employee_profiles").insert(payload).execute()
    return res.data

@router.get("/payroll")
async def list_payroll(month: str = None, context=Depends(require_tenant_context("admin","accountant"))):
    sb = get_supabase()
    school_id = context.school_id
    
    query = sb.table("payroll_records").select("*, employee_profiles(*)").eq("school_id", school_id).eq("is_deleted", False)
    if month:
        query = query.eq("month", month)
        
    res = query.execute()
    return res.data

