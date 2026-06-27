from fastapi import APIRouter
from app.schemas.teacher import AttendanceRequest, TeacherDashboard
from app.services.teacher_service import build_teacher_dashboard, record_attendance


router = APIRouter()


@router.get("/{teacher_id}/dashboard", response_model=TeacherDashboard)
def get_teacher_dashboard(teacher_id: str) -> TeacherDashboard:
    return build_teacher_dashboard(teacher_id)


@router.post("/{teacher_id}/attendance")
def post_attendance(teacher_id: str, payload: AttendanceRequest) -> dict:
    return record_attendance(teacher_id, payload)
