import uuid
from collections.abc import Sequence

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select

from app.dependencies import SessionDep, get_current_user
from app.models import User
from app.schemas import ErrorResponse, UserOut

router = APIRouter(
    prefix="/users",
    tags=["Users"],
    dependencies=[Depends(get_current_user)],
    responses={401: {"model": ErrorResponse}},
)


@router.get("", response_model=list[UserOut])
def list_users(session: SessionDep) -> Sequence[User]:
    """All users, sorted by name. Used to fill the assignee dropdown."""
    return session.scalars(select(User).order_by(User.name, User.id)).all()


@router.get(
    "/{user_id}", response_model=UserOut, responses={404: {"model": ErrorResponse}}
)
def read_user(user_id: uuid.UUID, session: SessionDep) -> User:
    user = session.get(User, user_id)
    if user is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "User not found")
    return user
