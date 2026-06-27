from pydantic import BaseModel
from typing import Optional, List


class StudentFeature(BaseModel):
    title: str
    summary: str
    status: str


class StudentDashboard(BaseModel):
    student_id: str
    student_name: str
    attendance_percent: float
    pending_assignments: int
    features: List[StudentFeature]


# SaaS-Level Bento Grid Widget Config
class BentoWidget(BaseModel):
    id: str
    type: str
    title: str
    col_span: int
    row_span: int
    content: dict


# Timetable Entry Response
class TimetableWidget(BaseModel):
    period: int
    subject: str
    teacher_name: str
    time: str


# Macro Reminders
class MacroReminder(BaseModel):
    id: str
    title: str
    category: str  # e.g., 'academic', 'library', 'conveyance', 'health'
    message: str
    due_date: Optional[str] = None


# Main SaaS Student Dashboard Response
class StudentDashboardResponse(BaseModel):
    student_id: str
    student_name: str
    attendance_percent: float
    pending_assignments_count: int
    bento_config: List[BentoWidget]
    timetable: List[TimetableWidget]
    reminders: List[MacroReminder]


# Syllabus Completion Tracker
class SyllabusItem(BaseModel):
    topic_id: str
    subject: str
    topic_name: str
    completion_percent: float
    last_updated: str
    is_completed: bool


class SyllabusTrackerResponse(BaseModel):
    student_id: str
    overall_completion_percent: float
    syllabus: List[SyllabusItem]


# DPP and Assignment Logs
class AssignmentLog(BaseModel):
    assignment_id: str
    title: str
    subject: str
    type: str  # e.g., 'DPP', 'Project', 'Homework'
    status: str  # e.g., 'pending', 'submitted', 'graded'
    deadline: str
    max_marks: int
    obtained_marks: Optional[int] = None


class AssignmentLogsResponse(BaseModel):
    student_id: str
    assignments: List[AssignmentLog]


# Storage Locker Schemas
class StorageUploadResponse(BaseModel):
    file_id: str
    file_name: str
    bucket_path: str
    cdn_url: str
    uploaded_at: str
    status: str


# Privacy Configuration
class PrivacyRuleConfig(BaseModel):
    show_mobile_to_peers: bool
    show_email_to_peers: bool
    show_address_to_peers: bool
    show_achievements_to_peers: bool


class PrivacyRuleResponse(BaseModel):
    student_id: str
    privacy_settings: PrivacyRuleConfig
    status: str
