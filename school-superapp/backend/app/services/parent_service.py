from app.schemas.parent import ParentAction, ParentDashboard


def build_parent_dashboard(parent_id: str) -> ParentDashboard:
    actions = [
        ParentAction(title="Fee payment", summary="Quarter fee due in 5 days", priority="high"),
        ParentAction(title="Gate pass", summary="Visitor pass approved for 3:20 PM", priority="medium"),
        ParentAction(title="Bus update", summary="Bus 12 is running 6 minutes late", priority="medium"),
    ]
    return ParentDashboard(
        parent_id=parent_id,
        ward_name="Aarav Mehta",
        fee_due=18500,
        bus_status="Bus 12 near Sector 18",
        actions=actions,
    )
