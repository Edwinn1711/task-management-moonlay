"""The model is replaced by a script here, so tests need no key and no internet."""

from datetime import timedelta
from types import SimpleNamespace

import httpx2
import pytest
from google.genai import errors, types

from app.config import today
from app.main import app
from app.services.assistant import MAX_ROUNDS, get_gemini


def in_days(days: int) -> str:
    return str(today() + timedelta(days=days))


def reply_with(*parts: types.Part) -> types.GenerateContentResponse:
    content = types.Content(role="model", parts=list(parts))
    return types.GenerateContentResponse(candidates=[types.Candidate(content=content)])


def call(name: str, **args) -> types.Part:
    return types.Part(function_call=types.FunctionCall(id="call-1", name=name, args=args))


class FakeGemini:
    """Gives the scripted answers in order and remembers what it was sent."""

    def __init__(self, *script):
        self.script = list(script)
        self.requests: list[list[types.Content]] = []
        self.models = SimpleNamespace(generate_content=self._generate)

    def _generate(self, *, model, contents, config):
        self.requests.append(list(contents))
        step = self.script.pop(0)
        if isinstance(step, Exception):
            raise step
        return step

    def tool_result(self) -> dict:
        return self.requests[-1][-1].parts[0].function_response.response


@pytest.fixture
def use_gemini():
    def use(gemini):
        app.dependency_overrides[get_gemini] = lambda: gemini
        return gemini

    yield use
    app.dependency_overrides.clear()


def ask(client, *contents: str):
    roles = ("user", "assistant")
    messages = [
        {"role": roles[index % 2], "content": content}
        for index, content in enumerate(contents)
    ]
    return client.post("/api/chat", json={"messages": messages})


@pytest.fixture
def run_tool(client, use_gemini):
    """Let the model call one function and return what it got back."""

    def run(name: str, **args) -> dict:
        gemini = use_gemini(
            FakeGemini(reply_with(call(name, **args)), reply_with(types.Part(text="ok")))
        )
        response = ask(client, "question")
        assert response.status_code == 200, response.text
        return gemini.tool_result()

    return run


def titles(result: dict) -> list[str]:
    return [task["title"] for task in result["tasks"]]


def test_answer_without_a_function(client, use_gemini):
    use_gemini(FakeGemini(reply_with(types.Part(text=" Hello! "))))
    response = ask(client, "Hi")
    assert response.status_code == 200
    assert response.json() == {"reply": "Hello!", "tasks": []}


def test_reply_includes_the_tasks_it_names(client, use_gemini, make_task):
    for title in ("API", "Write API docs", "Fix login", "Unrelated"):
        make_task(title=title)
    text = "Two tasks:\n- fix login: Todo\n- Write API docs: Todo"
    gemini = use_gemini(
        FakeGemini(reply_with(call("search_tasks")), reply_with(types.Part(text=text)))
    )
    tasks = ask(client, "question").json()["tasks"]
    # "API" is only part of another title here, so it is not named.
    assert [task["title"] for task in tasks] == ["Fix login", "Write API docs"]
    assert tasks[0]["id"] not in str(gemini.requests)


def test_conversation_is_passed_on(client, use_gemini):
    gemini = use_gemini(FakeGemini(reply_with(types.Part(text="ok"))))
    ask(client, "first", "answer", "second")
    sent = [(content.role, content.parts[0].text) for content in gemini.requests[0]]
    assert sent == [("user", "first"), ("model", "answer"), ("user", "second")]


def test_search_filters(run_tool, make_task, users):
    make_task(title="API late", deadline=in_days(-1))
    make_task(title="API today", deadline=in_days(0), status="in_progress")
    make_task(title="API done", deadline=in_days(0), status="done")
    make_task(title="Design", deadline=in_days(3), assignee_id=users["ani"])

    everything = run_tool("search_tasks")
    assert everything["total"] == 4
    assert titles(run_tool("search_tasks", status="not_done")) == [
        "API late",
        "API today",
        "Design",
    ]
    assert titles(run_tool("search_tasks", status="done")) == ["API done"]
    assert titles(run_tool("search_tasks", assignee="ani")) == ["Design"]
    due_today = {"deadline_from": in_days(0), "deadline_to": in_days(0)}
    assert titles(run_tool("search_tasks", status="not_done", **due_today)) == ["API today"]


def test_search_returns_the_facts_of_a_task(run_tool, make_task):
    make_task(title="Fix login", deadline=in_days(-1))
    assert run_tool("search_tasks", title="login") == {
        "total": 1,
        "tasks": [
            {
                "title": "Fix login",
                "description": "Improve backend API functionality.",
                "status": "todo",
                "deadline": in_days(-1),
                "is_overdue": True,
                "assignee": "Budi Santoso",
            }
        ],
    }


def test_unknown_and_ambiguous_assignee(run_tool):
    unknown = run_tool("search_tasks", assignee="Zed")
    assert unknown["error"].startswith("No team member")
    assert unknown["team_members"] == ["Ani Wijaya", "Budi Santoso"]
    assert run_tool("search_tasks", assignee="i")["error"].startswith("Several")


def test_count_tasks(run_tool, make_task, users):
    make_task(deadline=in_days(-1))
    make_task(deadline=in_days(0), status="in_progress")
    make_task(deadline=in_days(-1), status="done", assignee_id=users["ani"])
    assert run_tool("count_tasks") == {
        "total": 3,
        "todo": 1,
        "in_progress": 1,
        "done": 1,
        "overdue": 1,
        "per_team_member": [
            {"name": "Budi Santoso", "not_done": 2, "done": 0},
            {"name": "Ani Wijaya", "not_done": 0, "done": 1},
        ],
    }


def test_team_members_without_private_data(run_tool):
    assert run_tool("list_team_members") == {"team_members": ["Ani Wijaya", "Budi Santoso"]}


@pytest.mark.parametrize(
    ("name", "args"),
    [
        ("search_tasks", {"deadline_from": "tomorrow"}),
        ("search_tasks", {"status": "overdue"}),
        ("delete_task", {"title": "x"}),
    ],
)
def test_bad_function_calls_are_reported_to_the_model(run_tool, name, args):
    assert "error" in run_tool(name, **args)


@pytest.mark.parametrize(
    ("failure", "status"),
    [
        (errors.ClientError(429, {"error": {"message": "secret detail"}}), 429),
        (errors.ClientError(400, {"error": {"message": "secret detail"}}), 502),
        (errors.ServerError(503, {"error": {"message": "secret detail"}}), 502),
        (httpx2.ReadTimeout("secret detail"), 502),
        (reply_with(), 502),
    ],
)
def test_gemini_failures(client, use_gemini, failure, status):
    use_gemini(FakeGemini(failure))
    response = ask(client, "question")
    assert response.status_code == status
    assert response.json()["errors"] == []
    assert "secret detail" not in response.text


def test_broken_connection_is_tried_once_more(client, use_gemini):
    broken = httpx2.ReadError("secret detail")
    use_gemini(FakeGemini(broken, reply_with(types.Part(text="ok"))))
    assert ask(client, "question").json()["reply"] == "ok"

    use_gemini(FakeGemini(broken, broken))
    response = ask(client, "question")
    assert response.status_code == 502
    assert "secret detail" not in response.text


def test_endless_function_calls_stop(client, use_gemini):
    gemini = use_gemini(FakeGemini(*[reply_with(call("count_tasks"))] * (MAX_ROUNDS + 1)))
    assert ask(client, "question").status_code == 502
    assert len(gemini.requests) == MAX_ROUNDS


def test_missing_key(client, use_gemini):
    use_gemini(None)
    response = ask(client, "question")
    assert response.status_code == 503
    assert "GEMINI_API_KEY" in response.json()["detail"]


@pytest.mark.parametrize(
    "messages",
    [
        [],
        [{"role": "user", "content": "  "}],
        [{"role": "system", "content": "x"}],
        [{"role": "assistant", "content": "x"}],
        [{"role": "user", "content": "x"}] * 21,
    ],
)
def test_invalid_messages(client, use_gemini, messages):
    gemini = use_gemini(FakeGemini())
    assert client.post("/api/chat", json={"messages": messages}).status_code == 422
    assert gemini.requests == []
