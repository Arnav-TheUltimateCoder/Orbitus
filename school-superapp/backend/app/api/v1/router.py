from fastapi import APIRouter
from app.api.v1.endpoints import (
    auth_split,
    student_features,
    parent_portal,
    teacher_core,
    admin_mgmt,
)


api_router = APIRouter()
api_router.include_router(auth_split.router, prefix="/auth", tags=["auth"])
api_router.include_router(student_features.router, prefix="/student", tags=["student"])
api_router.include_router(parent_portal.router, prefix="/parent", tags=["parent"])
api_router.include_router(teacher_core.router, prefix="/teacher", tags=["teacher"])
api_router.include_router(admin_mgmt.router, prefix="/admin", tags=["admin"])

