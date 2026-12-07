from app.extensions import db
from app.models.base import utcnow


APPLICATION_STATUSES = (
    "Pending",
    "Under Review",
    "Shortlisted",
    "Selected",
    "Rejected",
    "Withdrawn",
)


class Application(db.Model):
    __tablename__ = "applications"
    __table_args__ = (
        db.UniqueConstraint(
            "student_profile_id", "position_id", name="uq_student_position_application"
        ),
    )

    id = db.Column(db.Integer, primary_key=True)
    student_profile_id = db.Column(
        db.Integer,
        db.ForeignKey("student_profiles.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    club_id = db.Column(
        db.Integer, db.ForeignKey("clubs.id", ondelete="CASCADE"), nullable=False, index=True
    )
    position_id = db.Column(
        db.Integer,
        db.ForeignKey("club_positions.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    short_introduction = db.Column(db.Text, nullable=False)
    relevant_skills = db.Column(db.JSON, nullable=False, default=list)
    portfolio_link = db.Column(db.String(300), nullable=True)
    certificate_ids = db.Column(db.JSON, nullable=False, default=list)
    status = db.Column(db.String(32), nullable=False, default="Pending", index=True)
    applied_at = db.Column(db.DateTime, nullable=False, default=utcnow)
    updated_at = db.Column(db.DateTime, nullable=False, default=utcnow, onupdate=utcnow)

    student_profile = db.relationship("StudentProfile", back_populates="applications")
    club = db.relationship("Club", back_populates="applications")
    position = db.relationship("ClubPosition", back_populates="applications")
    reviews = db.relationship(
        "ApplicationReview", back_populates="application", cascade="all, delete-orphan"
    )

    def to_dict(self, include_student: bool = False, include_reviews: bool = False) -> dict:
        data = {
            "id": self.id,
            "student_profile_id": self.student_profile_id,
            "club_id": self.club_id,
            "club_name": self.club.name if self.club else None,
            "club_category": self.club.category if self.club else None,
            "position_id": self.position_id,
            "position_title": self.position.title if self.position else None,
            "short_introduction": self.short_introduction,
            "relevant_skills": self.relevant_skills or [],
            "portfolio_link": self.portfolio_link,
            "certificate_ids": self.certificate_ids or [],
            "status": self.status,
            "applied_at": self.applied_at.isoformat() if self.applied_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
        if include_student and self.student_profile:
            data["student"] = self.student_profile.to_dict(include_relations=True)
        if include_reviews:
            data["reviews"] = [r.to_dict() for r in self.reviews]
        return data


class ApplicationReview(db.Model):
    __tablename__ = "application_reviews"

    id = db.Column(db.Integer, primary_key=True)
    application_id = db.Column(
        db.Integer,
        db.ForeignKey("applications.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    reviewer_id = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    decision = db.Column(db.String(32), nullable=False)
    internal_comments = db.Column(db.Text, nullable=True)
    rating = db.Column(db.Integer, nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)
    updated_at = db.Column(db.DateTime, nullable=False, default=utcnow, onupdate=utcnow)

    application = db.relationship("Application", back_populates="reviews")
    reviewer = db.relationship("User")

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "application_id": self.application_id,
            "reviewer_id": self.reviewer_id,
            "reviewer_name": self.reviewer.full_name if self.reviewer else None,
            "decision": self.decision,
            "internal_comments": self.internal_comments,
            "rating": self.rating,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
