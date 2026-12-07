from functools import wraps
from flask import jsonify, request
from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity
from app.models import User, Club


def get_current_user() -> User | None:
    identity = get_jwt_identity()
    if not identity:
        return None
    try:
        user_id = int(identity)
    except (TypeError, ValueError):
        return None
    return User.query.get(user_id)


def roles_required(*allowed_roles: str):
    """Ensure JWT is present, user is active, and user's role is authorized."""

    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            verify_jwt_in_request()
            user = get_current_user()
            if not user:
                return jsonify({"error": "Authentication required", "code": "UNAUTHORIZED"}), 401
            if not user.is_active:
                return jsonify({"error": "Account is deactivated", "code": "ACCOUNT_DISABLED"}), 403
            if allowed_roles and user.role not in allowed_roles:
                return jsonify(
                    {
                        "error": "You do not have permission to perform this action",
                        "code": "FORBIDDEN",
                    }
                ), 403
            return fn(*args, **kwargs)

        return wrapper

    return decorator


def user_owns_club(user: User, club: Club) -> bool:
    if not user or not club:
        return False
    if user.role == "admin":
        return True
    if user.role == "club_head" and user.club_head_profile:
        return club.club_head_id == user.club_head_profile.id
    return False


def get_client_ip() -> str:
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()[:64]
    return (request.remote_addr or "unknown")[:64]
