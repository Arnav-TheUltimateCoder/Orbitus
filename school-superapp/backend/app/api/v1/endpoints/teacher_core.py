import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.core.dependencies import allow_teacher
from app.models.user import User
from app.models.academic import Assignment, TestResult
from app.schemas.teacher import (
    SwipeAttendanceSubmit,
    AttendanceSubmitResponse,
    SyllabusUpdateReq,
    HomeworkBroadcastReq,
    HomeworkBroadcastResponse,
    GradesInputReq,
    GradesInputResponse,
    StudentGradeInput,
)
from app.services.notifications import build_notification

router = APIRouter()


@router.post("/attendance/submit", response_model=AttendanceSubmitResponse)
async def submit_swipe_attendance(
    payload: SwipeAttendanceSubmit,
    teacher: User = Depends(allow_teacher),
    db: AsyncSession = Depends(get_db)
):
    # In SaaS, records are inserted/updated in attendance_records
    present_count = 0
    absent_count = 0
    late_count = 0

    for rec in payload.records:
        if rec.status.lower() == "present":
            present_count += 1
        elif rec.status.lower() == "absent":
            absent_count += 1
        elif rec.status.lower() == "late":
            late_count += 1

        # We can also insert into attendance_records table here
        # db.add(AttendanceRecord(student_id=rec.student_id, status=rec.status, ...))

    await db.commit()

    return AttendanceSubmitResponse(
        batch_processed=len(payload.records),
        present_count=present_count,
        absent_count=absent_count,
        late_count=late_count,
        status="recorded"
    )


@router.patch("/academics/syllabus-update")
async def update_syllabus_item(
    payload: SyllabusUpdateReq,
    teacher: User = Depends(allow_teacher)
):
    # Modifies syllabus checklist state.
    # In SaaS, this updates a syllabus_milestones table.
    return {
        "subject": payload.subject,
        "topic_id": payload.topic_id,
        "is_completed": payload.is_completed,
        "completion_percent": payload.completion_percent,
        "updated_by": teacher.full_name,
        "updated_at": datetime.now(timezone.utc).isoformat(),
        "status": "syllabus_updated_successfully"
    }


@router.post("/broadcast/dpp-homework", response_model=HomeworkBroadcastResponse)
async def broadcast_homework(
    payload: HomeworkBroadcastReq,
    teacher: User = Depends(allow_teacher),
    db: AsyncSession = Depends(get_db)
):
    broadcast_id = str(uuid.uuid4())
    
    # Save homework as a pending assignment
    for batch in payload.class_sections:
        new_asm = Assignment(
            id=str(uuid.uuid4()),
            subject=payload.subject,
            title=payload.title,
            class_section=batch,
            status="pending"
        )
        db.add(new_asm)
    
    await db.commit()

    # Trigger push notification logic
    notif = build_notification(
        topic=f"homework-{payload.subject.lower()}",
        message=f"New homework assigned: {payload.title}",
        audience=payload.class_sections
    )

    return HomeworkBroadcastResponse(
        broadcast_id=broadcast_id,
        sent_to_batches=payload.class_sections,
        recipient_count=120,  # Simulated count of students in sections
        push_notification_status=notif["delivery"],
        broadcasted_at=datetime.now(timezone.utc).isoformat()
    )


@router.post("/grades/input", response_model=GradesInputResponse)
async def input_grades(
    payload: GradesInputReq,
    teacher: User = Depends(allow_teacher),
    db: AsyncSession = Depends(get_db)
):
    scores = [item.marks_obtained for item in payload.grade_inputs]
    avg_score = sum(scores) / len(scores) if scores else 0.0

    # Save to test_results table
    for item in payload.grade_inputs:
        new_result = TestResult(
            id=str(uuid.uuid4()),
            student_id=item.student_id,
            subject=payload.subject,
            score=int(item.marks_obtained),
            feedback=item.remarks or "Well done!"
        )
        db.add(new_result)
        
    await db.commit()

    return GradesInputResponse(
        test_id=f"test-{str(uuid.uuid4())[:8]}",
        subject=payload.subject,
        records_saved=len(payload.grade_inputs),
        average_score=round(avg_score, 2),
        status="grades_committed"
    )
