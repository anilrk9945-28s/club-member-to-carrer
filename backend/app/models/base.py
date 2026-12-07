from datetime import datetime, timezone


def utcnow() -> datetime:
    """Return naive UTC datetime compatible with both MySQL DATETIME and SQLite."""
    return datetime.now(timezone.utc).replace(tzinfo=None)
