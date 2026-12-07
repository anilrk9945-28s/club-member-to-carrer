from datetime import date
from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request
from app.extensions import db
from app.middleware.auth import get_client_ip, get_current_user, roles_required
from app.models import Opportunity, SavedOpportunity, StudentProfile, User
from app.services.audit_service import log_audit
from app.services.email_service import send_email
from app.services.notification_service import create_notification
from app.services.recommendation_service import (
    email_matching_opportunities_to_student,
    get_matching_opportunities_for_student,
    score_opportunity_for_student,
)
from app.utils.validators import paginate_query, parse_iso_date, validate_url

opportunities_bp = Blueprint("opportunities", __name__)


def _optional_user() -> User | None:
    try:
        verify_jwt_in_request(optional=True)
        ident = get_jwt_identity()
        return User.query.get(int(ident)) if ident else None
    except Exception:
        return None


@opportunities_bp.get("")
def list_opportunities():
    user = _optional_user()
    search = (request.args.get("search") or "").strip()
    category = (request.args.get("category") or "").strip()
    mode = (request.args.get("mode") or "").strip()
    include_expired = request.args.get("include_expired", "false").lower() in {"true", "1"}

    query = Opportunity.query
    if not (user and user.role == "admin"):
        query = query.filter(Opportunity.is_approved.is_(True))
    if not include_expired and not (user and user.role == "admin"):
        query = query.filter(Opportunity.registration_deadline >= date.today())
    if category:
        query = query.filter(Opportunity.category.ilike(category))
    if mode:
        query = query.filter(Opportunity.mode.ilike(mode))
    if search:
        query = query.filter(
            (Opportunity.title.ilike(f"%{search}%"))
            | (Opportunity.organizer.ilike(f"%{search}%"))
            | (Opportunity.description.ilike(f"%{search}%"))
        )

    saved_ids = set()
    recommended_opportunities = []
    if user and user.role == "student" and user.student_profile:
        saved_ids = {
            s.opportunity_id
            for s in SavedOpportunity.query.filter_by(
                student_profile_id=user.student_profile.id
            ).all()
        }
        recommended_opportunities = get_matching_opportunities_for_student(
            user.student_profile, limit=6, saved_ids=saved_ids
        )

    items, meta = paginate_query(query.order_by(Opportunity.registration_deadline.asc()))
    return jsonify(
        {
            "opportunities": [o.to_dict(is_saved=(o.id in saved_ids)) for o in items],
            "recommended_opportunities": recommended_opportunities,
            "pagination": meta,
        }
    ), 200


@opportunities_bp.get("/recommended")
@roles_required("student")
def recommended_opportunities():
    user = get_current_user()
    saved_ids = {
        s.opportunity_id
        for s in SavedOpportunity.query.filter_by(
            student_profile_id=user.student_profile.id
        ).all()
    }
    matches = get_matching_opportunities_for_student(
        user.student_profile, limit=12, saved_ids=saved_ids
    )
    return jsonify({"recommended_opportunities": matches}), 200


@opportunities_bp.post("/email-recommendations")
@roles_required("student")
def send_recommended_opportunities_email():
    user = get_current_user()
    sent, status, count = email_matching_opportunities_to_student(user.student_profile, limit=6)
    return jsonify(
        {
            "email_sent": sent,
            "email_status": status,
            "matched_count": count,
        }
    ), (200 if sent or count == 0 else 400)


@opportunities_bp.post("/<int:opp_id>/interest")
@roles_required("student")
def register_opportunity_interest(opp_id: int):
    user = get_current_user()
    opp = Opportunity.query.get_or_404(opp_id)
    if opp.is_expired:
        return jsonify({"error": "This opportunity's registration deadline has passed."}), 400

    # Auto-bookmark if not already saved
    existing_save = SavedOpportunity.query.filter_by(
        student_profile_id=user.student_profile.id, opportunity_id=opp.id
    ).first()
    if not existing_save:
        db.session.add(
            SavedOpportunity(student_profile_id=user.student_profile.id, opportunity_id=opp.id)
        )

    create_notification(
        user_id=user.id,
        title=f"Opportunity Registered: {opp.title}",
        message=f"You registered interest for '{opp.title}' ({opp.category}) by {opp.organizer}. Deadline: {opp.registration_deadline}.",
        notif_type="opportunity_registered",
        related_entity_type="opportunity",
        related_entity_id=opp.id,
    )
    db.session.commit()

    email_sent, email_status = send_email(
        user.email,
        f"Opportunity Details: {opp.title} — Club Connect",
        (
            f"Hello {user.full_name},\n\n"
            f"Here are the details for the out-of-college opportunity you selected:\n\n"
            f"Event: {opp.title}\n"
            f"Category: {opp.category}\n"
            f"Organizer: {opp.organizer}\n"
            f"Mode: {opp.mode} ({opp.location or 'External / Online'})\n"
            f"Dates: {opp.start_date} to {opp.end_date}\n"
            f"Registration Deadline: {opp.registration_deadline}\n"
            f"Eligibility: {opp.eligibility}\n"
            f"Required Skills: {', '.join(opp.required_skills or [])}\n"
            + (f"Registration Link: {opp.registration_link}\n" if opp.registration_link else "")
            + f"\nDescription:\n{opp.description}\n"
        ),
    )

    return jsonify(
        {
            "message": f"Registered for {opp.title}!",
            "is_saved": True,
            "email_sent": email_sent,
            "email_status": email_status,
        }
    ), 200


@opportunities_bp.post("")
@roles_required("admin")
def create_opportunity():
    user = get_current_user()
    payload = request.get_json(silent=True) or {}

    title = (payload.get("title") or "").strip()
    description = (payload.get("description") or "").strip()
    organizer = (payload.get("organizer") or "").strip()
    category = (payload.get("category") or "").strip()
    start_date = parse_iso_date(payload.get("start_date"))
    end_date = parse_iso_date(payload.get("end_date"))
    reg_deadline = parse_iso_date(payload.get("registration_deadline"))
    reg_link = (payload.get("registration_link") or "").strip() or None

    if not title or not description or not organizer or not category:
        return jsonify({"error": "title, description, organizer, and category are required"}), 400
    if not start_date or not end_date or not reg_deadline:
        return jsonify(
            {"error": "start_date, end_date, and registration_deadline (YYYY-MM-DD) are required"}
        ), 400
    if not validate_url(reg_link):
        return jsonify({"error": "registration_link must start with http:// or https://"}), 400

    opp = Opportunity(
        title=title,
        description=description,
        organizer=organizer,
        category=category,
        registration_link=reg_link,
        start_date=start_date,
        end_date=end_date,
        registration_deadline=reg_deadline,
        eligibility=(payload.get("eligibility") or "All college students").strip(),
        required_skills=payload.get("required_skills") or [],
        mode=payload.get("mode") if payload.get("mode") in {"Online", "Offline", "Hybrid"} else "Online",
        location=(payload.get("location") or "").strip() or None,
        is_approved=bool(payload.get("is_approved", True)),
        created_by=user.id,
    )
    db.session.add(opp)
    db.session.flush()

    matched_students = []
    if opp.is_approved:
        for stu in StudentProfile.query.all():
            score, reasons = score_opportunity_for_student(stu, opp)
            if score >= 20:
                create_notification(
                    user_id=stu.user_id,
                    title="New Matching Opportunity",
                    message=f"{opp.title} ({opp.category}) matches your profile ({'; '.join(reasons)}).",
                    notif_type="matching_opportunity",
                    related_entity_type="opportunity",
                    related_entity_id=opp.id,
                )
                matched_students.append((stu, reasons))

    log_audit(
        actor_id=user.id,
        action="opportunity_created",
        target_type="opportunity",
        target_id=opp.id,
        ip_address=get_client_ip(),
    )
    db.session.commit()

    emails_sent = 0
    for stu, reasons in matched_students:
        if stu.user and stu.user.email:
            sent, _ = send_email(
                stu.user.email,
                f"New Matching Opportunity: {opp.title} — Club Connect",
                (
                    f"Hello {stu.user.full_name},\n\n"
                    f"A new out-of-college opportunity matches your skills/interests ({'; '.join(reasons)}):\n\n"
                    f"Title: {opp.title}\n"
                    f"Category: {opp.category}\n"
                    f"Organizer: {opp.organizer}\n"
                    f"Mode: {opp.mode} ({opp.location or 'External'})\n"
                    f"Registration Deadline: {opp.registration_deadline}\n\n"
                    f"{opp.description}\n"
                ),
            )
            if sent:
                emails_sent += 1

    return jsonify(
        {
            "message": "Opportunity created",
            "opportunity": opp.to_dict(),
            "notified_students": len(matched_students),
            "emails_sent": emails_sent,
        }
    ), 201


@opportunities_bp.put("/<int:opp_id>")
@roles_required("admin")
def update_opportunity(opp_id: int):
    user = get_current_user()
    opp = Opportunity.query.get_or_404(opp_id)
    payload = request.get_json(silent=True) or {}

    for field in ("title", "description", "organizer", "category", "eligibility", "location", "mode"):
        if field in payload and payload[field] is not None:
            setattr(opp, field, str(payload[field]).strip())
    if "registration_link" in payload:
        if not validate_url(payload["registration_link"]):
            return jsonify({"error": "Invalid registration_link URL"}), 400
        opp.registration_link = (payload["registration_link"] or "").strip() or None
    if "required_skills" in payload and isinstance(payload["required_skills"], list):
        opp.required_skills = payload["required_skills"]
    for date_field in ("start_date", "end_date", "registration_deadline"):
        if date_field in payload and payload[date_field]:
            parsed = parse_iso_date(payload[date_field])
            if parsed:
                setattr(opp, date_field, parsed)
    if "is_approved" in payload:
        opp.is_approved = bool(payload["is_approved"])

    log_audit(
        actor_id=user.id,
        action="opportunity_updated",
        target_type="opportunity",
        target_id=opp.id,
        ip_address=get_client_ip(),
    )
    db.session.commit()
    return jsonify({"message": "Opportunity updated", "opportunity": opp.to_dict()}), 200


@opportunities_bp.delete("/<int:opp_id>")
@roles_required("admin")
def delete_opportunity(opp_id: int):
    user = get_current_user()
    opp = Opportunity.query.get_or_404(opp_id)
    log_audit(
        actor_id=user.id,
        action="opportunity_deleted",
        target_type="opportunity",
        target_id=opp.id,
        details={"title": opp.title},
        ip_address=get_client_ip(),
    )
    db.session.delete(opp)
    db.session.commit()
    return jsonify({"message": "Opportunity removed"}), 200


@opportunities_bp.post("/<int:opp_id>/save")
@roles_required("student")
def toggle_save_opportunity(opp_id: int):
    user = get_current_user()
    opp = Opportunity.query.get_or_404(opp_id)
    existing = SavedOpportunity.query.filter_by(
        student_profile_id=user.student_profile.id, opportunity_id=opp.id
    ).first()
    if existing:
        db.session.delete(existing)
        db.session.commit()
        return jsonify({"message": "Opportunity removed from saved", "is_saved": False}), 200

    saved = SavedOpportunity(student_profile_id=user.student_profile.id, opportunity_id=opp.id)
    db.session.add(saved)
    db.session.commit()
    return jsonify({"message": "Opportunity bookmarked", "is_saved": True}), 201


@opportunities_bp.get("/saved")
@roles_required("student")
def list_saved_opportunities():
    user = get_current_user()
    saved = (
        SavedOpportunity.query.filter_by(student_profile_id=user.student_profile.id)
        .order_by(SavedOpportunity.created_at.desc())
        .all()
    )
    return jsonify({"saved_opportunities": [s.to_dict() for s in saved]}), 200
