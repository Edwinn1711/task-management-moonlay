import math
import time
from collections import deque
from threading import Lock

from fastapi import HTTPException, status

# Above this many keys, the ones that are no longer in use are removed.
CLEANUP_SIZE = 1_000


class RateLimiter:
    """Allows `limit` calls per key within `seconds`.

    The counts live in the memory of this process: a restart clears them, and several
    server processes would each count for themselves.
    """

    def __init__(self, limit: int, seconds: int, message: str):
        self.limit = limit
        self.seconds = seconds
        self.message = message
        self._calls: dict[str, deque[float]] = {}
        self._lock = Lock()

    def check(self, key: str) -> None:
        """Count a call, or raise a 429 error when the limit is reached."""
        now = time.monotonic()
        with self._lock:
            if len(self._calls) > CLEANUP_SIZE:
                self._remove_expired(now)
            calls = self._calls.setdefault(key, deque())
            while calls and calls[0] <= now - self.seconds:
                calls.popleft()
            if len(calls) < self.limit:
                calls.append(now)
                return
            wait = math.ceil(calls[0] + self.seconds - now)
        raise HTTPException(
            status.HTTP_429_TOO_MANY_REQUESTS,
            self.message,
            headers={"Retry-After": str(wait)},
        )

    def reset(self, key: str | None = None) -> None:
        """Forget the calls of one key, or of all keys."""
        with self._lock:
            if key is None:
                self._calls.clear()
            else:
                self._calls.pop(key, None)

    def _remove_expired(self, now: float) -> None:
        expired = [
            key for key, calls in self._calls.items() if calls[-1] <= now - self.seconds
        ]
        for key in expired:
            del self._calls[key]


# Per email and not per IP address: the frontend server makes all the requests, so every
# user has the same address here.
login_limiter = RateLimiter(
    limit=10,
    seconds=5 * 60,
    message="Too many failed sign-in attempts. Wait a few minutes and try again.",
)
chat_limiter = RateLimiter(
    limit=10,
    seconds=60,
    message="You asked many questions in a short time. Wait a minute and try again.",
)
