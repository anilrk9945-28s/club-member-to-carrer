import time
from collections import defaultdict, deque
from functools import wraps
from threading import Lock
from flask import jsonify, request, current_app

_buckets: dict[str, deque] = defaultdict(deque)
_lock = Lock()


def rate_limit(max_requests: int = 20, window_seconds: int = 60, key_prefix: str = "rl"):
    """Lightweight sliding-window in-memory rate limiter for sensitive endpoints."""

    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            if current_app.config.get("TESTING"):
                return fn(*args, **kwargs)
            client = request.headers.get("X-Forwarded-For", request.remote_addr or "local").split(",")[0].strip()
            bucket_key = f"{key_prefix}:{client}"
            now = time.monotonic()
            with _lock:
                dq = _buckets[bucket_key]
                cutoff = now - window_seconds
                while dq and dq[0] < cutoff:
                    dq.popleft()
                if len(dq) >= max_requests:
                    return (
                        jsonify(
                            {
                                "error": "Too many requests. Please wait a moment and try again.",
                                "code": "RATE_LIMITED",
                            }
                        ),
                        429,
                    )
                dq.append(now)
            return fn(*args, **kwargs)

        return wrapper

    return decorator
