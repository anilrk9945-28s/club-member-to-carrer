from app.extensions import db
from app.models.base import utcnow


class Club(db.Model):
    __tablename__ = "clubs"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(150), nullable=False, unique=True, index=True)
    slug = db.Column(db.String(160), nullable=False, unique=True, index=True)
    logo_url = db.Column(db.String(500), nullable=True)
    category = db.Column(db.String(80), nullable=False, index=True)
    description = db.Column(db.Text, nullable=False)
    activities = db.Column(db.JSON, nullable=False, default=list)
    interests = db.Column(db.JSON, nullable=False, default=list)
    club_head_id = db.Column(
        db.Integer, db.ForeignKey("club_head_profiles.id", ondelete="SET NULL"), nullable=True
    )
    leader_name = db.Column(db.String(150), nullable=True)
    leader_email = db.Column(db.String(191), nullable=True, index=True)
    department_eligibility = db.Column(db.JSON, nullable=False, default=list)
    academic_eligibility = db.Column(db.JSON, nullable=False, default=list)
    meeting_schedule = db.Column(db.String(200), nullable=True)
    expected_hours_per_week = db.Column(db.Integer, nullable=False, default=4)
    application_deadline = db.Column(db.Date, nullable=True)
    status = db.Column(db.String(30), nullable=False, default="Open", index=True)
    approval_status = db.Column(db.String(30), nullable=False, default="Approved", index=True)
    is_beginner_friendly = db.Column(db.Boolean, nullable=False, default=True)
    experience_level = db.Column(db.String(40), nullable=False, default="All")
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)
    updated_at = db.Column(db.DateTime, nullable=False, default=utcnow, onupdate=utcnow)

    club_head = db.relationship("ClubHeadProfile", back_populates="clubs")
    requirements = db.relationship(
        "ClubRequirement", back_populates="club", cascade="all, delete-orphan"
    )
    positions = db.relationship(
        "ClubPosition", back_populates="club", cascade="all, delete-orphan"
    )
    applications = db.relationship(
        "Application", back_populates="club", cascade="all, delete-orphan"
    )

    def to_dict(self, include_details: bool = False) -> dict:
        open_positions = [p for p in self.positions if p.status == "Open"]
        data = {
            "id": self.id,
            "name": self.name,
            "slug": self.slug,
            "logo_url": self.logo_url,
            "category": self.category,
            "description": self.description,
            "activities": self.activities or [],
            "interests": self.interests or [],
            "club_head_id": self.club_head_id,
            "club_head_name": (
                self.leader_name
                or (
                    self.club_head.user.full_name
                    if self.club_head and self.club_head.user
                    else None
                )
            ),
            "club_head_email": (
                self.leader_email
                or (
                    self.club_head.user.email
                    if self.club_head and self.club_head.user
                    else None
                )
            ),
            "leader_name": self.leader_name,
            "leader_email": self.leader_email,
            "department_eligibility": self.department_eligibility or [],
            "academic_eligibility": self.academic_eligibility or [],
            "meeting_schedule": self.meeting_schedule,
            "expected_hours_per_week": self.expected_hours_per_week,
            "application_deadline": (
                self.application_deadline.isoformat() if self.application_deadline else None
            ),
            "status": self.status,
            "approval_status": self.approval_status,
            "is_beginner_friendly": self.is_beginner_friendly,
            "experience_level": self.experience_level,
            "open_positions_count": len(open_positions),
            "skills_required": [r.to_dict() for r in self.requirements],
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
        if include_details:
            data["positions"] = [p.to_dict() for p in self.positions]
        return data


class ClubRequirement(db.Model):
    __tablename__ = "club_requirements"
    __table_args__ = (
        db.UniqueConstraint("club_id", "skill_id", name="uq_club_requirement_skill"),
    )

    id = db.Column(db.Integer, primary_key=True)
    club_id = db.Column(
        db.Integer, db.ForeignKey("clubs.id", ondelete="CASCADE"), nullable=False, index=True
    )
    skill_id = db.Column(
        db.Integer, db.ForeignKey("skills.id", ondelete="CASCADE"), nullable=False, index=True
    )
    required_proficiency = db.Column(db.String(30), nullable=False, default="Beginner")
    weight_importance = db.Column(db.Float, nullable=False, default=1.0)
    is_mandatory = db.Column(db.Boolean, nullable=False, default=False)
    learning_resources = db.Column(db.JSON, nullable=False, default=list)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)
    updated_at = db.Column(db.DateTime, nullable=False, default=utcnow, onupdate=utcnow)

    club = db.relationship("Club", back_populates="requirements")
    skill = db.relationship("Skill")

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "club_id": self.club_id,
            "skill_id": self.skill_id,
            "skill_name": self.skill.name if self.skill else None,
            "skill_category": self.skill.category if self.skill else None,
            "required_proficiency": self.required_proficiency,
            "weight_importance": self.weight_importance,
            "is_mandatory": self.is_mandatory,
            "learning_resources": self.learning_resources or [],
        }


class ClubPosition(db.Model):
    __tablename__ = "club_positions"

    id = db.Column(db.Integer, primary_key=True)
    club_id = db.Column(
        db.Integer, db.ForeignKey("clubs.id", ondelete="CASCADE"), nullable=False, index=True
    )
    title = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text, nullable=False)
    required_skills = db.Column(db.JSON, nullable=False, default=list)
    min_proficiency = db.Column(db.String(30), nullable=False, default="Beginner")
    total_slots = db.Column(db.Integer, nullable=False, default=3)
    filled_slots = db.Column(db.Integer, nullable=False, default=0)
    application_deadline = db.Column(db.Date, nullable=True)
    status = db.Column(db.String(30), nullable=False, default="Open", index=True)
    experience_level = db.Column(db.String(40), nullable=False, default="Beginner")
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)
    updated_at = db.Column(db.DateTime, nullable=False, default=utcnow, onupdate=utcnow)

    club = db.relationship("Club", back_populates="positions")
    applications = db.relationship(
        "Application", back_populates="position", cascade="all, delete-orphan"
    )

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "club_id": self.club_id,
            "club_name": self.club.name if self.club else None,
            "club_category": self.club.category if self.club else None,
            "title": self.title,
            "description": self.description,
            "required_skills": self.required_skills or [],
            "min_proficiency": self.min_proficiency,
            "total_slots": self.total_slots,
            "filled_slots": self.filled_slots,
            "remaining_slots": max(0, (self.total_slots or 0) - (self.filled_slots or 0)),
            "application_deadline": (
                self.application_deadline.isoformat() if self.application_deadline else None
            ),
            "status": self.status,
            "experience_level": self.experience_level,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
