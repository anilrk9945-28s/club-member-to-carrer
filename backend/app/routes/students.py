from flask import Blueprint, jsonify, request
from app.extensions import db
from app.middleware.auth import get_current_user, roles_required
from app.models import (
    Availability,
    PROFICIENCY_LEVELS,
    Skill,
    SkillGapProgress,
    StudentProfile,
    StudentSkill,
    User,
)
from app.services.skill_gap_service import analyze_interest_expert_skill_gaps
from app.utils.validators import paginate_query, slugify, validate_url

students_bp = Blueprint("students", __name__)
skills_bp = Blueprint("skills", __name__)


@skills_bp.get("")
def list_skills():
    search = (request.args.get("search") or "").strip().lower()
    category = (request.args.get("category") or "").strip()
    query = Skill.query
    if category:
        query = query.filter(Skill.category == category)
    if search:
        query = query.filter(Skill.name.ilike(f"%{search}%"))
    skills = query.order_by(Skill.name.asc()).all()
    return jsonify({"skills": [s.to_dict() for s in skills]}), 200


@skills_bp.post("")
@roles_required("admin", "club_head")
def create_skill():
    payload = request.get_json(silent=True) or {}
    name = (payload.get("name") or "").strip()
    if len(name) < 2:
        return jsonify({"error": "Skill name is required"}), 400
    slug = slugify(name)
    if Skill.query.filter((Skill.name.ilike(name)) | (Skill.slug == slug)).first():
        return jsonify({"error": "Skill already exists"}), 409

    skill = Skill(
        name=name,
        slug=slug,
        category=(payload.get("category") or "Technical").strip(),
        description=(payload.get("description") or "").strip() or None,
    )
    db.session.add(skill)
    db.session.commit()
    return jsonify({"skill": skill.to_dict()}), 201


@students_bp.get("/profile")
@roles_required("student")
def get_my_profile():
    user = get_current_user()
    profile = user.student_profile
    if not profile:
        profile = StudentProfile(user_id=user.id)
        db.session.add(profile)
        db.session.commit()
    return jsonify({"profile": profile.to_dict(include_relations=True)}), 200


@students_bp.put("/profile")
@roles_required("student")
def update_my_profile():
    user = get_current_user()
    profile = user.student_profile
    if not profile:
        profile = StudentProfile(user_id=user.id)
        db.session.add(profile)
        db.session.flush()

    payload = request.get_json(silent=True) or {}

    if "full_name" in payload and (payload.get("full_name") or "").strip():
        user.full_name = payload["full_name"].strip()

    for link_field in ("github_url", "portfolio_url", "profile_picture_url"):
        if link_field in payload and not validate_url(payload.get(link_field)):
            return jsonify({"error": f"{link_field} must start with http:// or https://"}), 400

    for text_field in (
        "phone",
        "college",
        "department",
        "academic_year",
        "bio",
        "profile_picture_url",
        "previous_experience",
        "github_url",
        "portfolio_url",
    ):
        if text_field in payload:
            val = payload.get(text_field)
            setattr(profile, text_field, val.strip() if isinstance(val, str) and val.strip() else None)

    if "interests" in payload and isinstance(payload["interests"], list):
        profile.interests = [str(i).strip() for i in payload["interests"] if str(i).strip()]

    if "preferred_categories" in payload and isinstance(payload["preferred_categories"], list):
        profile.preferred_categories = [
            str(c).strip() for c in payload["preferred_categories"] if str(c).strip()
        ]

    if "projects" in payload and isinstance(payload["projects"], list):
        cleaned_projects = []
        for proj in payload["projects"]:
            if isinstance(proj, dict) and (proj.get("title") or "").strip():
                cleaned_projects.append(
                    {
                        "title": str(proj.get("title")).strip(),
                        "description": str(proj.get("description") or "").strip(),
                        "link": str(proj.get("link") or "").strip(),
                        "tech_stack": proj.get("tech_stack") or [],
                    }
                )
        profile.projects = cleaned_projects

    if "weekly_availability_hours" in payload:
        try:
            hours = max(0, min(80, int(payload["weekly_availability_hours"] or 0)))
            profile.weekly_availability_hours = hours
        except (TypeError, ValueError):
            return jsonify({"error": "weekly_availability_hours must be an integer"}), 400

    if "availability_slots" in payload and isinstance(payload["availability_slots"], list):
        Availability.query.filter_by(student_profile_id=profile.id).delete()
        for slot in payload["availability_slots"]:
            if isinstance(slot, dict) and slot.get("day_of_week"):
                db.session.add(
                    Availability(
                        student_profile_id=profile.id,
                        day_of_week=str(slot.get("day_of_week"))[:20],
                        start_time=str(slot.get("start_time") or "17:00")[:20],
                        end_time=str(slot.get("end_time") or "19:00")[:20],
                        hours_per_week=max(1, int(slot.get("hours_per_week") or 2)),
                        preferred_mode=str(slot.get("preferred_mode") or "Hybrid")[:30],
                    )
                )

    db.session.commit()

    from app.services.recommendation_service import email_matching_opportunities_to_student

    email_sent, email_status, match_count = email_matching_opportunities_to_student(profile, limit=5)
    return jsonify(
        {
            "message": "Profile updated successfully",
            "profile": profile.to_dict(include_relations=True),
            "opportunities_email_sent": email_sent,
            "opportunities_email_status": email_status,
            "matched_opportunities_count": match_count,
        }
    ), 200


@students_bp.get("")
@roles_required("admin", "club_head")
def list_students():
    search = (request.args.get("search") or "").strip()
    department = (request.args.get("department") or "").strip()
    skill_name = (request.args.get("skill") or "").strip()

    query = StudentProfile.query.join(User, StudentProfile.user_id == User.id).filter(
        User.is_active.is_(True)
    )
    if department:
        query = query.filter(StudentProfile.department.ilike(f"%{department}%"))
    if search:
        query = query.filter(
            (User.full_name.ilike(f"%{search}%")) | (User.email.ilike(f"%{search}%"))
        )
    if skill_name:
        query = (
            query.join(StudentSkill, StudentProfile.id == StudentSkill.student_profile_id)
            .join(Skill, StudentSkill.skill_id == Skill.id)
            .filter(Skill.name.ilike(f"%{skill_name}%"))
        )

    items, meta = paginate_query(query.order_by(StudentProfile.updated_at.desc()))
    return jsonify(
        {
            "students": [s.to_dict(include_relations=True) for s in items],
            "pagination": meta,
        }
    ), 200


@students_bp.get("/<int:student_profile_id>")
@roles_required("admin", "club_head", "student")
def get_student_detail(student_profile_id: int):
    user = get_current_user()
    profile = StudentProfile.query.get_or_404(student_profile_id)
    if user.role == "student" and profile.user_id != user.id:
        return jsonify({"error": "Forbidden"}), 403
    return jsonify({"student": profile.to_dict(include_relations=True)}), 200


@students_bp.get("/skills")
@roles_required("student")
def get_my_skills():
    user = get_current_user()
    profile = user.student_profile
    return jsonify({"skills": [s.to_dict() for s in profile.skills]}), 200


@students_bp.post("/skills")
@roles_required("student")
def add_or_update_student_skill():
    user = get_current_user()
    profile = user.student_profile
    payload = request.get_json(silent=True) or {}

    proficiency = payload.get("proficiency") or "Beginner"
    if proficiency not in PROFICIENCY_LEVELS:
        return jsonify({"error": f"Proficiency must be one of {PROFICIENCY_LEVELS}"}), 400

    skill = None
    if payload.get("skill_id"):
        skill = Skill.query.get(payload["skill_id"])
    elif payload.get("skill_name"):
        name = str(payload["skill_name"]).strip()
        skill = Skill.query.filter(Skill.name.ilike(name)).first()
        if not skill and len(name) >= 2:
            skill = Skill(
                name=name,
                slug=slugify(name),
                category=(payload.get("category") or "Technical").strip(),
            )
            db.session.add(skill)
            db.session.flush()

    if not skill:
        return jsonify({"error": "Valid skill_id or skill_name is required"}), 400

    try:
        years = max(0.0, float(payload.get("years_experience") or 0.5))
    except (TypeError, ValueError):
        years = 0.5

    existing = StudentSkill.query.filter_by(
        student_profile_id=profile.id, skill_id=skill.id
    ).first()
    if existing:
        existing.proficiency = proficiency
        existing.years_experience = years
        record = existing
    else:
        record = StudentSkill(
            student_profile_id=profile.id,
            skill_id=skill.id,
            proficiency=proficiency,
            years_experience=years,
        )
        db.session.add(record)

    db.session.commit()

    from app.services.recommendation_service import email_matching_opportunities_to_student

    email_sent, email_status, match_count = email_matching_opportunities_to_student(profile, limit=5)
    return jsonify(
        {
            "message": "Skill saved",
            "skill": record.to_dict(),
            "opportunities_email_sent": email_sent,
            "opportunities_email_status": email_status,
            "matched_opportunities_count": match_count,
        }
    ), 201


@students_bp.delete("/skills/<int:student_skill_id>")
@roles_required("student")
def remove_student_skill(student_skill_id: int):
    user = get_current_user()
    record = StudentSkill.query.filter_by(
        id=student_skill_id, student_profile_id=user.student_profile.id
    ).first()
    if not record:
        return jsonify({"error": "Skill not found"}), 404
    db.session.delete(record)
    db.session.commit()
    return jsonify({"message": "Skill removed"}), 200


@students_bp.get("/skill-gaps/my")
@roles_required("student")
def get_my_interest_skill_gaps():
    user = get_current_user()
    profile = user.student_profile
    report = analyze_interest_expert_skill_gaps(profile)
    return jsonify({"skill_gap_report": report}), 200


@students_bp.post("/skill-gaps/complete")
@roles_required("student")
def mark_skill_gap_completed():
    user = get_current_user()
    profile = user.student_profile
    payload = request.get_json(silent=True) or {}
    skill_name = (payload.get("skill_name") or "").strip()
    domain = (payload.get("domain") or "").strip() or None
    notes = (payload.get("notes") or "").strip() or None

    if len(skill_name) < 2:
        return jsonify({"error": "skill_name is required"}), 400

    matched_skill = Skill.query.filter(Skill.name.ilike(skill_name)).first()
    canonical_name = matched_skill.name if matched_skill else skill_name

    existing = SkillGapProgress.query.filter(
        SkillGapProgress.student_profile_id == profile.id,
        SkillGapProgress.skill_name.ilike(canonical_name),
    ).first()
    if existing:
        existing.is_completed = True
        existing.domain = domain or existing.domain
        existing.notes = notes or existing.notes
    else:
        db.session.add(
            SkillGapProgress(
                student_profile_id=profile.id,
                skill_id=matched_skill.id if matched_skill else None,
                skill_name=canonical_name,
                domain=domain,
                is_completed=True,
                notes=notes,
            )
        )

    # Optionally add skill at Intermediate if not yet registered, keeping Reopen reversible
    if payload.get("upgrade_skill", True):
        if not matched_skill:
            matched_skill = Skill(
                name=canonical_name,
                slug=slugify(canonical_name),
                category=domain or "Technical",
            )
            db.session.add(matched_skill)
            db.session.flush()
        stu_skill = StudentSkill.query.filter_by(
            student_profile_id=profile.id, skill_id=matched_skill.id
        ).first()
        if not stu_skill:
            db.session.add(
                StudentSkill(
                    student_profile_id=profile.id,
                    skill_id=matched_skill.id,
                    proficiency="Intermediate",
                    years_experience=1.0,
                )
            )

    db.session.commit()
    report = analyze_interest_expert_skill_gaps(profile)
    return jsonify(
        {
            "message": f"Marked '{canonical_name}' as completed!",
            "skill_gap_report": report,
        }
    ), 200


@students_bp.delete("/skill-gaps/complete/<int:progress_id>")
@roles_required("student")
def reopen_skill_gap(progress_id: int):
    user = get_current_user()
    profile = user.student_profile
    row = SkillGapProgress.query.filter_by(
        id=progress_id, student_profile_id=profile.id
    ).first_or_404()
    db.session.delete(row)
    db.session.commit()
    report = analyze_interest_expert_skill_gaps(profile)
    return jsonify(
        {
            "message": "Skill gap reopened.",
            "skill_gap_report": report,
        }
    ), 200
