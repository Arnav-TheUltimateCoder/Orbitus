from pydantic import BaseModel
from typing import List, Optional


class ParentAction(BaseModel):
    title: str
    summary: str
    priority: str


class ParentDashboard(BaseModel):
    parent_id: str
    ward_name: str
    fee_due: int
    bus_status: str
    actions: List[ParentAction]


# RFID Gate Stamp Schema
class RFIDStamp(BaseModel):
    stamp_id: str
    direction: str  # 'ENTRY' or 'EXIT'
    timestamp: str
    gate_name: str


# Ward Vitals Response
class WardVitalsResponse(BaseModel):
    student_id: str
    student_name: str
    class_section: str
    rfid_logs: List[RFIDStamp]
    recent_test_scores: List[dict]  # e.g., [{'subject': 'Physics', 'score': 85, 'max': 100}]
    teacher_remarks: List[str]
    attendance_percent: float


# Fees Checkout Schemas
class FeesCheckoutRequest(BaseModel):
    student_id: str
    ledger_ids: List[str]
    register_optional_exams: List[str]  # e.g., ['Olympiad-Math', 'SAT-Mock']


class FeesCheckoutResponse(BaseModel):
    checkout_id: str
    upi_intent_link: str  # e.g., 'upi://pay?pa=school@upi&pn=Greenfield...'
    amount_paise: int
    pending_exams_registered: List[str]
    status: str


# Leave Application Schemas
class LeaveApplyRequest(BaseModel):
    student_id: str
    start_date: str
    end_date: str
    leave_type: str  # 'medical' or 'casual'
    reason: str


class LeaveApplyResponse(BaseModel):
    application_id: str
    student_id: str
    status: str  # 'pending', 'approved', 'rejected'
    applied_at: str


# Gatepass Request Schemas
class GatepassRequest(BaseModel):
    student_id: str
    reason: str
    visit_time: str
    authorized_picker: Optional[str] = None


class GatepassResponse(BaseModel):
    gatepass_id: str
    student_id: str
    qr_code_string: str  # Unique temporary QR string
    valid_until: str
    status: str  # 'requested', 'approved', 'rejected'
