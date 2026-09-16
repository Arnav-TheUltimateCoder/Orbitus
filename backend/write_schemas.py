
schemas = """
# ==========================================
# PHASE 2 EXPANSION SCHEMAS
# ==========================================
from typing import Optional, List, Dict, Any
from datetime import date, datetime
from pydantic import BaseModel, Field

# HR & Payroll
class EmployeeProfileCreate(BaseModel):
    user_id: str
    department_id: Optional[str] = None
    employee_code: str
    designation: str
    joining_date: date
    basic_salary: float = 0.0

class PayrollRecordCreate(BaseModel):
    employee_id: str
    month: str # YYYY-MM
    basic_pay: float
    allowances: float = 0.0
    deductions: float = 0.0

# Library
class BookCreate(BaseModel):
    isbn: Optional[str] = None
    title: str
    author: Optional[str] = None
    publisher: Optional[str] = None
    category: Optional[str] = None
    total_copies: int = 1
    location_rack: Optional[str] = None

class BookIssueCreate(BaseModel):
    book_id: str
    user_id: str
    due_date: date

# Operations & Gate Management
class VisitorCreate(BaseModel):
    name: str
    phone: str
    purpose: str
    host_user_id: Optional[str] = None
    gate_pass_no: str

class PTMEventCreate(BaseModel):
    title: str
    date: date
    start_time: str # HH:MM format
    end_time: str
    target_classes: Optional[List[str]] = None

class PTMAppointmentCreate(BaseModel):
    ptm_event_id: str
    teacher_id: str
    parent_id: str
    student_id: str
    appointment_time: str

# CMS
class WebsiteSettingsUpdate(BaseModel):
    hero_title: Optional[str] = None
    hero_subtitle: Optional[str] = None
    about_text: Optional[str] = None
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None
    is_published: Optional[bool] = None
"""

with open("backend/models/schemas.py", "a") as f:
    f.write(schemas)
print("Schemas updated.")

