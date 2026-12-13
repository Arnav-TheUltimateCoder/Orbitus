import re
from datetime import time
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator


ALLOWED_ROLES = {
    "principal",
    "vp",
    "hm",
    "coordinator",
    "receptionist",
    "school_manager",
    "admin",
    "teacher",
    "accountant",
}


class WingPolicy(BaseModel):
    model_config = ConfigDict(extra="forbid")

    wing_id: str = Field(min_length=1, max_length=64)
    name: str = Field(min_length=1, max_length=100)
    grades: list[str] = Field(min_length=1)
    head_role: Literal["principal", "vp", "hm"]
    shift_start: time
    shift_end: time
    period_duration_mins: int = Field(gt=0, le=180)
    attendance_seal_deadline: time
    checkin_cutoff_mins: int = Field(ge=0, le=360)

    @model_validator(mode="after")
    def validate_shift(self):
        if self.shift_end <= self.shift_start:
            raise ValueError("shift_end must be after shift_start")
        return self


class TenantPolicy(BaseModel):
    model_config = ConfigDict(extra="forbid")

    wings: list[WingPolicy] = Field(default_factory=list)
    rollover_time: time = time(5, 0)
    authority_rules: dict[str, list[str]] = Field(default_factory=lambda: {
        "can_log_morning_absence": ["principal", "vp", "hm", "coordinator", "receptionist"],
        "can_approve_leave": ["principal", "vp", "hm"],
        "can_assign_substitutes": ["principal", "vp", "hm", "coordinator"],
        "can_unlock_sealed_register": ["principal", "vp"],
        "can_issue_tc": ["principal", "school_manager", "admin"],
    })
    substitution_rules: dict[str, str] = Field(default_factory=lambda: {
        "mode": "manual_free_list",
        "payroll_proxy_mode": "count_only",
    })
    custom_schemas: dict[str, Any] = Field(default_factory=dict)

    @model_validator(mode="after")
    def validate_tenant_policy(self):
        seen_wing_ids: set[str] = set()
        seen_grades: set[str] = set()
        for wing in self.wings:
            if wing.wing_id in seen_wing_ids:
                raise ValueError(f"duplicate wing_id: {wing.wing_id}")
            seen_wing_ids.add(wing.wing_id)
            for grade in wing.grades:
                normalized = grade.strip().casefold()
                if not normalized:
                    raise ValueError("wing grade cannot be empty")
                if normalized in seen_grades:
                    raise ValueError(f"grade belongs to more than one wing: {grade}")
                seen_grades.add(normalized)

        invalid_roles = {
            role
            for roles in self.authority_rules.values()
            for role in roles
            if role not in ALLOWED_ROLES
        }
        if invalid_roles:
            raise ValueError(f"invalid authority role(s): {', '.join(sorted(invalid_roles))}")
        if self.substitution_rules.get("mode") != "manual_free_list":
            raise ValueError("substitution mode must be manual_free_list")
        if self.substitution_rules.get("payroll_proxy_mode") not in {
            "count_only",
            "per_lecture_allowance",
        }:
            raise ValueError("payroll_proxy_mode must be count_only or per_lecture_allowance")
        return self


def interpret_policy_description(description: str) -> TenantPolicy:
    """Parse common school-policy phrasing; unsupported details stay at safe defaults."""
    if not description.strip():
        raise ValueError("description is required")

    lowered = description.casefold()
    start = end = None
    shift_match = re.search(
        r"\b(\d{1,2}:\d{2})\s*(?:to|until|[-–])\s*(\d{1,2}:\d{2})\b",
        description,
        re.IGNORECASE,
    )
    if shift_match:
        start = time.fromisoformat(shift_match.group(1))
        end = time.fromisoformat(shift_match.group(2))

    duration_match = re.search(r"\b(\d{1,3})\s*(?:minutes?|mins?)\b", lowered)
    duration = int(duration_match.group(1)) if duration_match else 45

    grade_matches = re.findall(
        r"\b(?:pre[- ]primary|nursery|kindergarten|kg|grade\s*\d{1,2}|class\s*\d{1,2})\b",
        lowered,
    )
    grades = list(dict.fromkeys(re.sub(r"\s+", " ", grade.strip()) for grade in grade_matches))
    if not grades:
        # A compact range like "grades 1-10" is common in school policy descriptions.
        range_match = re.search(r"\b(?:grades?|classes?)\s*(\d{1,2})\s*[-–]\s*(\d{1,2})\b", lowered)
        if range_match:
            first, last = map(int, range_match.groups())
            if first > last:
                raise ValueError("grade range must be ascending")
            grades = [f"grade {grade}" for grade in range(first, last + 1)]
    if not grades:
        raise ValueError("include at least one grade or a grade range so the wing can be validated")

    head_role = "hm" if "headmaster" in lowered or re.search(r"\bhm\b", lowered) else (
        "vp" if "vice principal" in lowered or re.search(r"\bvp\b", lowered) else "principal"
    )
    attendance_deadline = time(16, 0)
    deadline_match = re.search(r"(?:attendance|register).{0,30}?\bby\s+(\d{1,2}:\d{2})", lowered)
    if deadline_match:
        attendance_deadline = time.fromisoformat(deadline_match.group(1))
    rollover_match = re.search(r"\brollover\b.{0,20}?\b(\d{1,2}:\d{2})", lowered)
    rollover = time.fromisoformat(rollover_match.group(1)) if rollover_match else time(5, 0)
    cutoff_match = re.search(r"\bcheck[- ]?in cutoff\b.{0,25}?\b(\d{1,3})\s*minutes?", lowered)
    cutoff = int(cutoff_match.group(1)) if cutoff_match else 15

    return TenantPolicy(
        wings=[WingPolicy(
            wing_id="main",
            name="Main Wing",
            grades=grades,
            head_role=head_role,
            shift_start=start or time(8, 0),
            shift_end=end or time(15, 0),
            period_duration_mins=duration,
            attendance_seal_deadline=attendance_deadline,
            checkin_cutoff_mins=cutoff,
        )],
        rollover_time=rollover,
    )
