import uuid
from datetime import timedelta

import pytest

from app.config import today


def titles(response) -> list[str]:
    assert response.status_code == 200, response.text
    return [task["title"] for task in response.json()["items"]]


def test_create_then_read(client, users):
    response = client.post(
        "/api/tasks",
        json={
            "title": "  Fix bug notifikasi  ",
            "deadline": "2030-01-15",
            "assignee_id": users["ani"],
        },
    )
    assert response.status_code == 201
    task = response.json()
    assert task["title"] == "Fix bug notifikasi"
    assert task["description"] is None
    assert task["status"] == "todo"
    assert task["deadline"] == "2030-01-15"
    assert task["assignee"]["name"] == "Ani Wijaya"
    assert client.get(f"/api/tasks/{task['id']}").json() == task


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("title", ""),
        ("title", "   "),
        ("title", "x" * 201),
        ("title", "null\x00character"),
        ("status", "cancelled"),
        ("deadline", "2030-02-30"),
        ("deadline", None),
        ("assignee_id", None),
        ("assignee_id", str(uuid.uuid4())),
    ],
)
def test_invalid_input_names_the_field(client, users, make_task, field, value):
    task = make_task()
    body = {
        "title": "Valid",
        "status": "todo",
        "deadline": "2030-01-15",
        "assignee_id": users["budi"],
    } | {field: value}
    for response in (
        client.post("/api/tasks", json=body),
        client.put(f"/api/tasks/{task['id']}", json=body),
    ):
        assert response.status_code == 422
        assert [error["field"] for error in response.json()["errors"]] == [field]
    assert client.get("/api/tasks").json()["items"] == [task]


def test_replace(client, users, make_task):
    task = make_task()
    body = {
        "title": "Integrasi payment",
        "description": None,
        "status": "in_progress",
        "deadline": "2031-05-01",
        "assignee_id": users["ani"],
    }
    response = client.put(f"/api/tasks/{task['id']}", json=body)
    assert response.status_code == 200
    updated = response.json()
    assert updated["assignee"]["id"] == users["ani"]
    for field in ("title", "description", "status", "deadline"):
        assert updated[field] == body[field]
    assert updated["created_at"] == task["created_at"]
    assert updated["updated_at"] > task["updated_at"]
    assert client.get(f"/api/tasks/{task['id']}").json() == updated


def test_change_status_only_changes_status(client, make_task):
    task = make_task()
    path = f"/api/tasks/{task['id']}"
    response = client.patch(f"{path}/status", json={"status": "done"})
    assert response.status_code == 200
    changed = {"status", "updated_at"}
    saved = client.get(path).json()
    assert saved["status"] == "done"
    assert {k: v for k, v in saved.items() if k not in changed} == {
        k: v for k, v in task.items() if k not in changed
    }
    assert client.patch(f"{path}/status", json={"status": "x"}).status_code == 422


def test_delete(client, make_task):
    task, other = make_task(), make_task(title="Keep me")
    response = client.delete(f"/api/tasks/{task['id']}")
    assert response.status_code == 204
    assert client.get(f"/api/tasks/{task['id']}").status_code == 404
    assert client.get("/api/tasks").json()["items"] == [other]


def test_missing_task_is_404(client, users):
    path = f"/api/tasks/{uuid.uuid4()}"
    body = {"title": "x", "deadline": "2030-01-15", "assignee_id": users["budi"]}
    for response in (
        client.get(path),
        client.put(path, json=body),
        client.patch(f"{path}/status", json={"status": "done"}),
        client.delete(path),
    ):
        assert response.status_code == 404
        assert response.json() == {"detail": "Task not found", "errors": []}


def test_search_and_filters(client, users, make_task):
    make_task(title="Update API", status="done")
    make_task(title="Update docs", assignee_id=users["ani"])
    make_task(title="Reach 100% coverage")

    def search(**params):
        return sorted(titles(client.get("/api/tasks", params=params)))

    assert search(search="update") == ["Update API", "Update docs"]
    assert search(search="%") == ["Reach 100% coverage"]
    assert search(status="done") == ["Update API"]
    assert search(assignee_id=users["ani"]) == ["Update docs"]
    assert search(search="update", assignee_id=users["budi"]) == ["Update API"]
    assert search(search="nothing") == []


def test_sort(client, make_task):
    make_task(title="middle", deadline="2030-01-02")
    make_task(title="first", deadline="2030-01-01")
    make_task(title="last", deadline="2030-01-03")

    def ordered(sort):
        return titles(client.get("/api/tasks", params={"sort": sort}))

    assert titles(client.get("/api/tasks")) == ["first", "middle", "last"]
    assert ordered("deadline_desc") == ["last", "middle", "first"]
    assert ordered("newest") == ["last", "first", "middle"]
    assert ordered("oldest") == ["middle", "first", "last"]


def test_pages_cover_every_task_once(client, make_task):
    # Equal deadlines: only the id tie-break keeps the order stable.
    expected = sorted(make_task(title=f"Task {n}")["id"] for n in range(5))
    seen = []
    for page in (1, 2, 3):
        body = client.get("/api/tasks", params={"page": page, "page_size": 2}).json()
        assert (body["total"], body["page"], body["page_size"]) == (5, page, 2)
        seen += [task["id"] for task in body["items"]]
    assert sorted(seen) == expected


@pytest.mark.parametrize(
    "params",
    [{"page": 0}, {"page_size": 101}, {"sort": "x"}, {"status": "x"}, {"search": "\x00"}],
)
def test_invalid_query_is_422(client, params):
    assert client.get("/api/tasks", params=params).status_code == 422


@pytest.mark.parametrize(
    ("days", "status", "overdue"),
    [(-1, "todo", True), (-1, "done", False), (0, "todo", False), (1, "todo", False)],
)
def test_overdue(make_task, days, status, overdue):
    task = make_task(deadline=str(today() + timedelta(days=days)), status=status)
    assert task["is_overdue"] is overdue


def test_filter_by_deadline_includes_both_ends(client, make_task):
    for day in ("2027-01-03", "2027-01-04", "2027-01-10", "2027-01-11"):
        make_task(title=day, deadline=day)

    def due(**params) -> list[str]:
        response = client.get("/api/tasks", params=params)
        return [task["title"] for task in response.json()["items"]]

    assert due(due_from="2027-01-04", due_to="2027-01-10") == ["2027-01-04", "2027-01-10"]
    assert due(due_from="2027-01-11") == ["2027-01-11"]
    assert client.get("/api/tasks", params={"due_to": "soon"}).status_code == 422
