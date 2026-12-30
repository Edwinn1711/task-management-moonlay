"""Task queries, kept apart from HTTP so other features can reuse them."""

import uuid
from collections.abc import Sequence
from datetime import date
from enum import StrEnum

from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.models import Task, TaskStatus, User


class TaskSort(StrEnum):
    DEADLINE_ASC = "deadline_asc"
    DEADLINE_DESC = "deadline_desc"
    NEWEST = "newest"
    OLDEST = "oldest"


_ORDER_BY = {
    TaskSort.DEADLINE_ASC: Task.deadline.asc(),
    TaskSort.DEADLINE_DESC: Task.deadline.desc(),
    TaskSort.NEWEST: Task.created_at.desc(),
    TaskSort.OLDEST: Task.created_at.asc(),
}


def find_tasks(
    session: Session,
    *,
    search: str | None = None,
    status: TaskStatus | None = None,
    assignee_id: uuid.UUID | None = None,
    open_only: bool = False,
    due_from: date | None = None,
    due_to: date | None = None,
    sort: TaskSort = TaskSort.DEADLINE_ASC,
    page: int = 1,
    page_size: int = 10,
) -> tuple[Sequence[Task], int]:
    """Return one page of matching tasks and the total number of matches.

    `open_only` leaves out finished tasks. Both due dates are inclusive.
    """
    conditions = []
    if search:
        conditions.append(Task.title.icontains(search, autoescape=True))
    if status:
        conditions.append(Task.status == status)
    if assignee_id:
        conditions.append(Task.assignee_id == assignee_id)
    if open_only:
        conditions.append(Task.status != TaskStatus.DONE)
    if due_from:
        conditions.append(Task.deadline >= due_from)
    if due_to:
        conditions.append(Task.deadline <= due_to)

    total = session.scalar(select(func.count()).select_from(Task).where(*conditions))
    tasks = session.scalars(
        select(Task)
        .where(*conditions)
        .options(joinedload(Task.assignee))
        # The id breaks ties, so a task never appears on two pages.
        .order_by(_ORDER_BY[sort], Task.id)
        .limit(page_size)
        .offset((page - 1) * page_size)
    ).all()
    return tasks, total or 0


def count_tasks_by_status(session: Session) -> dict[TaskStatus, int]:
    """Number of tasks per status, including statuses without tasks."""
    rows = session.execute(select(Task.status, func.count()).group_by(Task.status))
    counts = {status: count for status, count in rows}
    return {status: counts.get(status, 0) for status in TaskStatus}


def count_tasks_by_assignee(session: Session) -> Sequence[tuple[User, int, int, int]]:
    """Every user with their todo, in progress and done tasks, busiest first."""
    todo, in_progress, done = (
        func.count(Task.id).filter(Task.status == status) for status in TaskStatus
    )
    return session.execute(
        select(User, todo, in_progress, done)
        .outerjoin(Task, Task.assignee_id == User.id)
        .group_by(User.id)
        .order_by((todo + in_progress).desc(), User.name, User.id)
    ).all()
