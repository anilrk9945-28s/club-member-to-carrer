from flask import Blueprint, jsonify, request
from app.extensions import db
from app.middleware.auth import get_current_user, roles_required, user_owns_club
from app.models import Club, ClubPosition, StudentProfile
from app.services.notification_service import create_notification
from app.utils.validators import parse_iso_date

positions_bp = Blueprint("positions", __name__)


@positions_bp.get("")
def list_positions():
    club_id = request.args.get("club_id", type=int)
    status = (request.args.get("status") or "").strip()
    experience_level = (request.args.get("experience_level") or "").strip()
    search = (request.args.get("search") or "").strip()

    query = ClubPosition.query.join(Club, ClubPosition.club_id == Club.id).filter(
        Club.approval_status == "Approved"
    )
    if club_id:
        query = query.filter(ClubPosition.club_id == club_id)
    if status in {"Open", "Closed", "Filled"}:
        query = query.filter(ClubPosition.status == status)
    if experience_level:
        query = query.filter(ClubPosition.experience_level.ilike(experience_level))
    if search:
        query = query.filter(
            (ClubPosition.title.ilike(f"%{search}%"))
            | (ClubPosition.description.ilike(f"%{search}%"))
        )

    positions = query.order_by(ClubPosition.created_at.desc()).all()
    return jsonify({"positions": [p.to_dict() for p in positions]}), 200


@positions_bp.post("")
@roles_required("admin", "club_head")
def create_position():
    user = get_current_user()
    payload = request.get_json(silent=True) or {}
    club_id = payload.get("club_id")
    club = Club.query.get_or_404(club_id)
    if not user_owns_club(user, club):
        return jsonify({"error": "You can only create positions for your assigned club"}), 403

    title = (payload.get("title") or "").strip()
    description = (payload.get("description") or "").strip()
    if len(title) < 2 or len(description) < 5:
        return jsonify({"error": "title and description are required"}), 400

    pos = ClubPosition(
        club_id=club.id,
        title=title,
        description=description,
        required_skills=payload.get("required_skills") or [],
        min_proficiency=payload.get("min_proficiency") or "Beginner",
        total_slots=max(1, int(payload.get("total_slots") or 3)),
        filled_slots=0,
        application_deadline=parse_iso_date(payload.get("application_deadline")),
        status="Open",
        experience_level=payload.get("experience_level") or "Beginner",
    )
    db.session.add(pos)
    db.session.flush()

    # Notify students whose skills or interests match the new position
    req_lower = {str(s).lower() for s in (pos.required_skills or [])}
    if req_lower:
        for stu in StudentProfile.query.all():
            stu_skills = {s.skill.name.lower() for s in stu.skills if s.skill}
            if stu_skills.intersection(req_lower):
                create_notification(
                    user_id=stu.user_id,
                    title=f"New Matching Position at {club.name}",
                    message=f"{club.name} opened '{pos.title}' matching your skill set.",
                    notif_type="matching_position",
                    related_entity_type="club",
                    related_entity_id=club.id,
                )

    db.session.commit()
    return jsonify({"message": "Position created", "position": pos.to_dict()}), 201


@positions_bp.put("/<int:position_id>")
@roles_required("admin", "club_head")
def update_position(position_id: int):
    user = get_current_user()
    pos = ClubPosition.query.get_or_404(position_id)
    if not user_owns_club(user, pos.club):
        return jsonify({"error": "Forbidden"}), 403

    payload = request.get_json(silent=True) or {}
    for field in ("title", "description", "min_proficiency", "experience_level"):
        if field in payload and payload[field] is not None:
            setattr(pos, field, str(payload[field]).strip())
    if "required_skills" in payload and isinstance(payload["required_skills"], list):
        pos.required_skills = payload["required_skills"]
    if "total_slots" in payload:
        pos.total_slots = max(1, int(payload["total_slots"] or 1))
    if "application_deadline" in payload:
        pos.application_deadline = parse_iso_date(payload["application_deadline"])
    if "status" in payload and payload["status"] in {"Open", "Closed", "Filled"}:
        pos.status = payload["status"]

    db.session.commit()
    return jsonify({"message": "Position updated", "position": pos.to_dict()}), 200


@positions_bp.delete("/<int:position_id>")
@roles_required("admin", "club_head")
def delete_position(position_id: int):
    user = get_current_user()
    pos = ClubPosition.query.get_or_404(position_id)
    if not user_owns_club(user, pos.club):
        return jsonify({"error": "Forbidden"}), 403

    db.session.delete(pos)
    db.session.commit()
    return jsonify({"message": "Position deleted"}), 200
