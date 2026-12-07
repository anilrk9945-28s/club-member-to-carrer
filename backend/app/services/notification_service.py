from app.extensions import db
from app.models import Notification, User


def create_notification(
    user_id: int,
    title: str,
    message: str,
    notif_type: str = "info",
    related_entity_type: str | None = None,
    related_entity_id: int | None = None,
    commit: bool = False,
) -> Notification:
    notif = Notification(
        user_id=user_id,
        title=title[:180],
        message=message,
        type=notif_type[:60],
        related_entity_type=related_entity_type,
        related_entity_id=related_entity_id,
    )
    db.session.add(notif)
    if commit:
        db.session.commit()
    return notif


def notify_admins(
    title: str,
    message: str,
    notif_type: str = "admin_alert",
    related_entity_type: str | None = None,
    related_entity_id: int | None = None,
    commit: bool = False,
) -> list[Notification]:
    admins = User.query.filter_by(role="admin", is_active=True).all()
    created = []
    for admin in admins:
        created.append(
            create_notification(
                user_id=admin.id,
                title=title,
                message=message,
                notif_type=notif_type,
                related_entity_type=related_entity_type,
                related_entity_id=related_entity_id,
                commit=False,
            )
        )
    if commit:
        db.session.commit()
    return created
