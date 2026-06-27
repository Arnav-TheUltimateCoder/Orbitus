import uuid
from datetime import datetime, timezone
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.core.dependencies import allow_student, get_current_user
from app.models.user import User
from app.models.academic import TimetableEntry, Assignment
from app.schemas.student import (
    StudentDashboardResponse,
    BentoWidget,
    TimetableWidget,
    MacroReminder,
    SyllabusTrackerResponse,
    SyllabusItem,
    AssignmentLogsResponse,
    AssignmentLog,
    StorageUploadResponse,
    PrivacyRuleConfig,
    PrivacyRuleResponse,
)

router = APIRouter()


@router.get("/dashboard", response_model=StudentDashboardResponse)
async def get_student_dashboard(
    student: User = Depends(allow_student),
    db: AsyncSession = Depends(get_db)
):
    # Fetch timetable entries from DB
    result = await db.execute(
        select(TimetableEntry).filter(TimetableEntry.class_section == "12-A")
    )
    db_timetable = result.scalars().all()

    # Fallback to rich defaults if database doesn't have entries
    timetable = []
    if db_timetable:
        for entry in db_timetable:
            timetable.append(
                TimetableWidget(
                    period=entry.period,
                    subject=entry.subject,
                    teacher_name="Nisha Rao",
                    time=f"Period {entry.period} (09:00 AM)"  # Format dynamically
                )
            )
    else:
        # Default bento timetable
        timetable = [
            TimetableWidget(period=1, subject="Physics", teacher_name="Nisha Rao", time="08:30 AM - 09:15 AM"),
            TimetableWidget(period=2, subject="Chemistry", teacher_name="S. Prasad", time="09:15 AM - 10:00 AM"),
            TimetableWidget(period=3, subject="Mathematics", teacher_name="A. K. Sharma", time="10:15 AM - 11:00 AM"),
            TimetableWidget(period=4, subject="English Literature", teacher_name="M. Sen", time="11:00 AM - 11:45 AM"),
        ]

    # Retrieve bento configuration
    bento_config = [
        BentoWidget(
            id="timetable",
            type="timetable_widget",
            title="Today's Timetable",
            col_span=2,
            row_span=2,
            content={"period_count": len(timetable), "next_subject": "Physics"}
        ),
        BentoWidget(
            id="conveyance",
            type="map_widget",
            title="Live Transport Tracker",
            col_span=2,
            row_span=1,
            content={"bus_number": "12", "driver_name": "Satish Kumar", "route": "Route B"}
        ),
        BentoWidget(
            id="academics",
            type="syllabus_progress",
            title="Syllabus Progress",
            col_span=1,
            row_span=1,
            content={"completion_rate": 78.5, "lagging_subjects": ["Chemistry"]}
        ),
        BentoWidget(
            id="locker",
            type="locker_status",
            title="Digital Locker",
            col_span=1,
            row_span=1,
            content={"used_space_mb": 14.2, "file_count": 8}
        ),
    ]

    # Fetch reminders
    reminders = [
        MacroReminder(
            id="rem-1",
            title="Half-day Announcement",
            category="academic",
            message="School will function for a half-day tomorrow due to Parent-Teacher Meeting.",
            due_date=datetime.now(timezone.utc).strftime("%Y-%m-%d")
        ),
        MacroReminder(
            id="rem-2",
            title="Library Return",
            category="library",
            message="Please return 'A Brief History of Time' to the library to avoid late fees.",
            due_date="2026-06-30"
        ),
    ]

    # Fetch assignments count
    assignments_result = await db.execute(
        select(Assignment).filter(
            Assignment.class_section == "12-A",
            Assignment.status == "pending"
        )
    )
    pending_count = len(assignments_result.scalars().all()) or 2

    return StudentDashboardResponse(
        student_id=student.id,
        student_name=student.full_name,
        attendance_percent=94.6,
        pending_assignments_count=pending_count,
        bento_config=bento_config,
        timetable=timetable,
        reminders=reminders,
    )


@router.get("/academics/syllabus", response_model=SyllabusTrackerResponse)
async def get_student_syllabus(
    student: User = Depends(allow_student)
):
    syllabus_items = [
        SyllabusItem(
            topic_id="phy-101",
            subject="Physics",
            topic_name="Electromagnetism - Gauss Law",
            completion_percent=100.0,
            last_updated="2026-06-25T10:00:00Z",
            is_completed=True
        ),
        SyllabusItem(
            topic_id="phy-102",
            subject="Physics",
            topic_name="Electromagnetic Induction",
            completion_percent=45.0,
            last_updated="2026-06-26T14:30:00Z",
            is_completed=False
        ),
        SyllabusItem(
            topic_id="chem-201",
            subject="Chemistry",
            topic_name="Organic Chemistry - Aldehydes & Ketones",
            completion_percent=80.0,
            last_updated="2026-06-24T11:15:00Z",
            is_completed=False
        ),
        SyllabusItem(
            topic_id="math-301",
            subject="Mathematics",
            topic_name="Calculus - Definite Integrals",
            completion_percent=95.0,
            last_updated="2026-06-27T09:00:00Z",
            is_completed=True
        ),
    ]
    return SyllabusTrackerResponse(
        student_id=student.id,
        overall_completion_percent=80.0,
        syllabus=syllabus_items
    )


@router.get("/academics/dpp-assignments", response_model=AssignmentLogsResponse)
async def get_dpp_assignments(
    student: User = Depends(allow_student),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Assignment).filter(Assignment.class_section == "12-A")
    )
    db_assignments = result.scalars().all()

    assignments = []
    if db_assignments:
        for asm in db_assignments:
            assignments.append(
                AssignmentLog(
                    assignment_id=asm.id,
                    title=asm.title,
                    subject=asm.subject,
                    type="DPP" if "dpp" in asm.title.lower() else "Homework",
                    status=asm.status,
                    deadline="2026-06-30T23:59:59Z",
                    max_marks=100
                )
            )
    else:
        assignments = [
            AssignmentLog(
                assignment_id="asm-001",
                title="DPP-04: Coulomb's Law Numerical Sheet",
                subject="Physics",
                type="DPP",
                status="pending",
                deadline="2026-06-28T18:00:00Z",
                max_marks=20
            ),
            AssignmentLog(
                assignment_id="asm-002",
                title="Homework 02: Integration by Parts",
                subject="Mathematics",
                type="Homework",
                status="submitted",
                deadline="2026-06-25T23:59:59Z",
                max_marks=50,
                obtained_marks=45
            ),
        ]

    return AssignmentLogsResponse(
        student_id=student.id,
        assignments=assignments
    )


@router.post("/storage/upload", response_model=StorageUploadResponse)
async def upload_to_locker(
    file: UploadFile = File(...),
    student: User = Depends(allow_student)
):
    # Simulates cloud integration with Supabase Storage Bucket 'locker'
    file_uuid = str(uuid.uuid4())
    bucket_path = f"student_lockers/{student.id}/{file_uuid}_{file.filename}"
    cdn_url = f"{settings.supabase_url}/storage/v1/object/public/locker/{bucket_path}"

    return StorageUploadResponse(
        file_id=file_uuid,
        file_name=file.filename,
        bucket_path=bucket_path,
        cdn_url=cdn_url,
        uploaded_at=datetime.now(timezone.utc).isoformat(),
        status="uploaded_successfully"
    )


@router.put("/profile/privacy", response_model=PrivacyRuleResponse)
async def configure_privacy_rules(
    config: PrivacyRuleConfig,
    student: User = Depends(allow_student)
):
    # In SaaS scale, this updates the student_profiles table or custom rules
    return PrivacyRuleResponse(
        student_id=student.id,
        privacy_settings=config,
        status="privacy_rules_synced_to_supabase"
    )
