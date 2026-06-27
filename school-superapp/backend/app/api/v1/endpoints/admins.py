from fastapi import APIRouter
from app.schemas.admin import AdminDashboard
from app.services.admin_service import build_admin_dashboard


router = APIRouter()


@router.get("/{admin_id}/dashboard", response_model=AdminDashboard)
def get_admin_dashboard(admin_id: str) -> AdminDashboard:
    return build_admin_dashboard(admin_id)
