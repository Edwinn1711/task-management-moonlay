import uuid
from datetime import date
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.exceptions import RequestValidationError
from sqlalchemy.orm import Session

from app.dependencies import SessionDep, get_current_user
from app.models import Task, TaskStatus, User
from app.schemas import (
    ErrorResponse,
    TaskInput,
    TaskOut,
    TaskPage,
    TaskStatusInput,
    Text,
)
from app.services.tasks import TaskSort, find_tasks

router = APIRouter(
    prefix="/tasks",
    tags=["Tasks"],
    dependencies=[Depends(get_current_user)],
    responses={401: {"model": ErrorResponse}},
)


def get_task(task_id: uuid.UUID, session: SessionDep) -> Task:
    task = session.get(Task, task_id)
    if task is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Task not found")
    return task


TaskDep = Annotated[Task, Depends(get_task)]
NOT_FOUND = {404: {"model": ErrorResponse}}


def _require_assignee(session: Session, assignee_id: uuid.UUID) -> None:
    if session.get(User, assignee_id) is None:
        raise RequestValidationError(
            [
                {
                    "type": "value_error",
                    "loc": ("body", "assignee_id"),
                    "msg": "Assignee does not exist",
                }
            ]
        )


@router.get("")
def list_tasks(
    session: SessionDep,
    search: Annotated[
        Text | None, Query(max_length=200, description="Part of the title")
    ] = None,
    status: TaskStatus | None = None,
    assignee_id: uuid.UUID | None = None,
    due_from: Annotated[
        date | None, Query(description="Earliest deadline, inclusive")
    ] = None,
    due_to: Annotated[
        date | None, Query(description="Latest deadline, inclusive")
    ] = None,
    sort: TaskSort = TaskSort.DEADLINE_ASC,
    page: Annotated[int, Query(ge=1, le=100_000)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 10,
) -> TaskPage:
    tasks, total = find_tasks(
        session,
        search=search,
        status=status,
        assignee_id=assignee_id,
        due_from=due_from,
        due_to=due_to,
        sort=sort,
        page=page,
        page_size=page_size,
    )
    return TaskPage(
        items=[TaskOut.model_validate(task) for task in tasks],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/{task_id}", response_model=TaskOut, responses=NOT_FOUND)
def read_task(task: TaskDep) -> Task:
    return task


@router.post("", response_model=TaskOut, status_code=status.HTTP_201_CREATED)
def create_task(body: TaskInput, session: SessionDep) -> Task:
    _require_assignee(session, body.assignee_id)
    task = Task(**body.model_dump())
    session.add(task)
    session.commit()
    return task


@router.put("/{task_id}", response_model=TaskOut, responses=NOT_FOUND)
def replace_task(body: TaskInput, task: TaskDep, session: SessionDep) -> Task:
    _require_assignee(session, body.assignee_id)
    for field, value in body.model_dump().items():
        setattr(task, field, value)
    session.commit()
    return task


@router.patch("/{task_id}/status", response_model=TaskOut, responses=NOT_FOUND)
def change_task_status(
    body: TaskStatusInput, task: TaskDep, session: SessionDep
) -> Task:
    task.status = body.status
    session.commit()
    return task


@router.delete(
    "/{task_id}", status_code=status.HTTP_204_NO_CONTENT, responses=NOT_FOUND
)
def delete_task(task: TaskDep, session: SessionDep) -> None:
    session.delete(task)
    session.commit()
