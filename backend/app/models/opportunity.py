from datetime import date
from app.extensions import db
from app.models.base import utcnow


class Opportunity(db.Model):
    __tablename__ = "opportunities"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False, index=True)
    description = db.Column(db.Text, nullable=False)
    organizer = db.Column(db.String(150), nullable=False)
    category = db.Column(db.String(80), nullable=False, index=True)
    registration_link = db.Column(db.String(500), nullable=True)
    start_date = db.Column(db.Date, nullable=False)
    end_date = db.Column(db.Date, nullable=False)
    registration_deadline = db.Column(db.Date, nullable=False, index=True)
    eligibility = db.Column(db.String(255), nullable=False, default="All college students")
    required_skills = db.Column(db.JSON, nullable=False, default=list)
    mode = db.Column(db.String(30), nullable=False, default="Online")
    location = db.Column(db.String(180), nullable=True)
    is_approved = db.Column(db.Boolean, nullable=False, default=True, index=True)
    created_by = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)
    updated_at = db.Column(db.DateTime, nullable=False, default=utcnow, onupdate=utcnow)

    creator = db.relationship("User")
    saved_by = db.relationship(
        "SavedOpportunity", back_populates="opportunity", cascade="all, delete-orphan"
    )

    @property
    def is_expired(self) -> bool:
        return bool(self.registration_deadline and self.registration_deadline < date.today())

    def to_dict(self, is_saved: bool = False) -> dict:
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "organizer": self.organizer,
            "category": self.category,
            "registration_link": self.registration_link,
            "start_date": self.start_date.isoformat() if self.start_date else None,
            "end_date": self.end_date.isoformat() if self.end_date else None,
            "registration_deadline": (
                self.registration_deadline.isoformat() if self.registration_deadline else None
            ),
            "eligibility": self.eligibility,
            "required_skills": self.required_skills or [],
            "mode": self.mode,
            "location": self.location,
            "is_approved": self.is_approved,
            "is_expired": self.is_expired,
            "is_saved": is_saved,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class SavedOpportunity(db.Model):
    __tablename__ = "saved_opportunities"
    __table_args__ = (
        db.UniqueConstraint(
            "student_profile_id", "opportunity_id", name="uq_student_saved_opportunity"
        ),
    )

    id = db.Column(db.Integer, primary_key=True)
    student_profile_id = db.Column(
        db.Integer,
        db.ForeignKey("student_profiles.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    opportunity_id = db.Column(
        db.Integer,
        db.ForeignKey("opportunities.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)
    updated_at = db.Column(db.DateTime, nullable=False, default=utcnow, onupdate=utcnow)

    student_profile = db.relationship("StudentProfile", back_populates="saved_opportunities")
    opportunity = db.relationship("Opportunity", back_populates="saved_by")

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "student_profile_id": self.student_profile_id,
            "opportunity_id": self.opportunity_id,
            "opportunity": self.opportunity.to_dict(is_saved=True) if self.opportunity else None,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
