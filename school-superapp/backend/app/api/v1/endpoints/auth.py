from fastapi import APIRouter
from app.schemas.auth import LoginRequest, LoginResponse
from app.services.auth_service import authenticate_user


router = APIRouter()


@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest) -> LoginResponse:
    return authenticate_user(payload)
