from app.schemas.teacher import AttendanceRequest, TeacherDashboard, TeacherTask


def build_teacher_dashboard(teacher_id: str) -> TeacherDashboard:
    tasks = [
        TeacherTask(title="One tap attendance", count=2, status="pending"),
        TeacherTask(title="DPP broadcaster", count=1, status="draft"),
        TeacherTask(title="Leave approvals", count=4, status="review"),
        TeacherTask(title="Feedback zone", count=7, status="new"),
    ]
    return TeacherDashboard(
        teacher_id=teacher_id,
        teacher_name="Nisha Rao",
        todays_classes=5,
        tasks=tasks,
    )


def record_attendance(teacher_id: str, payload: AttendanceRequest) -> dict:
    return {
        "teacher_id": teacher_id,
        "class_section": payload.class_section,
        "present": len(payload.present_student_ids),
        "absent": len(payload.absent_student_ids),
        "status": "recorded",
    }
