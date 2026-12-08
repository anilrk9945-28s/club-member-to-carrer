import hashlib
import secrets
from datetime import datetime, timedelta, timezone
from flask import Blueprint, current_app, jsonify, request
from flask_jwt_extended import (
    create_access_token,
    get_jwt,
    jwt_required,
)
from sqlalchemy.exc import SQLAlchemyError
from app.extensions import db
from app.middleware.auth import get_client_ip, get_current_user, roles_required
from app.middleware.rate_limit import rate_limit
from app.models import LoginHistory, RevokedToken, StudentProfile, User
from app.services.audit_service import log_audit
from app.services.email_service import send_email
from app.utils.validators import normalize_email

auth_bp = Blueprint("auth", __name__)


def _db_unavailable_response(exc: SQLAlchemyError):
    if not current_app.config.get("DATABASE_CONFIGURED"):
        return jsonify(
            {
                "error": (
                    "Cloud database is not configured yet. In Vercel Dashboard, connect a database under "
                    "Storage (e.g. Neon) OR add your cloud MySQL DATABASE_URL in Settings -> Environment Variables, then Redeploy."
                )
            }
        ), 503
    orig = str(getattr(exc, "orig", exc)).split("Background on this error")[0].strip()
    return jsonify(
        {
            "error": f"Database connection or schema error ({orig[:180]}). Ensure AUTO_INIT_DB=true and valid MySQL credentials."
        }
    ), 503


def _serialize_user_with_profile(user: User) -> dict:
    data = user.to_dict()
    if user.role == "student" and user.student_profile:
        data["student_profile"] = user.student_profile.to_dict(include_relations=True)
    elif user.role == "club_head" and user.club_head_profile:
        data["club_head_profile"] = user.club_head_profile.to_dict()
        data["assigned_clubs"] = [c.to_dict() for c in user.club_head_profile.clubs]
    return data


@auth_bp.post("/register")
@rate_limit(max_requests=15, window_seconds=60, key_prefix="register")
def register():
    payload = request.get_json(silent=True) or {}

    requested_role = (payload.get("role") or "student").strip().lower()
    if requested_role != "student":
        return jsonify(
            {
                "error": "Self-registration is strictly limited to Student accounts.",
                "code": "ROLE_NOT_ALLOWED",
            }
        ), 403

    email, email_err = normalize_email(payload.get("email"))
    if email_err:
        return jsonify({"error": email_err}), 400

    full_name = (payload.get("full_name") or "").strip()
    password = payload.get("password") or ""
    if len(full_name) < 2:
        return jsonify({"error": "Full name must be at least 2 characters"}), 400
    if len(password) < 8:
        return jsonify({"error": "Password must be at least 8 characters"}), 400

    try:
        if User.query.filter_by(email=email).first():
            return jsonify({"error": "An account with this email already exists"}), 409

        now = datetime.now(timezone.utc).replace(tzinfo=None)
        user = User(
            email=email,
            full_name=full_name,
            role="student",
            is_active=True,
            last_login_at=now,
            login_count=1,
        )
        user.set_password(password)
        db.session.add(user)
        db.session.flush()

        profile = StudentProfile(
            user_id=user.id,
            phone=(payload.get("phone") or "").strip() or None,
            college=(payload.get("college") or "").strip() or None,
            department=(payload.get("department") or "").strip() or None,
            academic_year=(payload.get("academic_year") or "").strip() or None,
        )
        db.session.add(profile)
        db.session.add(
            LoginHistory(user_id=user.id, logged_in_at=now, ip_address=get_client_ip())
        )
        log_audit(
            actor_id=user.id,
            action="student_registered",
            target_type="user",
            target_id=user.id,
            ip_address=get_client_ip(),
        )
        db.session.commit()
    except SQLAlchemyError as exc:
        db.session.rollback()
        return _db_unavailable_response(exc)
    except Exception:
        db.session.rollback()
        return jsonify({"error": "Registration failed due to a server error"}), 500

    access_token = create_access_token(
        identity=str(user.id), additional_claims={"role": user.role}
    )
    welcome_sent, _ = send_email(
        user.email,
        "Welcome to Club Connect — Your Skill & Opportunity Hub",
        (
            f"Hello {user.full_name},\n\n"
            f"Welcome to Club Connect! Your student account is ready.\n\n"
            f"Next steps:\n"
            f"1. Complete your profile, interests, and department ({profile.department or 'your domain'}).\n"
            f"2. Add your skills (coding, architecture, design & craft, dance, robotics, sports, etc.).\n"
            f"3. Explore recommended college clubs and out-of-college career opportunities.\n"
        ),
    )
    return jsonify(
        {
            "message": "Registration successful",
            "access_token": access_token,
            "user": _serialize_user_with_profile(user),
            "welcome_email_sent": welcome_sent,
        }
    ), 201


@auth_bp.post("/login")
@rate_limit(max_requests=25, window_seconds=60, key_prefix="login")
def login():
    payload = request.get_json(silent=True) or {}
    email, email_err = normalize_email(payload.get("email"))
    password = payload.get("password") or ""

    if email_err or not password:
        return jsonify({"error": "Valid email and password are required"}), 400

    try:
        user = User.query.filter_by(email=email).first()
    except SQLAlchemyError as exc:
        return _db_unavailable_response(exc)
    if not user or not user.check_password(password):
        return jsonify({"error": "Invalid email or password"}), 401

    if not user.is_active:
        return jsonify({"error": "Account has been deactivated. Contact an administrator."}), 403

    now = datetime.now(timezone.utc).replace(tzinfo=None)
    user.last_login_at = now
    user.login_count = (user.login_count or 0) + 1
    db.session.add(
        LoginHistory(user_id=user.id, logged_in_at=now, ip_address=get_client_ip())
    )
    db.session.commit()

    access_token = create_access_token(
        identity=str(user.id), additional_claims={"role": user.role}
    )
    return jsonify(
        {
            "message": "Login successful",
            "access_token": access_token,
            "user": _serialize_user_with_profile(user),
        }
    ), 200


@auth_bp.post("/logout")
@jwt_required()
def logout():
    jwt_data = get_jwt()
    jti = jwt_data.get("jti")
    if jti and not RevokedToken.query.filter_by(jti=jti).first():
        db.session.add(RevokedToken(jti=jti))
        db.session.commit()
    return jsonify({"message": "Logged out successfully"}), 200


@auth_bp.get("/me")
@roles_required()
def me():
    user = get_current_user()
    return jsonify({"user": _serialize_user_with_profile(user)}), 200


@auth_bp.post("/forgot-password")
@rate_limit(max_requests=10, window_seconds=60, key_prefix="forgot")
def forgot_password():
    payload = request.get_json(silent=True) or {}
    email, email_err = normalize_email(payload.get("email"))
    if email_err:
        return jsonify({"error": "Valid email is required"}), 400

    user = User.query.filter_by(email=email).first()
    response_body = {
        "message": "If an account exists for that email, a password reset token has been generated."
    }
    if user:
        raw_token = secrets.token_urlsafe(32)
        user.reset_token_hash = hashlib.sha256(raw_token.encode("utf-8")).hexdigest()
        user.reset_token_expires_at = (
            datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(minutes=30)
        )
        db.session.commit()
        if current_app.config.get("ENV") == "development" or current_app.debug or current_app.testing:
            response_body["dev_reset_token"] = raw_token

    return jsonify(response_body), 200


@auth_bp.post("/reset-password")
@rate_limit(max_requests=10, window_seconds=60, key_prefix="reset")
def reset_password():
    payload = request.get_json(silent=True) or {}
    token = (payload.get("token") or "").strip()
    new_password = payload.get("new_password") or ""

    if not token or len(new_password) < 8:
        return jsonify({"error": "Valid reset token and password (min 8 chars) required"}), 400

    token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    user = User.query.filter_by(reset_token_hash=token_hash).first()
    if not user or not user.reset_token_expires_at or user.reset_token_expires_at < now:
        return jsonify({"error": "Invalid or expired reset token"}), 400

    user.set_password(new_password)
    user.reset_token_hash = None
    user.reset_token_expires_at = None
    db.session.commit()
    return jsonify({"message": "Password updated successfully. You can now log in."}), 200


@auth_bp.put("/change-password")
@roles_required()
def change_password():
    user = get_current_user()
    payload = request.get_json(silent=True) or {}
    current_pw = payload.get("current_password") or ""
    new_pw = payload.get("new_password") or ""
    if not user.check_password(current_pw):
        return jsonify({"error": "Current password is incorrect"}), 400
    if len(new_pw) < 8:
        return jsonify({"error": "New password must be at least 8 characters"}), 400
    user.set_password(new_pw)
    db.session.commit()
    return jsonify({"message": "Password changed successfully"}), 200
