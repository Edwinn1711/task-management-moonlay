import pytest
from fastapi import HTTPException

from app import rate_limit
from app.main import app
from app.rate_limit import RateLimiter, chat_limiter, login_limiter
from app.services.assistant import get_gemini
from tests.conftest import PASSWORD


@pytest.fixture
def clock(monkeypatch):
    """A clock that only moves when a test moves it."""

    class Clock:
        now = 1000.0

    monkeypatch.setattr(rate_limit.time, "monotonic", lambda: Clock.now)
    return Clock


def login(client, password: str, email: str = "budi@example.com"):
    return client.post("/api/auth/login", json={"email": email, "password": password})


def test_calls_are_allowed_again_when_the_oldest_expires(clock):
    limiter = RateLimiter(limit=2, seconds=60, message="Wait")
    limiter.check("a")
    clock.now += 20
    limiter.check("a")
    limiter.check("b")

    with pytest.raises(HTTPException) as error:
        limiter.check("a")
    assert error.value.status_code == 429
    assert error.value.headers == {"Retry-After": "40"}

    clock.now += 40
    limiter.check("a")
    with pytest.raises(HTTPException):
        limiter.check("a")


def test_expired_keys_are_removed(clock, monkeypatch):
    monkeypatch.setattr(rate_limit, "CLEANUP_SIZE", 2)
    limiter = RateLimiter(limit=1, seconds=60, message="Wait")
    for key in "abc":
        limiter.check(key)
    clock.now += 60
    limiter.check("d")
    assert list(limiter._calls) == ["d"]


def test_failed_logins_block_the_email(anonymous, users, clock):
    for _ in range(login_limiter.limit):
        assert login(anonymous, "wrong").status_code == 401

    # Also with the right password, and however the email is written.
    blocked = login(anonymous, PASSWORD, "Budi@Example.com")
    assert blocked.status_code == 429
    assert blocked.headers["Retry-After"] == str(login_limiter.seconds)
    assert blocked.json() == {"detail": login_limiter.message, "errors": []}

    assert login(anonymous, PASSWORD, "ani@example.com").status_code == 200
    clock.now += login_limiter.seconds
    assert login(anonymous, PASSWORD).status_code == 200


def test_unknown_emails_are_blocked_too(anonymous, users):
    for _ in range(login_limiter.limit):
        assert login(anonymous, "wrong", "nobody@example.com").status_code == 401
    assert login(anonymous, "wrong", "nobody@example.com").status_code == 429


def test_a_successful_login_clears_the_failed_ones(anonymous, users):
    for _ in range(2):
        for _ in range(login_limiter.limit - 1):
            assert login(anonymous, "wrong").status_code == 401
        assert login(anonymous, PASSWORD).status_code == 200


def test_chat_is_limited_per_user(client, anonymous, clock):
    # Without a key every question is answered with 503, and still counted.
    app.dependency_overrides[get_gemini] = lambda: None
    try:
        question = {"messages": [{"role": "user", "content": "Hi"}]}
        for _ in range(chat_limiter.limit):
            assert client.post("/api/chat", json=question).status_code == 503
        blocked = client.post("/api/chat", json=question)
        assert blocked.status_code == 429
        assert blocked.json()["detail"] == chat_limiter.message

        token = login(anonymous, PASSWORD, "ani@example.com").json()["access_token"]
        anonymous.headers["Authorization"] = f"Bearer {token}"
        assert anonymous.post("/api/chat", json=question).status_code == 503

        clock.now += chat_limiter.seconds
        assert client.post("/api/chat", json=question).status_code == 503
    finally:
        app.dependency_overrides.clear()
