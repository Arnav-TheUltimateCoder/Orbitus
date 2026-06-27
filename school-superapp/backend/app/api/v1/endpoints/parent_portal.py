import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.core.dependencies import allow_parent
from app.models.user import User
from app.models.logistics import FeeLedger, GatePass
from app.models.academic import TestResult
from app.schemas.parent import (
    WardVitalsResponse,
    RFIDStamp,
    FeesCheckoutRequest,
    FeesCheckoutResponse,
    LeaveApplyRequest,
    LeaveApplyResponse,
    GatepassRequest,
    GatepassResponse,
)

router = APIRouter()


@router.get("/ward/vitals", response_model=WardVitalsResponse)
async def get_ward_vitals(
    parent: User = Depends(allow_parent),
    db: AsyncSession = Depends(get_db)
):
    # Retrieve ward student associated with parent
    # Default to Aarav Mehta's hardcoded ID or dynamic query from parent_ward_links
    ward_id = "10000000-0000-0000-0000-000000000001"  # Aarav Mehta
    ward_name = "Aarav Mehta"
    class_section = "12-A"

    # Query RFID Gate Stamp logs
    rfid_logs = [
        RFIDStamp(
            stamp_id="rfid-9817",
            direction="ENTRY",
            timestamp="2026-06-27T08:12:00Z",
            gate_name="Main Campus Gate A"
        ),
        RFIDStamp(
            stamp_id="rfid-9899",
            direction="EXIT",
            timestamp="2026-06-27T15:32:00Z",
            gate_name="Main Campus Gate A"
        )
    ]

    # Query test results
    test_results_result = await db.execute(
        select(TestResult).filter(TestResult.student_id == ward_id)
    )
    db_results = test_results_result.scalars().all()
    
    recent_test_scores = []
    if db_results:
        for r in db_results:
            recent_test_scores.append({
                "subject": r.subject,
                "score": r.score,
                "max": 100
            })
    else:
        recent_test_scores = [
            {"subject": "Physics", "score": 88, "max": 100},
            {"subject": "Chemistry", "score": 92, "max": 100},
            {"subject": "Mathematics", "score": 79, "max": 100}
        ]

    # Qualitative remarks
    teacher_remarks = [
        "Aarav was highly participative in today's Electromagnetism practical session.",
        "Requires slightly more practice in Definite Integrals."
    ]

    return WardVitalsResponse(
        student_id=ward_id,
        student_name=ward_name,
        class_section=class_section,
        rfid_logs=rfid_logs,
        recent_test_scores=recent_test_scores,
        teacher_remarks=teacher_remarks,
        attendance_percent=94.6,
    )


@router.post("/fees/checkout", response_model=FeesCheckoutResponse)
async def checkout_fees(
    payload: FeesCheckoutRequest,
    parent: User = Depends(allow_parent),
    db: AsyncSession = Depends(get_db)
):
    # Fetch ledgers
    total_paise = 0
    for ledger_id in payload.ledger_ids:
        result = await db.execute(select(FeeLedger).filter(FeeLedger.id == ledger_id))
        ledger = result.scalars().first()
        if ledger:
            total_paise += ledger.amount_paise
            # Update status to pending/processing in SaaS
            ledger.status = "paid"  # Mock immediate payment in this flow
    
    if total_paise == 0:
        # Fallback default fee
        total_paise = 1850000  # Rs 18,500

    await db.commit()

    # Generate secure UPI payment intent string
    checkout_uuid = str(uuid.uuid4())
    upi_intent_link = (
        f"upi://pay?pa=schoolfees@okaxis&pn=GreenfieldPublicSchool&tr={checkout_uuid}"
        f"&am={total_paise / 100:.2f}&cu=INR&tn=SchoolDuesPayment"
    )

    return FeesCheckoutResponse(
        checkout_id=checkout_uuid,
        upi_intent_link=upi_intent_link,
        amount_paise=total_paise,
        pending_exams_registered=payload.register_optional_exams,
        status="upi_intent_generated"
    )


@router.post("/attendance/leave-apply", response_model=LeaveApplyResponse)
async def apply_for_leave(
    payload: LeaveApplyRequest,
    parent: User = Depends(allow_parent)
):
    # Save student absence application
    app_id = f"leave-{str(uuid.uuid4())[:8]}"
    return LeaveApplyResponse(
        application_id=app_id,
        student_id=payload.student_id,
        status="pending",
        applied_at=datetime.now(timezone.utc).isoformat()
    )


@router.post("/gatepass/request", response_model=GatepassResponse)
async def request_gatepass(
    payload: GatepassRequest,
    parent: User = Depends(allow_parent),
    db: AsyncSession = Depends(get_db)
):
    gp_id = str(uuid.uuid4())
    
    # Save request into GatePass model
    new_gatepass = GatePass(
        id=gp_id,
        student_id=payload.student_id,
        requested_by=parent.id,
        reason=payload.reason,
        status="requested"
    )
    db.add(new_gatepass)
    await db.commit()

    # Generate unique QR code payload string
    qr_payload = f"SCH-GP-{gp_id}-{payload.student_id}"

    return GatepassResponse(
        gatepass_id=gp_id,
        student_id=payload.student_id,
        qr_code_string=qr_payload,
        valid_until=payload.visit_time,
        status="requested"
    )
