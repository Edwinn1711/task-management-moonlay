from datetime import timedelta

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.config import settings
from app.dependencies import CurrentUser, SessionDep
from app.models import User
from app.rate_limit import login_limiter
from app.schemas import (
    ErrorResponse,
    LoginRequest,
    RegisterRequest,
    TokenResponse,
    UserOut,
)
from app.security import create_access_token, hash_password, verify_password

router = APIRouter(prefix="/auth", tags=["Authentication"])

UNAUTHORIZED = {401: {"model": ErrorResponse}}

# Checked when the email is unknown, so both failures take equally long and
# response time does not reveal which emails exist.
_UNKNOWN_USER_HASH = hash_password("unknown-user")


def _token_response(user: User, lifetime: timedelta) -> TokenResponse:
    return TokenResponse(
        access_token=create_access_token(user.id, lifetime),
        expires_in=int(lifetime.total_seconds()),
        user=UserOut.model_validate(user),
    )


@router.post(
    "/register",
    status_code=status.HTTP_201_CREATED,
    responses={409: {"model": ErrorResponse}},
)
def register(body: RegisterRequest, session: SessionDep) -> TokenResponse:
    """Create an account and sign in to it."""
    user = User(
        name=body.name,
        email=body.email.lower(),
        password_hash=hash_password(body.password),
    )
    session.add(user)
    try:
        session.commit()
    except IntegrityError:
        # The unique constraint decides, so two sign-ups at the same moment are safe.
        raise HTTPException(
            status.HTTP_409_CONFLICT, "An account with this email already exists"
        ) from None
    return _token_response(user, timedelta(minutes=settings.jwt_expire_minutes))


@router.post(
    "/login",
    responses={
        **UNAUTHORIZED,
        429: {"model": ErrorResponse, "description": "Too many failed attempts"},
    },
)
def login(body: LoginRequest, session: SessionDep) -> TokenResponse:
    email = body.email.lower()
    # Counted before the password is checked, so simultaneous attempts can't slip through.
    login_limiter.check(email)
    user = session.scalar(select(User).where(User.email == email))
    password_hash = user.password_hash if user else _UNKNOWN_USER_HASH
    password_ok = verify_password(body.password, password_hash)
    if user is None or not password_ok:
        raise HTTPException(
            status.HTTP_401_UNAUTHORIZED, "Incorrect email or password"
        )
    login_limiter.reset(email)

    lifetime = (
        timedelta(days=settings.jwt_remember_days)
        if body.remember_me
        else timedelta(minutes=settings.jwt_expire_minutes)
    )
    return _token_response(user, lifetime)


@router.get("/me", response_model=UserOut, responses=UNAUTHORIZED)
def read_current_user(current_user: CurrentUser) -> User:
    return current_user
