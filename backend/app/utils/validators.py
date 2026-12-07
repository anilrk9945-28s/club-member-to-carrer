import re
from datetime import date, datetime
from email_validator import validate_email, EmailNotValidError


def normalize_email(raw: str) -> tuple[str | None, str | None]:
    if not raw or not isinstance(raw, str):
        return None, "Email is required"
    try:
        info = validate_email(raw.strip(), check_deliverability=False)
        return info.normalized.lower(), None
    except EmailNotValidError as exc:
        return None, str(exc)


def slugify(value: str) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9]+", "-", (value or "").strip().lower()).strip("-")
    return cleaned or "item"


def parse_iso_date(raw: str | None) -> date | None:
    if not raw:
        return None
    if isinstance(raw, date) and not isinstance(raw, datetime):
        return raw
    try:
        return datetime.strptime(str(raw).strip()[:10], "%Y-%m-%d").date()
    except ValueError:
        return None


def validate_url(url: str | None) -> bool:
    if not url:
        return True
    trimmed = url.strip()
    return trimmed.startswith("http://") or trimmed.startswith("https://")


def paginate_query(query, default_per_page: int = 20, max_per_page: int = 100):
    from flask import request

    try:
        page = max(1, int(request.args.get("page", 1)))
    except ValueError:
        page = 1
    try:
        per_page = min(max_per_page, max(1, int(request.args.get("per_page", default_per_page))))
    except ValueError:
        per_page = default_per_page

    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    meta = {
        "page": pagination.page,
        "per_page": pagination.per_page,
        "total": pagination.total,
        "pages": pagination.pages,
        "has_next": pagination.has_next,
        "has_prev": pagination.has_prev,
    }
    return pagination.items, meta
