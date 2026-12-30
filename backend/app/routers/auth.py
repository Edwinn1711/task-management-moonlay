from datetime import timedelta

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select

from app.config import settings
from app.dependencies import CurrentUser, SessionDep
from app.models import User
from app.schemas import ErrorResponse, LoginRequest, TokenResponse, UserOut
from app.security import create_access_token, hash_password, verify_password

router = APIRouter(
    prefix="/auth", tags=["Authentication"], responses={401: {"model": ErrorResponse}}
)

# Checked when the email is unknown, so both failures take equally long and
# response time does not reveal which emails exist.
_UNKNOWN_USER_HASH = hash_password("unknown-user")


@router.post("/login")
def login(body: LoginRequest, session: SessionDep) -> TokenResponse:
    user = session.scalar(select(User).where(User.email == body.email.lower()))
    password_hash = user.password_hash if user else _UNKNOWN_USER_HASH
    password_ok = verify_password(body.password, password_hash)
    if user is None or not password_ok:
        raise HTTPException(
            status.HTTP_401_UNAUTHORIZED, "Incorrect email or password"
        )

    lifetime = (
        timedelta(days=settings.jwt_remember_days)
        if body.remember_me
        else timedelta(minutes=settings.jwt_expire_minutes)
    )
    return TokenResponse(
        access_token=create_access_token(user.id, lifetime),
        expires_in=int(lifetime.total_seconds()),
        user=UserOut.model_validate(user),
    )


@router.get("/me", response_model=UserOut)
def read_current_user(current_user: CurrentUser) -> User:
    return current_user
