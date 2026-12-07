from flask import Blueprint, jsonify, request
from app.extensions import db
from app.middleware.auth import get_current_user, roles_required
from app.models import Report
from app.services.notification_service import notify_admins

reports_bp = Blueprint("reports", __name__)

ALLOWED_REPORT_TYPES = {
    "recommendation_rating",
    "club_issue",
    "expired_opportunity",
    "inappropriate_application",
    "platform_suggestion",
}


@reports_bp.post("")
@roles_required("student", "club_head", "admin")
def create_report():
    user = get_current_user()
    payload = request.get_json(silent=True) or {}

    report_type = (payload.get("report_type") or "platform_suggestion").strip()
    subject = (payload.get("subject") or "").strip()
    description = (payload.get("description") or "").strip()

    if report_type not in ALLOWED_REPORT_TYPES:
        return jsonify({"error": f"report_type must be one of {sorted(ALLOWED_REPORT_TYPES)}"}), 400
    if len(subject) < 3 or len(description) < 5:
        return jsonify({"error": "subject and description are required"}), 400

    report = Report(
        reporter_id=user.id,
        report_type=report_type,
        target_type=(payload.get("target_type") or "").strip() or None,
        target_id=payload.get("target_id"),
        subject=subject,
        description=description,
        status="Open",
    )
    db.session.add(report)
    db.session.flush()

    notify_admins(
        title="New Report Submitted",
        message=f"{user.full_name} ({user.role}) submitted: {subject}",
        notif_type="reported_content",
        related_entity_type="report",
        related_entity_id=report.id,
    )
    db.session.commit()
    return jsonify({"message": "Report submitted", "report": report.to_dict()}), 201


@reports_bp.get("/my")
@roles_required("student", "club_head", "admin")
def my_reports():
    user = get_current_user()
    reports = Report.query.filter_by(reporter_id=user.id).order_by(Report.created_at.desc()).all()
    return jsonify({"reports": [r.to_dict() for r in reports]}), 200
