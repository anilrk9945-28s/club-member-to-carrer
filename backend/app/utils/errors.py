import re
from flask import current_app, jsonify
from sqlalchemy.exc import SQLAlchemyError


def db_error_response(exc: SQLAlchemyError):
    """Return a clear, credential-safe 503 JSON error when the database is unconfigured or unavailable."""
    if not current_app.config.get("DATABASE_CONFIGURED"):
        return jsonify(
            {
                "error": (
                    "Cloud database is not configured yet. In Vercel Dashboard, connect a database under "
                    "Storage (e.g. Neon) OR add your cloud MySQL DATABASE_URL in Settings -> Environment Variables, then Redeploy."
                )
            }
        ), 503

    raw = str(getattr(exc, "orig", exc)).split("Background on this error")[0].strip()
    safe = re.sub(r"://[^:]+:[^@]+@", "://***:***@", raw)
    return jsonify(
        {
            "error": f"Database connection or schema error ({safe[:180]}). Ensure AUTO_INIT_DB=true and valid database credentials."
        }
    ), 503
