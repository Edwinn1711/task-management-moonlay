"""Tests run against real PostgreSQL, in their own schema.

The demo data lives in the "public" schema and is never touched.
"""

import os

from sqlalchemy import create_engine, make_url, text

TEST_SCHEMA = "taskflow_test"

from app.config import settings  # noqa: E402

_base_url = make_url(settings.database_url)
settings.database_url = _base_url.update_query_dict(
    {"options": f"-csearch_path={TEST_SCHEMA}"}
).render_as_string(hide_password=False)

# app.database builds its engine on import, so it must come after the change above.
import pytest  # noqa: E402
from alembic import command  # noqa: E402
from alembic.config import Config  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.config import BACKEND_DIR  # noqa: E402
from app.database import SessionLocal, engine  # noqa: E402
from app.main import app  # noqa: E402
from app.models import User  # noqa: E402
from app.rate_limit import chat_limiter, login_limiter  # noqa: E402
from app.security import hash_password  # noqa: E402

PASSWORD = "correct-password"
PASSWORD_HASH = hash_password(PASSWORD)


@pytest.fixture(scope="session", autouse=True)
def schema():
    admin = create_engine(_base_url)
    with admin.begin() as connection:
        connection.execute(text(f"DROP SCHEMA IF EXISTS {TEST_SCHEMA} CASCADE"))
        connection.execute(text(f"CREATE SCHEMA {TEST_SCHEMA}"))
    command.upgrade(Config(os.fspath(BACKEND_DIR / "alembic.ini")), "head")
    yield
    engine.dispose()
    with admin.begin() as connection:
        connection.execute(text(f"DROP SCHEMA {TEST_SCHEMA} CASCADE"))
    admin.dispose()


@pytest.fixture(autouse=True)
def clean_tables(schema):
    with engine.begin() as connection:
        assert connection.scalar(text("SELECT current_schema()")) == TEST_SCHEMA
        connection.execute(text(f"TRUNCATE {TEST_SCHEMA}.tasks, {TEST_SCHEMA}.users"))


@pytest.fixture(autouse=True)
def clean_limits():
    login_limiter.reset()
    chat_limiter.reset()


@pytest.fixture
def users() -> dict[str, str]:
    """Create two users and return their ids by first name."""
    with SessionLocal.begin() as session:
        rows = {
            "budi": User(
                name="Budi Santoso", email="budi@example.com", password_hash=PASSWORD_HASH
            ),
            "ani": User(
                name="Ani Wijaya", email="ani@example.com", password_hash=PASSWORD_HASH
            ),
        }
        session.add_all(rows.values())
        session.flush()
        return {name: str(user.id) for name, user in rows.items()}


@pytest.fixture
def anonymous() -> TestClient:
    return TestClient(app)


@pytest.fixture
def client(users) -> TestClient:
    """A client signed in as Budi."""
    client = TestClient(app)
    response = client.post(
        "/api/auth/login", json={"email": "budi@example.com", "password": PASSWORD}
    )
    client.headers["Authorization"] = f"Bearer {response.json()['access_token']}"
    return client


@pytest.fixture
def make_task(client, users):
    def make(**overrides) -> dict:
        body = {
            "title": "Update API endpoint",
            "description": "Improve backend API functionality.",
            "status": "todo",
            "deadline": "2030-01-15",
            "assignee_id": users["budi"],
        }
        response = client.post("/api/tasks", json=body | overrides)
        assert response.status_code == 201, response.text
        return response.json()

    return make
