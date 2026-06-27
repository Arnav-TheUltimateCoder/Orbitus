from fastapi import APIRouter
from app.schemas.parent import ParentDashboard
from app.services.parent_service import build_parent_dashboard


router = APIRouter()


@router.get("/{parent_id}/dashboard", response_model=ParentDashboard)
def get_parent_dashboard(parent_id: str) -> ParentDashboard:
    return build_parent_dashboard(parent_id)
