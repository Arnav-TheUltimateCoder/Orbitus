from app.schemas.admin import AdminDashboard, AdminMetric


def build_admin_dashboard(admin_id: str) -> AdminDashboard:
    metrics = [
        AdminMetric(label="Fee collection", value="82.4%", trend="up"),
        AdminMetric(label="Conveyance incidents", value="3", trend="down"),
        AdminMetric(label="Teacher leave load", value="11", trend="stable"),
        AdminMetric(label="Monthly tracker completion", value="76%", trend="up"),
    ]
    return AdminDashboard(admin_id=admin_id, school_name="Greenfield Public School", metrics=metrics)
