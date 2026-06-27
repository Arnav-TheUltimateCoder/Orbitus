from app.core.security import create_access_token
from app.schemas.auth import LoginRequest, LoginResponse


DEMO_USERS = {
    "student@school.test": ("student", "Aarav Mehta"),
    "parent@school.test": ("parent", "Mrs. Mehta"),
    "teacher@school.test": ("teacher", "Nisha Rao"),
    "admin@school.test": ("admin", "Greenfield Admin"),
    "management@school.test": ("management", "Campus Director"),
}


def authenticate_user(payload: LoginRequest) -> LoginResponse:
    role, display_name = DEMO_USERS.get(payload.email, ("student", "Demo Student"))
    token = create_access_token(subject=payload.email, role=role)
    return LoginResponse(
        access_token=token,
        token_type="bearer",
        role=role,
        display_name=display_name,
    )
