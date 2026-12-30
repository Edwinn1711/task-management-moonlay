import uuid
from datetime import UTC, datetime, timedelta

import jwt
import pytest

from app.config import settings
from app.security import create_access_token
from tests.conftest import PASSWORD

MISSING_ID = uuid.uuid4()


def bearer(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def test_login_returns_working_token(anonymous, users):
    response = anonymous.post(
        "/api/auth/login", json={"email": "Budi@Example.com", "password": PASSWORD}
    )
    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "bearer"
    assert body["expires_in"] == settings.jwt_expire_minutes * 60

    me = anonymous.get("/api/auth/me", headers=bearer(body["access_token"]))
    assert me.status_code == 200
    assert me.json() == {
        "id": users["budi"],
        "name": "Budi Santoso",
        "email": "budi@example.com",
    }


def test_remember_me_extends_the_token(anonymous, users):
    response = anonymous.post(
        "/api/auth/login",
        json={"email": "budi@example.com", "password": PASSWORD, "remember_me": True},
    )
    assert response.json()["expires_in"] == settings.jwt_remember_days * 86400


@pytest.mark.parametrize(
    ("email", "password"),
    [("budi@example.com", "wrong"), ("nobody@example.com", PASSWORD)],
)
def test_login_failure_does_not_reveal_which_part_was_wrong(
    anonymous, users, email, password
):
    response = anonymous.post(
        "/api/auth/login", json={"email": email, "password": password}
    )
    assert response.status_code == 401
    assert response.json() == {"detail": "Incorrect email or password", "errors": []}


def test_login_validates_input(anonymous):
    response = anonymous.post(
        "/api/auth/login", json={"email": "not-an-email", "password": ""}
    )
    assert response.status_code == 422
    assert [error["field"] for error in response.json()["errors"]] == [
        "email",
        "password",
    ]


@pytest.mark.parametrize(
    ("method", "path"),
    [
        ("GET", "/api/auth/me"),
        ("GET", "/api/users"),
        ("GET", f"/api/users/{MISSING_ID}"),
        ("GET", "/api/tasks"),
        ("POST", "/api/tasks"),
        ("GET", f"/api/tasks/{MISSING_ID}"),
        ("PUT", f"/api/tasks/{MISSING_ID}"),
        ("PATCH", f"/api/tasks/{MISSING_ID}/status"),
        ("DELETE", f"/api/tasks/{MISSING_ID}"),
        ("GET", "/api/dashboard/summary"),
        ("POST", "/api/chat"),
    ],
)
def test_endpoints_require_a_token(anonymous, method, path):
    response = anonymous.request(method, path)
    assert response.status_code == 401
    assert response.headers["WWW-Authenticate"] == "Bearer"


def test_bad_tokens_are_rejected(anonymous, users):
    claims = {"sub": users["budi"], "exp": datetime.now(UTC) + timedelta(hours=1)}
    tokens = {
        "garbage": "not-a-token",
        "expired": create_access_token(uuid.UUID(users["budi"]), timedelta(seconds=-1)),
        "unknown user": create_access_token(MISSING_ID, timedelta(hours=1)),
        "wrong secret": jwt.encode(claims, "x" * 32, algorithm="HS256"),
        "unsigned": jwt.encode(claims, None, algorithm="none"),
        "no expiry": jwt.encode(
            {"sub": users["budi"]}, settings.jwt_secret, algorithm="HS256"
        ),
    }
    for name, token in tokens.items():
        response = anonymous.get("/api/auth/me", headers=bearer(token))
        assert response.status_code == 401, name
