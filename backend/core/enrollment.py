from datetime import date
from typing import Iterable, Mapping


def enrollment_covers_date(enrollment: Mapping, target_date: date) -> bool:
    effective_from = enrollment["effective_from"]
    effective_to = enrollment.get("effective_to")
    if isinstance(effective_from, str):
        effective_from = date.fromisoformat(effective_from)
    if isinstance(effective_to, str):
        effective_to = date.fromisoformat(effective_to)
    return effective_from <= target_date and (effective_to is None or effective_to >= target_date)


def aggregate_academic_summary(
    segments: Iterable[Mapping],
    attendance_records: Iterable[Mapping],
) -> dict:
    segment_list = list(segments)
    attendance_list = list(attendance_records)
    return {
        "segments": segment_list,
        "attendance": {
            "present": sum(record["status"] == "present" for record in attendance_list),
            "absent": sum(record["status"] == "absent" for record in attendance_list),
            "late": sum(record["status"] == "late" for record in attendance_list),
        },
    }


def cancel_future_fees(invoices: Iterable[Mapping], leaving_date: date) -> list[Mapping]:
    cancelled = []
    for invoice in invoices:
        due_date = invoice.get("due_date")
        if isinstance(due_date, str):
            due_date = date.fromisoformat(due_date)
        if (
            due_date
            and due_date > leaving_date
            and invoice.get("status") in ("unpaid", "partial", "overdue")
        ):
            cancelled.append({**invoice, "status": "cancelled"})
    return cancelled
