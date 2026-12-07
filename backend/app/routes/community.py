from datetime import datetime, timedelta, timezone
from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request
from app.models import LoginHistory, User

community_bp = Blueprint("community", __name__)


def _optional_current_user() -> User | None:
    try:
        verify_jwt_in_request(optional=True)
        ident = get_jwt_identity()
        return User.query.get(int(ident)) if ident else None
    except Exception:
        return None


@community_bp.get("/activity")
def community_activity():
    """Return new-user login metrics and existing/old users' login history, applied clubs, and skills/interests."""
    current_user = _optional_current_user()
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    cutoff_24h = now - timedelta(hours=24)
    cutoff_7d = now - timedelta(days=7)

    students = (
        User.query.filter_by(role="student", is_active=True)
        .order_by(User.created_at.asc())
        .all()
    )

    new_users_today = sum(1 for u in students if u.created_at and u.created_at >= cutoff_24h)
    new_users_this_week = sum(1 for u in students if u.created_at and u.created_at >= cutoff_7d)
    new_users_logged_in_today = sum(
        1
        for u in students
        if u.created_at
        and u.created_at >= cutoff_7d
        and u.last_login_at
        and u.last_login_at >= cutoff_24h
    )
    new_users_logged_in_total = sum(
        1
        for u in students
        if u.created_at and u.created_at >= cutoff_7d and (u.login_count or 0) > 0
    )
    active_logged_in_today = sum(
        1 for u in students if u.last_login_at and u.last_login_at >= cutoff_24h
    )
    total_login_sessions = LoginHistory.query.count()

    search = (request.args.get("search") or "").strip().lower()
    club_filter = (request.args.get("club") or "").strip().lower()
    skill_filter = (request.args.get("skill") or "").strip().lower()
    member_scope = (request.args.get("scope") or "all").strip().lower()  # all | old | new
    sort_by = (request.args.get("sort") or "oldest").strip().lower()  # oldest | recent_login

    rows = []
    for u in students:
        profile = u.student_profile
        is_new = bool(u.created_at and u.created_at >= cutoff_24h)

        if member_scope == "old" and (is_new or (current_user and u.id == current_user.id)):
            continue
        if member_scope == "new" and not is_new:
            continue

        skills = [
            {
                "skill_name": s.skill.name,
                "category": s.skill.category,
                "proficiency": s.proficiency,
            }
            for s in (profile.skills if profile else [])
            if s.skill is not None
        ]
        interests = list(profile.interests or []) if profile else []
        preferred_categories = list(profile.preferred_categories or []) if profile else []

        clubs_applied = [
            {
                "application_id": a.id,
                "club_id": a.club_id,
                "club_name": a.club.name if a.club else None,
                "club_category": a.club.category if a.club else None,
                "position_title": a.position.title if a.position else None,
                "status": a.status,
                "applied_at": a.applied_at.isoformat() if a.applied_at else None,
            }
            for a in (profile.applications if profile else [])
            if a.status != "Withdrawn"
        ]

        if search:
            haystack = " ".join(
                [
                    u.full_name or "",
                    (profile.department if profile else "") or "",
                    (profile.college if profile else "") or "",
                    " ".join(interests),
                    " ".join(s["skill_name"] for s in skills),
                    " ".join(c["club_name"] or "" for c in clubs_applied),
                ]
            ).lower()
            if search not in haystack:
                continue

        if club_filter:
            if not any(
                club_filter in (c["club_name"] or "").lower()
                or club_filter in (c["club_category"] or "").lower()
                for c in clubs_applied
            ):
                continue

        if skill_filter:
            skill_hay = " ".join(
                [s["skill_name"] for s in skills] + interests + preferred_categories
            ).lower()
            if skill_filter not in skill_hay:
                continue

        recent_logins = [
            h.logged_in_at.isoformat()
            for h in LoginHistory.query.filter_by(user_id=u.id)
            .order_by(LoginHistory.logged_in_at.desc())
            .limit(8)
            .all()
            if h.logged_in_at
        ]

        rows.append(
            {
                "id": u.id,
                "full_name": u.full_name,
                "is_current_user": bool(current_user and u.id == current_user.id),
                "member_type": "New User" if is_new else "Existing Member",
                "college": profile.college if profile else None,
                "department": profile.department if profile else None,
                "academic_year": profile.academic_year if profile else None,
                "joined_at": u.created_at.isoformat() if u.created_at else None,
                "last_login_at": u.last_login_at.isoformat() if u.last_login_at else None,
                "login_count": u.login_count or len(recent_logins),
                "recent_logins": recent_logins,
                "clubs_applied": clubs_applied,
                "skills": skills,
                "interests": interests,
                "preferred_categories": preferred_categories,
            }
        )

    if sort_by == "recent_login":
        rows.sort(
            key=lambda r: r["last_login_at"] or r["joined_at"] or "",
            reverse=True,
        )
    else:
        rows.sort(key=lambda r: r["joined_at"] or "")

    return jsonify(
        {
            "stats": {
                "total_registered_students": len(students),
                "new_users_today": new_users_today,
                "new_users_this_week": new_users_this_week,
                "new_users_logged_in_today": new_users_logged_in_today,
                "new_users_logged_in_total": new_users_logged_in_total,
                "active_logged_in_today": active_logged_in_today,
                "total_login_sessions": total_login_sessions,
            },
            "users_activity": rows,
        }
    ), 200
