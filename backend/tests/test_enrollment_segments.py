from datetime import date
import unittest

from backend.core.enrollment import (
    aggregate_academic_summary,
    cancel_future_fees,
    enrollment_covers_date,
)


class EnrollmentSegmentTests(unittest.TestCase):
    def test_roster_excludes_withdrawn_student_after_effective_to(self):
        enrollment = {
            "effective_from": date(2026, 6, 1),
            "effective_to": date(2026, 9, 30),
        }
        self.assertTrue(enrollment_covers_date(enrollment, date(2026, 9, 30)))
        self.assertFalse(enrollment_covers_date(enrollment, date(2026, 10, 1)))

    def test_roster_includes_before_and_after_division_segments(self):
        before_transfer = {
            "effective_from": date(2026, 6, 1),
            "effective_to": date(2026, 9, 30),
        }
        after_transfer = {
            "effective_from": date(2026, 10, 1),
            "effective_to": None,
        }
        self.assertTrue(enrollment_covers_date(before_transfer, date(2026, 8, 1)))
        self.assertFalse(enrollment_covers_date(before_transfer, date(2026, 10, 1)))
        self.assertTrue(enrollment_covers_date(after_transfer, date(2026, 10, 1)))

    def test_academic_summary_aggregates_all_segments(self):
        segments = [
            {"section_id": "9-a", "effective_from": "2026-06-01", "effective_to": "2026-09-30"},
            {"section_id": "9-b", "effective_from": "2026-10-01", "effective_to": None},
        ]
        attendance = [
            {"status": "present"},
            {"status": "present"},
            {"status": "absent"},
            {"status": "late"},
        ]
        summary = aggregate_academic_summary(segments, attendance)
        self.assertEqual(len(summary["segments"]), 2)
        self.assertEqual(summary["attendance"], {"present": 2, "absent": 1, "late": 1})

    def test_future_fee_installments_are_cancelled_after_withdrawal(self):
        invoices = [
            {"id": "due-now", "due_date": "2026-10-10", "status": "unpaid"},
            {"id": "future", "due_date": "2026-11-10", "status": "unpaid"},
            {"id": "paid", "due_date": "2026-12-10", "status": "paid"},
        ]
        cancelled = cancel_future_fees(invoices, date(2026, 10, 15))
        self.assertEqual([invoice["id"] for invoice in cancelled], ["future"])


if __name__ == "__main__":
    unittest.main()
