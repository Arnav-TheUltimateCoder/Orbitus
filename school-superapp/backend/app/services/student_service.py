from app.schemas.student import StudentDashboard, StudentFeature


def build_student_dashboard(student_id: str) -> StudentDashboard:
    features = [
        StudentFeature(title="DPP and homework", summary="Two tasks due today", status="action"),
        StudentFeature(title="Test feedback", summary="Physics feedback published", status="new"),
        StudentFeature(title="Self storage", summary="4 notes saved offline", status="synced"),
        StudentFeature(title="Student council", summary="Voting opens Friday", status="open"),
    ]
    return StudentDashboard(
        student_id=student_id,
        student_name="Aarav Mehta",
        attendance_percent=94.6,
        pending_assignments=3,
        features=features,
    )
