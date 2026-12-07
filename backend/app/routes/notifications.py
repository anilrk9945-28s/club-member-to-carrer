from datetime import datetime, timezone
from flask import Blueprint, jsonify, request
from app.extensions import db
from app.middleware.auth import get_current_user, roles_required
from app.models import Notification

notifications_bp = Blueprint("notifications", __name__)


@notifications_bp.get("")
@roles_required()
def list_notifications():
    user = get_current_user()
    unread_only = request.args.get("unread_only", "false").lower() in {"true", "1"}
    query = Notification.query.filter_by(user_id=user.id)
    if unread_only:
        query = query.filter_by(is_read=False)

    items = query.order_by(Notification.created_at.desc()).limit(50).all()
    unread_count = Notification.query.filter_by(user_id=user.id, is_read=False).count()
    return jsonify(
        {
            "notifications": [n.to_dict() for n in items],
            "unread_count": unread_count,
        }
    ), 200


@notifications_bp.patch("/<int:notif_id>/read")
@roles_required()
def mark_notification_read(notif_id: int):
    user = get_current_user()
    notif = Notification.query.filter_by(id=notif_id, user_id=user.id).first_or_404()
    notif.is_read = True
    notif.read_at = datetime.now(timezone.utc).replace(tzinfo=None)
    db.session.commit()
    return jsonify({"message": "Notification marked as read", "notification": notif.to_dict()}), 200


@notifications_bp.patch("/read-all")
@roles_required()
def mark_all_notifications_read():
    user = get_current_user()
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    Notification.query.filter_by(user_id=user.id, is_read=False).update(
        {"is_read": True, "read_at": now}
    )
    db.session.commit()
    return jsonify({"message": "All notifications marked as read"}), 200
