from pydantic import BaseModel
from typing import List, Optional, Dict


class AdminMetric(BaseModel):
    label: str
    value: str
    trend: str


class AdminDashboard(BaseModel):
    admin_id: str
    school_name: str
    metrics: List[AdminMetric]


# Monthly Trackers Analytics Schema
class BatchAttendanceMetric(BaseModel):
    class_section: str
    attendance_percent: float


class SubjectSyllabusLag(BaseModel):
    subject: str
    completed_topics: int
    lag_count: int


class FinancialCollections(BaseModel):
    current_month_paise: int
    target_paise: int
    collection_rate_percent: float


class MonthlyTrackersResponse(BaseModel):
    financials: FinancialCollections
    attendance: List[BatchAttendanceMetric]
    syllabus_lag: List[SubjectSyllabusLag]
    overall_status: str


# Conveyance / Transport Route Settings Schema
class ConveySettingsRequest(BaseModel):
    route_id: str
    bus_number: str
    conductor_name: str
    driver_phone: str
    conductor_phone: str
    route_stops: List[str]
    departure_time: str


# Staff / Teacher Profile and Substitution Schema
class SubstitutionMap(BaseModel):
    day: str
    period: int
    subject: str
    class_section: str
    original_teacher_id: str
    substitute_teacher_id: str


class StaffManageRequest(BaseModel):
    teacher_id: str
    structural_rank: str
    timetable_adjustments: Optional[List[dict]] = None  # e.g. [{'day': 'Monday', 'period': 1, 'subject': 'Maths'}]
    substitution_maps: Optional[List[SubstitutionMap]] = None
