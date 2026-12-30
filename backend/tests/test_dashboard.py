from datetime import timedelta

from app.config import today


def in_days(days: int) -> str:
    return str(today() + timedelta(days=days))


def read_summary(client) -> dict:
    response = client.get("/api/dashboard/summary")
    assert response.status_code == 200, response.text
    return response.json()


def titles(tasks: list[dict]) -> list[str]:
    return [task["title"] for task in tasks]


def person(key: str, users: dict[str, str]) -> dict[str, str]:
    names = {"ani": "Ani Wijaya", "budi": "Budi Santoso"}
    return {"id": users[key], "name": names[key], "email": f"{key}@example.com"}


def test_empty_database(client, users):
    assert read_summary(client) == {
        "total": 0,
        "todo": 0,
        "in_progress": 0,
        "done": 0,
        "recent_tasks": [],
        "upcoming_tasks": [],
        "attention_tasks": [],
        "attention_total": 0,
        "team": [
            {"user": person("ani", users), "todo": 0, "in_progress": 0, "done": 0},
            {"user": person("budi", users), "todo": 0, "in_progress": 0, "done": 0},
        ],
    }


def test_counts_and_lists(client, make_task):
    make_task(title="tomorrow", deadline=in_days(1), status="in_progress")
    make_task(title="overdue", deadline=in_days(-1))
    make_task(title="today", deadline=in_days(0))
    make_task(title="finished late", deadline=in_days(-2), status="done")
    make_task(title="finished today", deadline=in_days(0), status="done")

    summary = read_summary(client)
    assert (summary["total"], summary["todo"], summary["in_progress"], summary["done"]) == (
        5,
        2,
        1,
        2,
    )
    assert titles(summary["recent_tasks"]) == [
        "finished today",
        "finished late",
        "today",
        "overdue",
        "tomorrow",
    ]
    assert titles(summary["upcoming_tasks"]) == ["today", "tomorrow"]
    assert titles(summary["attention_tasks"]) == ["overdue", "today"]
    assert summary["attention_total"] == 2


def test_long_lists_are_cut_but_still_counted(client, make_task):
    for number in range(11):
        make_task(title=str(number), deadline=in_days(-20 + number))

    summary = read_summary(client)
    assert titles(summary["recent_tasks"]) == ["10", "9", "8", "7", "6"]
    assert len(summary["attention_tasks"]) == 10
    assert summary["attention_total"] == 11


def test_team_lists_the_busiest_person_first(client, make_task, users):
    make_task(assignee_id=users["budi"], status="todo")
    make_task(assignee_id=users["budi"], status="in_progress")
    # Finished work does not make someone busy.
    for status in ("in_progress", "done", "done"):
        make_task(assignee_id=users["ani"], status=status)

    assert read_summary(client)["team"] == [
        {"user": person("budi", users), "todo": 1, "in_progress": 1, "done": 0},
        {"user": person("ani", users), "todo": 0, "in_progress": 1, "done": 2},
    ]
