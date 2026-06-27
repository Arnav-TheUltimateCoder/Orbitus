from pydantic import BaseModel
from typing import List, Optional, Dict


class AttendanceRequest(BaseModel):
    class_section: str
    present_student_ids: List[str]
    absent_student_ids: List[str]


class TeacherTask(BaseModel):
    title: str
    count: int
    status: str


class TeacherDashboard(BaseModel):
    teacher_id: str
    teacher_name: str
    todays_classes: int
    tasks: List[TeacherTask]


# One-tap Attendance Swipe Submission Schema
class SwipeAttendanceRecord(BaseModel):
    student_id: str
    status: str  # 'present', 'absent', 'late'


class SwipeAttendanceSubmit(BaseModel):
    class_section: str
    class_date: str
    records: List[SwipeAttendanceRecord]


class AttendanceSubmitResponse(BaseModel):
    batch_processed: int
    present_count: int
    absent_count: int
    late_count: int
    status: str


# Syllabus Checklist Update Schema
class SyllabusUpdateReq(BaseModel):
    subject: str
    topic_id: str
    is_completed: bool
    completion_percent: float


# Homework & DPP Broadcast Schema
class HomeworkBroadcastReq(BaseModel):
    class_sections: List[str]
    subject: str
    title: str
    body: str
    attachment_url: Optional[str] = None
    deadline: str


class HomeworkBroadcastResponse(BaseModel):
    broadcast_id: str
    sent_to_batches: List[str]
    recipient_count: int
    push_notification_status: str
    broadcasted_at: str


# Test Detail Editor / Grades Input Schema
class StudentGradeInput(BaseModel):
    student_id: str
    marks_obtained: float
    remarks: Optional[str] = None


class GradesInputReq(BaseModel):
    test_title: str
    subject: str
    max_marks: float
    grade_inputs: List[StudentGradeInput]


class GradesInputResponse(BaseModel):
    test_id: str
    subject: str
    records_saved: int
    average_score: float
    status: str
