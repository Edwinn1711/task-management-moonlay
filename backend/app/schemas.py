import uuid
from datetime import date, datetime
from typing import Annotated, Literal

from pydantic import (
    AfterValidator,
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    StringConstraints,
    computed_field,
    field_validator,
)

from app.config import today
from app.models import TaskStatus


def _reject_null_character(value: str) -> str:
    # PostgreSQL text columns cannot store it.
    if "\x00" in value:
        raise ValueError("Null characters are not allowed")
    return value


Text = Annotated[
    str, StringConstraints(strip_whitespace=True), AfterValidator(_reject_null_character)
]


class FieldError(BaseModel):
    field: str
    message: str


class ErrorResponse(BaseModel):
    """Body of every error. `errors` is only filled for invalid input (422)."""

    detail: str
    errors: list[FieldError] = []


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)
    remember_me: bool = False


class RegisterRequest(BaseModel):
    name: Text = Field(min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    email: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int = Field(description="Token lifetime in seconds")
    user: UserOut


class TaskInput(BaseModel):
    title: Text = Field(min_length=1, max_length=200)
    description: Text | None = Field(default=None, max_length=5000)
    status: TaskStatus = TaskStatus.TODO
    deadline: date
    assignee_id: uuid.UUID


class TaskStatusInput(BaseModel):
    status: TaskStatus


class TaskOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    title: str
    description: str | None
    status: TaskStatus
    deadline: date
    assignee: UserOut
    created_at: datetime
    updated_at: datetime

    @computed_field
    @property
    def is_overdue(self) -> bool:
        return self.status != TaskStatus.DONE and self.deadline < today()


class TaskPage(BaseModel):
    items: list[TaskOut]
    total: int = Field(description="Number of matching tasks across all pages")
    page: int
    page_size: int


class DashboardSummary(BaseModel):
    total: int
    todo: int
    in_progress: int
    done: int
    recent_tasks: list[TaskOut] = Field(description="Newest tasks first")
    upcoming_tasks: list[TaskOut] = Field(
        description="Unfinished tasks due today or later, earliest first"
    )
    attention_tasks: list[TaskOut] = Field(
        description="Unfinished tasks that are overdue or due today, earliest first"
    )
    attention_total: int = Field(
        description="Number of such tasks, also when the list is cut short"
    )


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: Text = Field(min_length=1, max_length=4000)


class ChatRequest(BaseModel):
    """The conversation so far, oldest message first. The server does not store it."""

    messages: list[ChatMessage] = Field(min_length=1, max_length=20)

    @field_validator("messages")
    @classmethod
    def end_with_a_question(cls, messages: list[ChatMessage]) -> list[ChatMessage]:
        if messages[-1].role != "user":
            raise ValueError("The last message must come from the user")
        return messages


class ChatReply(BaseModel):
    reply: str
