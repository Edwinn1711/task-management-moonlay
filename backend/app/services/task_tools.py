"""The only functions the AI Assistant can use. All of them just read data."""

from collections.abc import Callable
from dataclasses import dataclass, field
from datetime import date
from typing import Any, Literal

from pydantic import BaseModel, Field, ValidationError
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import today
from app.models import TaskStatus, User
from app.schemas import TaskOut, Text
from app.services.tasks import (
    count_tasks_by_assignee,
    count_tasks_by_status,
    find_tasks,
)

MAX_TASKS = 25


@dataclass
class ToolResult:
    data: dict[str, Any]
    """What the model reads"""
    tasks: list[TaskOut] = field(default_factory=list)
    """The tasks in the data, for the links in the app. The model never sees their ids."""


class SearchTasks(BaseModel):
    """Find tasks. Every filter is optional and all given filters must match.

    Returns `total`, the exact number of matches, and up to 25 tasks ordered by
    deadline. Use it to list tasks, count them, or look one up by title.
    """

    title: Text | None = Field(None, description="Word or phrase in the task title")
    status: Literal["todo", "in_progress", "done", "not_done"] | None = Field(
        None, description="`not_done` means todo and in_progress together"
    )
    assignee: Text | None = Field(None, description="Full or partial name of the assignee")
    deadline_from: date | None = Field(
        None, description="Earliest deadline, YYYY-MM-DD, inclusive"
    )
    deadline_to: date | None = Field(
        None, description="Latest deadline, YYYY-MM-DD, inclusive"
    )


class CountTasks(BaseModel):
    """Count all tasks: in total, per status, overdue, and per team member.

    Use it for every "how many", "who has the most" or "who has none" question.
    """


class ListTeamMembers(BaseModel):
    """List the names of everyone a task can be assigned to."""


def _team(session: Session) -> list[str]:
    return list(session.scalars(select(User.name).order_by(User.name)))


def search_tasks(session: Session, args: SearchTasks) -> ToolResult:
    assignee_id = None
    if args.assignee:
        matches = session.scalars(
            select(User).where(User.name.icontains(args.assignee, autoescape=True))
        ).all()
        if len(matches) != 1:
            problem = "Several team members match" if matches else "No team member matches"
            names = [user.name for user in matches] or _team(session)
            return ToolResult({"error": f"{problem} this name", "team_members": names})
        assignee_id = matches[0].id

    open_only = args.status == "not_done"
    rows, total = find_tasks(
        session,
        search=args.title,
        status=TaskStatus(args.status) if args.status and not open_only else None,
        assignee_id=assignee_id,
        open_only=open_only,
        due_from=args.deadline_from,
        due_to=args.deadline_to,
        page_size=MAX_TASKS,
    )
    tasks = [TaskOut.model_validate(row) for row in rows]
    data = {
        "total": total,
        "tasks": [
            {
                "title": task.title,
                "description": task.description,
                "status": task.status,
                "deadline": str(task.deadline),
                "is_overdue": task.is_overdue,
                "assignee": task.assignee.name,
            }
            for task in tasks
        ],
    }
    return ToolResult(data, tasks)


def count_tasks(session: Session, _: CountTasks) -> ToolResult:
    counts = count_tasks_by_status(session)
    _, due_until_today = find_tasks(session, open_only=True, due_to=today(), page_size=1)
    _, due_today = find_tasks(
        session, open_only=True, due_from=today(), due_to=today(), page_size=1
    )
    return ToolResult(
        {
            "total": sum(counts.values()),
            **counts,
            "overdue": due_until_today - due_today,
            "per_team_member": [
                {"name": user.name, "not_done": todo + in_progress, "done": done}
                for user, todo, in_progress, done in count_tasks_by_assignee(session)
            ],
        }
    )


def list_team_members(session: Session, _: ListTeamMembers) -> ToolResult:
    return ToolResult({"team_members": _team(session)})


# Name: (arguments, function). The docstring of the arguments is what the model reads.
TOOLS: dict[str, tuple[type[BaseModel], Callable[[Session, Any], ToolResult]]] = {
    "search_tasks": (SearchTasks, search_tasks),
    "count_tasks": (CountTasks, count_tasks),
    "list_team_members": (ListTeamMembers, list_team_members),
}


def run_tool(session: Session, name: str, arguments: dict[str, Any]) -> ToolResult:
    """Run a tool the model asked for. Bad requests are reported back to the model."""
    if name not in TOOLS:
        return ToolResult({"error": f"Unknown function {name}"})
    arguments_type, function = TOOLS[name]
    try:
        return function(session, arguments_type.model_validate(arguments))
    except ValidationError as error:
        problems = [f"{e['loc'][0] if e['loc'] else name}: {e['msg']}" for e in error.errors()]
        return ToolResult({"error": "; ".join(problems)})
