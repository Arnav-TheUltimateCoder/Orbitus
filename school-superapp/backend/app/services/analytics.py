def monthly_tracker_summary(attendance_percent: float, fee_collection_percent: float) -> dict:
    risk = "low"
    if attendance_percent < 85 or fee_collection_percent < 70:
        risk = "high"
    elif attendance_percent < 92 or fee_collection_percent < 82:
        risk = "medium"

    return {
        "attendance_percent": attendance_percent,
        "fee_collection_percent": fee_collection_percent,
        "institution_risk": risk,
    }
