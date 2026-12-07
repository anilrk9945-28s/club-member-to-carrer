from app.extensions import db
from app.models import Club, ClubHeadProfile, User
from app.utils.validators import normalize_email


def get_club_leader_email(club: Club) -> str | None:
    if club.leader_email:
        return club.leader_email
    if club.club_head and club.club_head.user:
        return club.club_head.user.email
    return None


def assign_manual_leader_email(
    club: Club,
    raw_email: str | None,
    leader_name: str | None = None,
    allow_promote_existing_user: bool = False,
) -> str | None:
    """Validate and assign a manually entered club leader email to a club.

    Returns an error string if invalid, else None.
    """
    if raw_email is None:
        return None

    trimmed = raw_email.strip()
    if not trimmed:
        club.leader_email = None
        if leader_name is not None:
            club.leader_name = leader_name.strip() or None
        return None

    norm_email, err = normalize_email(trimmed)
    if err or not norm_email:
        return err or "Invalid club leader email address"

    club.leader_email = norm_email
    if leader_name is not None:
        club.leader_name = leader_name.strip() or club.leader_name

    # If a user account with that email already exists, link their ClubHeadProfile
    if allow_promote_existing_user:
        existing_user = User.query.filter_by(email=norm_email).first()
        if existing_user and existing_user.role != "admin":
            if existing_user.role == "student":
                existing_user.role = "club_head"
            if not existing_user.club_head_profile:
                profile = ClubHeadProfile(
                    user_id=existing_user.id,
                    designation="Club Head",
                )
                db.session.add(profile)
                db.session.flush()
            else:
                profile = existing_user.club_head_profile
            club.club_head_id = profile.id
            if not club.leader_name:
                club.leader_name = existing_user.full_name

    return None
