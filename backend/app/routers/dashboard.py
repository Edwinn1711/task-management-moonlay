from collections.abc import Iterable

from fastapi import APIRouter, Depends

from app.config import today
from app.dependencies import SessionDep, get_current_user
from app.models import Task, TaskStatus
from app.schemas import (
    DashboardSummary,
    ErrorResponse,
    TaskOut,
    TeamMember,
    UserOut,
)
from app.services.tasks import (
    TaskSort,
    count_tasks_by_assignee,
    count_tasks_by_status,
    find_tasks,
)

LIST_SIZE = 5
ATTENTION_SIZE = 10

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
    dependencies=[Depends(get_current_user)],
    responses={401: {"model": ErrorResponse}},
)


def _to_output(tasks: Iterable[Task]) -> list[TaskOut]:
    return [TaskOut.model_validate(task) for task in tasks]


@router.get("/summary")
def read_summary(session: SessionDep) -> DashboardSummary:
    counts = count_tasks_by_status(session)
    recent, _ = find_tasks(session, sort=TaskSort.NEWEST, page_size=LIST_SIZE)
    upcoming, _ = find_tasks(
        session, open_only=True, due_from=today(), page_size=LIST_SIZE
    )
    attention, attention_total = find_tasks(
        session, open_only=True, due_to=today(), page_size=ATTENTION_SIZE
    )
    return DashboardSummary(
        total=sum(counts.values()),
        todo=counts[TaskStatus.TODO],
        in_progress=counts[TaskStatus.IN_PROGRESS],
        done=counts[TaskStatus.DONE],
        recent_tasks=_to_output(recent),
        upcoming_tasks=_to_output(upcoming),
        attention_tasks=_to_output(attention),
        attention_total=attention_total,
        team=[
            TeamMember(
                user=UserOut.model_validate(user),
                todo=todo,
                in_progress=in_progress,
                done=done,
            )
            for user, todo, in_progress, done in count_tasks_by_assignee(session)
        ],
    )
