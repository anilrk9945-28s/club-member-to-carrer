from abc import ABC, abstractmethod
from datetime import datetime, timezone
from app.extensions import db
from app.models import (
    Club,
    Opportunity,
    PROFICIENCY_RANK,
    RecommendationResult,
    StudentProfile,
)


class BaseRecommender(ABC):
    """Extensible recommender interface so an ML model can be plugged in later."""

    @abstractmethod
    def score_club(self, student: StudentProfile, club: Club) -> dict:
        raise NotImplementedError

    @abstractmethod
    def recommend_for_student(
        self, student: StudentProfile, clubs: list[Club], persist: bool = True
    ) -> list[dict]:
        raise NotImplementedError


class RuleBasedRecommender(BaseRecommender):
    """
    Deterministic rule-based recommendation engine.
    Weights:
      - Skill matching: 40%
      - Interest matching: 25%
      - Experience level: 15%
      - Previous participation: 10%
      - Availability: 10%
    """

    WEIGHTS = {
        "skill": 40.0,
        "interest": 25.0,
        "experience": 15.0,
        "participation": 10.0,
        "availability": 10.0,
    }

    @staticmethod
    def _norm(value: str) -> str:
        return (value or "").strip().lower()

    def _check_eligibility(self, student: StudentProfile, club: Club) -> tuple[bool, str]:
        dept_rules = [self._norm(d) for d in (club.department_eligibility or []) if d]
        year_rules = [self._norm(y) for y in (club.academic_eligibility or []) if y]

        if dept_rules and "all" not in dept_rules:
            student_dept = self._norm(student.department)
            if not student_dept:
                return (
                    False,
                    f"Department required ({', '.join(club.department_eligibility)}) — update your profile.",
                )
            if student_dept not in dept_rules:
                return (
                    False,
                    f"Restricted to departments: {', '.join(club.department_eligibility)}.",
                )

        if year_rules and "all" not in year_rules:
            student_year = self._norm(student.academic_year)
            if not student_year:
                return (
                    False,
                    f"Academic year required ({', '.join(club.academic_eligibility)}) — update your profile.",
                )
            if student_year not in year_rules:
                return (
                    False,
                    f"Restricted to academic years: {', '.join(club.academic_eligibility)}.",
                )

        return True, "Eligible"

    def _compute_skill_score(
        self, student: StudentProfile, club: Club
    ) -> tuple[float, list[dict], list[dict]]:
        requirements = club.requirements or []
        if not requirements:
            # Neutral partial credit only if student has skills, else 0 so empty profiles don't get inflated scores
            has_any_skill = len(student.skills or []) > 0
            return (24.0 if has_any_skill else 0.0), [], []

        # Map ONLY known skill_ids from student's verified/registered Skill records
        student_skill_map = {
            ss.skill_id: ss
            for ss in (student.skills or [])
            if ss.skill_id is not None and ss.skill is not None
        }

        total_weight = sum(max(0.1, float(req.weight_importance or 1.0)) for req in requirements)
        earned_weight = 0.0
        matching_skills: list[dict] = []
        missing_skills: list[dict] = []

        for req in requirements:
            if req.skill is None:
                continue
            req_weight = max(0.1, float(req.weight_importance or 1.0))
            req_rank = PROFICIENCY_RANK.get(req.required_proficiency, 1)
            student_skill = student_skill_map.get(req.skill_id)

            if student_skill is not None:
                stu_rank = PROFICIENCY_RANK.get(student_skill.proficiency, 1)
                if stu_rank >= req_rank:
                    factor = 1.0
                elif stu_rank == req_rank - 1:
                    factor = 0.65
                else:
                    factor = 0.35
                earned_weight += req_weight * factor
                matching_skills.append(
                    {
                        "skill_id": req.skill_id,
                        "skill_name": req.skill.name,
                        "student_proficiency": student_skill.proficiency,
                        "required_proficiency": req.required_proficiency,
                        "meets_requirement": stu_rank >= req_rank,
                    }
                )
            else:
                missing_skills.append(
                    {
                        "skill_id": req.skill_id,
                        "skill_name": req.skill.name,
                        "required_proficiency": req.required_proficiency,
                        "is_mandatory": bool(req.is_mandatory),
                        "learning_resources": req.learning_resources or [],
                    }
                )

        if total_weight <= 0:
            return 0.0, matching_skills, missing_skills
        ratio = min(1.0, earned_weight / total_weight)
        return round(ratio * self.WEIGHTS["skill"], 2), matching_skills, missing_skills

    def _compute_interest_score(
        self, student: StudentProfile, club: Club
    ) -> tuple[float, list[str]]:
        student_tokens = {
            self._norm(i) for i in (student.interests or []) if self._norm(i)
        } | {
            self._norm(c) for c in (student.preferred_categories or []) if self._norm(c)
        }

        if not student_tokens:
            return 0.0, []

        club_tokens = {
            self._norm(i) for i in (club.interests or []) if self._norm(i)
        }
        if club.category:
            club_tokens.add(self._norm(club.category))

        if not club_tokens:
            return 0.0, []

        matched = sorted(student_tokens.intersection(club_tokens))
        # Direct category match boosts confidence
        cat_match = self._norm(club.category) in student_tokens
        coverage = len(matched) / max(1, min(len(club_tokens), 3))
        ratio = min(1.0, coverage + (0.25 if cat_match and coverage < 1.0 else 0.0))
        return round(ratio * self.WEIGHTS["interest"], 2), [m.title() for m in matched]

    def _compute_experience_score(self, student: StudentProfile, club: Club) -> float:
        level_map = {"Beginner": 1, "Intermediate": 2, "Advanced": 3, "All": 1}
        club_req_level = level_map.get(club.experience_level or "All", 1)

        # Infer student level from skill proficiencies + projects + verified certs
        ranks = [PROFICIENCY_RANK.get(s.proficiency, 1) for s in (student.skills or [])]
        avg_skill_rank = (sum(ranks) / len(ranks)) if ranks else 0.0
        verified_certs = sum(
            1 for c in (student.certificates or []) if c.verification_status == "Verified"
        )
        projects_count = len(student.projects or [])
        has_prev_exp = bool((student.previous_experience or "").strip())

        if avg_skill_rank == 0 and projects_count == 0 and not has_prev_exp and verified_certs == 0:
            # Complete newcomer still gets full fit for beginner-friendly clubs
            return self.WEIGHTS["experience"] if club.is_beginner_friendly else 3.0

        estimated_level = min(
            3.0,
            max(1.0, avg_skill_rank + (0.3 if projects_count >= 2 else 0.0) + (0.3 if verified_certs >= 1 else 0.0)),
        )
        if club.is_beginner_friendly or estimated_level >= club_req_level:
            return self.WEIGHTS["experience"]
        diff = club_req_level - estimated_level
        return round(max(0.25, 1.0 - 0.35 * diff) * self.WEIGHTS["experience"], 2)

    def _compute_participation_score(self, student: StudentProfile) -> float:
        projects_count = len(student.projects or [])
        verified_certs = sum(
            1 for c in (student.certificates or []) if c.verification_status == "Verified"
        )
        has_prev_exp = bool((student.previous_experience or "").strip())
        has_links = bool((student.github_url or "").strip() or (student.portfolio_url or "").strip())

        points = 0.0
        if projects_count >= 2:
            points += 4.0
        elif projects_count == 1:
            points += 2.5
        if verified_certs >= 1:
            points += 3.0
        if has_prev_exp:
            points += 2.0
        if has_links:
            points += 1.0
        return round(min(self.WEIGHTS["participation"], points), 2)

    def _compute_availability_score(self, student: StudentProfile, club: Club) -> float:
        declared_hours = int(student.weekly_availability_hours or 0)
        slot_hours = sum(int(a.hours_per_week or 0) for a in (student.availabilities or []))
        effective_hours = max(declared_hours, slot_hours)
        expected = max(1, int(club.expected_hours_per_week or 4))

        if effective_hours <= 0:
            return 0.0
        if effective_hours >= expected:
            return self.WEIGHTS["availability"]
        ratio = effective_hours / expected
        return round(ratio * self.WEIGHTS["availability"], 2)

    def _build_explanation(
        self,
        club: Club,
        matching_skills: list[dict],
        missing_skills: list[dict],
        matching_interests: list[str],
        is_eligible: bool,
        eligibility_reason: str,
        availability_score: float,
    ) -> str:
        parts: list[str] = []
        if matching_skills:
            names = ", ".join(s["skill_name"] for s in matching_skills[:3])
            parts.append(f"Your skills in {names} align with {club.name}'s requirements")
        if matching_interests:
            parts.append(f"your interests ({', '.join(matching_interests[:3])}) match the club focus")
        if not parts:
            if club.is_beginner_friendly:
                parts.append(f"{club.name} is beginner-friendly and welcomes newcomers")
            else:
                parts.append(f"{club.name} requires foundational skills you can build toward")

        sentence = "; ".join(parts) + "."
        if missing_skills:
            missing_names = ", ".join(m["skill_name"] for m in missing_skills[:3])
            sentence += f" Developing {missing_names} would further strengthen your fit."
        if availability_score == 0:
            sentence += " Add your weekly availability hours for a more accurate schedule match."
        if not is_eligible:
            sentence += f" Note: {eligibility_reason}"
        return sentence

    def score_club(self, student: StudentProfile, club: Club) -> dict:
        is_eligible, eligibility_reason = self._check_eligibility(student, club)
        skill_score, matching_skills, missing_skills = self._compute_skill_score(student, club)
        interest_score, matching_interests = self._compute_interest_score(student, club)
        experience_score = self._compute_experience_score(student, club)
        participation_score = self._compute_participation_score(student)
        availability_score = self._compute_availability_score(student, club)

        raw_total = round(
            skill_score + interest_score + experience_score + participation_score + availability_score,
            1,
        )
        # Avoid misleading high match percentages when student is ineligible
        total_score = min(raw_total, 49.0) if not is_eligible else min(100.0, raw_total)

        explanation = self._build_explanation(
            club,
            matching_skills,
            missing_skills,
            matching_interests,
            is_eligible,
            eligibility_reason,
            availability_score,
        )

        return {
            "club_id": club.id,
            "club": club.to_dict(include_details=True),
            "total_score": total_score,
            "match_percentage": int(round(total_score)),
            "breakdown": {
                "skill_score": skill_score,
                "interest_score": interest_score,
                "experience_score": experience_score,
                "participation_score": participation_score,
                "availability_score": availability_score,
            },
            "matching_skills": matching_skills,
            "missing_skills": missing_skills,
            "matching_interests": matching_interests,
            "is_eligible": is_eligible,
            "eligibility_reason": eligibility_reason,
            "explanation": explanation,
        }

    def recommend_for_student(
        self, student: StudentProfile, clubs: list[Club], persist: bool = True
    ) -> list[dict]:
        results = [self.score_club(student, club) for club in clubs]
        results.sort(
            key=lambda r: (
                1 if r["is_eligible"] else 0,
                1 if r["club"]["status"] == "Open" else 0,
                r["total_score"],
            ),
            reverse=True,
        )

        if persist:
            now = datetime.now(timezone.utc).replace(tzinfo=None)
            for item in results:
                existing = RecommendationResult.query.filter_by(
                    student_profile_id=student.id, club_id=item["club_id"]
                ).first()
                if not existing:
                    existing = RecommendationResult(
                        student_profile_id=student.id,
                        club_id=item["club_id"],
                    )
                    db.session.add(existing)
                existing.total_score = item["total_score"]
                existing.skill_score = item["breakdown"]["skill_score"]
                existing.interest_score = item["breakdown"]["interest_score"]
                existing.experience_score = item["breakdown"]["experience_score"]
                existing.participation_score = item["breakdown"]["participation_score"]
                existing.availability_score = item["breakdown"]["availability_score"]
                existing.matching_skills = item["matching_skills"]
                existing.missing_skills = item["missing_skills"]
                existing.matching_interests = item["matching_interests"]
                existing.is_eligible = item["is_eligible"]
                existing.eligibility_reason = item["eligibility_reason"]
                existing.explanation = item["explanation"]
                existing.computed_at = now
            db.session.commit()

        return results


recommender_engine = RuleBasedRecommender()


_STOP_TOKENS = {
    "and",
    "the",
    "for",
    "with",
    "from",
    "into",
    "of",
    "in",
    "on",
    "to",
    "by",
    "all",
    "skills",
    "events",
}


def _extract_tokens(text: str) -> set[str]:
    cleaned = "".join(ch if ch.isalnum() else " " for ch in (text or "").lower())
    return {t for t in cleaned.split() if len(t) >= 3 and t not in _STOP_TOKENS}


def score_opportunity_for_student(student: StudentProfile, opp: Opportunity) -> tuple[int, list[str]]:
    student_skills = [s.skill.name for s in (student.skills or []) if s.skill is not None]
    student_skill_lower = {sk.lower() for sk in student_skills}
    student_skill_tokens = set()
    for sk in student_skills:
        student_skill_tokens |= _extract_tokens(sk)

    interest_terms = [str(i).strip() for i in (student.interests or []) if str(i).strip()]
    pref_cats = [str(c).strip() for c in (student.preferred_categories or []) if str(c).strip()]
    dept = (student.department or "").strip()

    interest_lower = {i.lower() for i in interest_terms + pref_cats}
    interest_tokens = set()
    for term in interest_terms + pref_cats + ([dept] if dept else []):
        interest_tokens |= _extract_tokens(term)

    req_skills = [str(s).strip() for s in (opp.required_skills or []) if str(s).strip()]
    req_skills_lower = {s.lower() for s in req_skills}
    opp_skill_tokens = set()
    for rs in req_skills:
        opp_skill_tokens |= _extract_tokens(rs)

    opp_text_tokens = _extract_tokens(
        f"{opp.title} {opp.category} {opp.description} {opp.eligibility}"
    )

    score = 0
    reasons: list[str] = []

    exact_skills = [s for s in student_skills if s.lower() in req_skills_lower]
    if exact_skills:
        score += len(exact_skills) * 30
        reasons.append(f"Skills: {', '.join(exact_skills[:3])}")

    # Token-level skill match (e.g. "Design and craft" <-> "Craft Design", "Stage Design")
    token_skill_hits = sorted(student_skill_tokens.intersection(opp_skill_tokens | opp_text_tokens))
    if token_skill_hits and not exact_skills:
        score += min(35, len(token_skill_hits) * 15)
        reasons.append(f"Related skill: {', '.join(token_skill_hits[:3])}")

    cat_lower = (opp.category or "").lower()
    if any(term in cat_lower or cat_lower in term for term in interest_lower):
        score += 25
        reasons.append(f"Category interest: {opp.category}")

    interest_hits = sorted(interest_tokens.intersection(opp_text_tokens | opp_skill_tokens))
    if interest_hits:
        score += min(30, len(interest_hits) * 12)
        reasons.append(f"Matches interest/domain: {', '.join(interest_hits[:3])}")

    if dept and dept.lower() in f"{opp.title} {opp.description} {opp.eligibility}".lower():
        score += 20
        reasons.append(f"Department fit: {dept}")

    return min(100, score), reasons


def get_matching_opportunities_for_student(
    student: StudentProfile, limit: int = 12, saved_ids: set[int] | None = None
) -> list[dict]:
    opps = Opportunity.query.filter_by(is_approved=True).all()
    scored = []
    for opp in opps:
        if opp.is_expired:
            continue
        score, reasons = score_opportunity_for_student(student, opp)
        if score > 0:
            data = opp.to_dict(is_saved=(opp.id in saved_ids) if saved_ids else False)
            data["match_score"] = score
            data["matched_reasons"] = reasons
            scored.append((score, opp.registration_deadline, data))
    scored.sort(key=lambda pair: (-pair[0], pair[1]))
    return [item[2] for item in scored[:limit]]


def email_matching_opportunities_to_student(student: StudentProfile, limit: int = 5) -> tuple[bool, str, int]:
    from app.services.email_service import send_email

    if not student or not student.user or not student.user.email:
        return False, "No student email found", 0

    matches = get_matching_opportunities_for_student(student, limit=limit)
    if not matches:
        return False, "No matching external opportunities found for your current skills/interests", 0

    lines = [
        f"Hello {student.user.full_name},",
        "",
        "Based on your skills and interests on Club Connect, here are recommended out-of-college career & event opportunities for you:",
        "",
    ]
    for idx, opp in enumerate(matches, start=1):
        reasons = "; ".join(opp.get("matched_reasons") or [])
        lines.append(f"{idx}. {opp['title']} ({opp['category']})")
        lines.append(f"   Organizer: {opp['organizer']} | Mode: {opp['mode']} | Location: {opp.get('location') or 'External / Online'}")
        lines.append(f"   Deadline: {opp['registration_deadline']} | Why it matches: {reasons}")
        if opp.get("registration_link"):
            lines.append(f"   Link: {opp['registration_link']}")
        lines.append("")
    lines.append("Log in to Club Connect -> Opportunities to save or register for these events.")

    sent, status = send_email(
        student.user.email,
        f"Club Connect: {len(matches)} Recommended Out-of-College Opportunities for You",
        "\n".join(lines),
    )
    return sent, status, len(matches)
