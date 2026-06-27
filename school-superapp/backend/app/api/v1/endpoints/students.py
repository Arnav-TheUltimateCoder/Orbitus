from fastapi import APIRouter
from app.schemas.student import StudentDashboard
from app.services.student_service import build_student_dashboard


router = APIRouter()


@router.get("/{student_id}/dashboard", response_model=StudentDashboard)
def get_student_dashboard(student_id: str) -> StudentDashboard:
    return build_student_dashboard(student_id)
