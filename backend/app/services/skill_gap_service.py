from app.models import Club, Opportunity, PROFICIENCY_RANK, StudentProfile


def analyze_skill_gap(student: StudentProfile, club: Club) -> dict:
    student_skill_map = {
        ss.skill_id: ss
        for ss in (student.skills or [])
        if ss.skill_id is not None and ss.skill is not None
    }

    available_skills: list[dict] = []
    proficiency_gaps: list[dict] = []
    missing_skills: list[dict] = []

    for req in club.requirements or []:
        if req.skill is None:
            continue
        req_rank = PROFICIENCY_RANK.get(req.required_proficiency, 1)
        ss = student_skill_map.get(req.skill_id)
        if ss is not None:
            stu_rank = PROFICIENCY_RANK.get(ss.proficiency, 1)
            entry = {
                "skill_id": req.skill_id,
                "skill_name": req.skill.name,
                "student_proficiency": ss.proficiency,
                "required_proficiency": req.required_proficiency,
                "meets_requirement": stu_rank >= req_rank,
                "learning_resources": req.learning_resources or [],
            }
            available_skills.append(entry)
            if stu_rank < req_rank:
                proficiency_gaps.append(entry)
        else:
            missing_skills.append(
                {
                    "skill_id": req.skill_id,
                    "skill_name": req.skill.name,
                    "required_proficiency": req.required_proficiency,
                    "is_mandatory": bool(req.is_mandatory),
                    "learning_resources": req.learning_resources or [
                        f"Foundational course & practice projects in {req.skill.name}"
                    ],
                }
            )

    missing_names_lower = {m["skill_name"].lower() for m in missing_skills} | {
        g["skill_name"].lower() for g in proficiency_gaps
    }

    # Find relevant non-expired approved workshops, competitions, and hackathons
    suggested_opportunities: list[dict] = []
    for opp in Opportunity.query.filter_by(is_approved=True).all():
        if opp.is_expired:
            continue
        opp_skills = {s.lower() for s in (opp.required_skills or [])}
        if opp_skills.intersection(missing_names_lower) or (
            club.category and club.category.lower() in (opp.category or "").lower()
        ):
            suggested_opportunities.append(opp.to_dict())

    suggested_workshops = [
        o for o in suggested_opportunities if (o["category"] or "").lower() in {"workshops", "seminars"}
    ]
    relevant_competitions = [
        o
        for o in suggested_opportunities
        if (o["category"] or "").lower()
        in {"hackathons", "coding competitions", "ai/ml competitions", "entrepreneurship competitions"}
    ]

    total_reqs = len(club.requirements or [])
    met_count = sum(1 for a in available_skills if a["meets_requirement"])
    readiness = int(round((met_count / total_reqs) * 100)) if total_reqs > 0 else 100

    # Also summarize position-level requirements
    position_gaps = []
    student_skill_names_lower = {
        ss.skill.name.lower(): ss.proficiency
        for ss in (student.skills or [])
        if ss.skill is not None
    }
    for pos in club.positions or []:
        req_list = pos.required_skills or []
        pos_available = [r for r in req_list if r.lower() in student_skill_names_lower]
        pos_missing = [r for r in req_list if r.lower() not in student_skill_names_lower]
        position_gaps.append(
            {
                "position_id": pos.id,
                "position_title": pos.title,
                "status": pos.status,
                "min_proficiency": pos.min_proficiency,
                "available": pos_available,
                "missing": pos_missing,
            }
        )

    return {
        "club_id": club.id,
        "club_name": club.name,
        "club_category": club.category,
        "readiness_percentage": readiness,
        "available_skills": available_skills,
        "proficiency_gaps": proficiency_gaps,
        "missing_skills": missing_skills,
        "suggested_workshops": suggested_workshops[:5],
        "relevant_competitions": relevant_competitions[:5],
        "recommended_opportunities": suggested_opportunities[:6],
        "position_gaps": position_gaps,
    }
