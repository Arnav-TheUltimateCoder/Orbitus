import sys
from dataclasses import dataclass


@dataclass
class CampusImpact:
    manual_followups_per_week: int
    minutes_per_followup: int
    automation_reduction: float
    admin_hourly_cost: float

    def weekly_hours_saved(self) -> float:
        saved_minutes = (
            self.manual_followups_per_week
            * self.minutes_per_followup
            * self.automation_reduction
        )
        return saved_minutes / 60

    def monthly_cost_saved(self) -> float:
        return self.weekly_hours_saved() * 4.33 * self.admin_hourly_cost


def risk_score(attendance_percent: float, grade_drop_percent: float, unread_notices: int) -> int:
    attendance_risk = max(0, 95 - attendance_percent) * 2
    grade_risk = grade_drop_percent * 1.6
    notice_risk = unread_notices * 4
    return round(min(100, attendance_risk + grade_risk + notice_risk))


def generate_feedback(marks: float, attendance: float) -> str:
    feedbacks = []
    if marks >= 90:
        feedbacks.append("Outstanding academic performance. Eligible for honors mentoring and student research projects.")
    elif marks >= 75:
        feedbacks.append("Consistent grades progress. Focus on active classroom discussions and laboratory works to reach top tier.")
    else:
        feedbacks.append("Critical attention required. Remedial recovery worksheets and peer-assisted study sessions recommended.")
        
    if attendance < 85:
        feedbacks.append("Warning: Attendance falls below the minimum required 85% threshold. Risk of academic penalty holds.")
    elif attendance >= 95:
        feedbacks.append("Impeccable attendance standing. Excellent consistency in school hour punctuality.")
        
    return " | ".join(feedbacks)


def main() -> None:
    # Default values
    att = 91.8
    grade_drop = 7.5
    notices = 3
    marks = 85.0

    # Parse arguments if available
    if len(sys.argv) >= 4:
        try:
            att = float(sys.argv[1])
            grade_drop = float(sys.argv[2])
            notices = int(sys.argv[3])
        except ValueError:
            pass  # Fall back to default on parse error
            
    if len(sys.argv) >= 5:
        try:
            marks = float(sys.argv[4])
        except ValueError:
            pass

    impact = CampusImpact(
        manual_followups_per_week=42,
        minutes_per_followup=12,
        automation_reduction=0.472,
        admin_hourly_cost=450,
    )
    score = risk_score(attendance_percent=att, grade_drop_percent=grade_drop, unread_notices=notices)
    feedback_txt = generate_feedback(marks=marks, attendance=att)

    print("Campus Pulse Autopilot impact report")
    print(f"Weekly admin hours saved: {impact.weekly_hours_saved():.1f}")
    print(f"Monthly cost saved: Rs. {impact.monthly_cost_saved():,.0f}")
    print(f"Student risk score: {score}/100")
    print(f"Feedback: {feedback_txt}")


if __name__ == "__main__":
    main()
