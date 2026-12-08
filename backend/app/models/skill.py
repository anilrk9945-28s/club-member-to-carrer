from app.extensions import db
from app.models.base import utcnow


PROFICIENCY_LEVELS = ("Beginner", "Intermediate", "Advanced")
PROFICIENCY_RANK = {"Beginner": 1, "Intermediate": 2, "Advanced": 3}


class Skill(db.Model):
    __tablename__ = "skills"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False, unique=True, index=True)
    slug = db.Column(db.String(120), nullable=False, unique=True, index=True)
    category = db.Column(db.String(80), nullable=False, default="Technical", index=True)
    description = db.Column(db.String(300), nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)
    updated_at = db.Column(db.DateTime, nullable=False, default=utcnow, onupdate=utcnow)

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "slug": self.slug,
            "category": self.category,
            "description": self.description,
        }


class StudentSkill(db.Model):
    __tablename__ = "student_skills"
    __table_args__ = (
        db.UniqueConstraint("student_profile_id", "skill_id", name="uq_student_skill"),
    )

    id = db.Column(db.Integer, primary_key=True)
    student_profile_id = db.Column(
        db.Integer,
        db.ForeignKey("student_profiles.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    skill_id = db.Column(
        db.Integer, db.ForeignKey("skills.id", ondelete="CASCADE"), nullable=False, index=True
    )
    proficiency = db.Column(db.String(30), nullable=False, default="Beginner")
    years_experience = db.Column(db.Float, nullable=False, default=0.5)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)
    updated_at = db.Column(db.DateTime, nullable=False, default=utcnow, onupdate=utcnow)

    student_profile = db.relationship("StudentProfile", back_populates="skills")
    skill = db.relationship("Skill")

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "student_profile_id": self.student_profile_id,
            "skill_id": self.skill_id,
            "skill_name": self.skill.name if self.skill else None,
            "skill_category": self.skill.category if self.skill else None,
            "proficiency": self.proficiency,
            "years_experience": self.years_experience,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Certificate(db.Model):
    __tablename__ = "certificates"

    id = db.Column(db.Integer, primary_key=True)
    student_profile_id = db.Column(
        db.Integer,
        db.ForeignKey("student_profiles.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    skill_id = db.Column(
        db.Integer, db.ForeignKey("skills.id", ondelete="SET NULL"), nullable=True
    )
    related_skill_name = db.Column(db.String(100), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    issuing_organization = db.Column(db.String(180), nullable=False)
    issue_date = db.Column(db.Date, nullable=False)
    file_path = db.Column(db.String(500), nullable=False)
    original_filename = db.Column(db.String(255), nullable=False)
    mime_type = db.Column(db.String(100), nullable=False)
    file_size_bytes = db.Column(db.Integer, nullable=False)
    verification_status = db.Column(
        db.String(30), nullable=False, default="Pending", index=True
    )
    reviewed_by = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    review_notes = db.Column(db.Text, nullable=True)
    reviewed_at = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)
    updated_at = db.Column(db.DateTime, nullable=False, default=utcnow, onupdate=utcnow)

    student_profile = db.relationship("StudentProfile", back_populates="certificates")
    skill = db.relationship("Skill")
    reviewer = db.relationship("User", foreign_keys=[reviewed_by])

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "student_profile_id": self.student_profile_id,
            "student_name": (
                self.student_profile.user.full_name
                if self.student_profile and self.student_profile.user
                else None
            ),
            "student_email": (
                self.student_profile.user.email
                if self.student_profile and self.student_profile.user
                else None
            ),
            "skill_id": self.skill_id,
            "related_skill": self.related_skill_name,
            "title": self.title,
            "issuing_organization": self.issuing_organization,
            "issue_date": self.issue_date.isoformat() if self.issue_date else None,
            "original_filename": self.original_filename,
            "mime_type": self.mime_type,
            "file_size_bytes": self.file_size_bytes,
            "download_url": f"/api/certificates/{self.id}/file",
            "verification_status": self.verification_status,
            "review_notes": self.review_notes,
            "reviewed_at": self.reviewed_at.isoformat() if self.reviewed_at else None,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class SkillGapProgress(db.Model):
    __tablename__ = "skill_gap_progress"
    __table_args__ = (
        db.UniqueConstraint(
            "student_profile_id", "skill_name", name="uq_student_skill_gap_progress"
        ),
    )

    id = db.Column(db.Integer, primary_key=True)
    student_profile_id = db.Column(
        db.Integer,
        db.ForeignKey("student_profiles.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    skill_id = db.Column(
        db.Integer, db.ForeignKey("skills.id", ondelete="SET NULL"), nullable=True
    )
    skill_name = db.Column(db.String(120), nullable=False, index=True)
    domain = db.Column(db.String(100), nullable=True)
    is_completed = db.Column(db.Boolean, nullable=False, default=True)
    notes = db.Column(db.String(300), nullable=True)
    completed_at = db.Column(db.DateTime, nullable=False, default=utcnow)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)
    updated_at = db.Column(db.DateTime, nullable=False, default=utcnow, onupdate=utcnow)

    student_profile = db.relationship("StudentProfile")
    skill = db.relationship("Skill")

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "student_profile_id": self.student_profile_id,
            "skill_id": self.skill_id,
            "skill_name": self.skill_name,
            "domain": self.domain,
            "is_completed": self.is_completed,
            "notes": self.notes,
            "completed_at": self.completed_at.isoformat() if self.completed_at else None,
        }
