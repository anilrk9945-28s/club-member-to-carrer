from app.models import (
    Club,
    Opportunity,
    PROFICIENCY_RANK,
    SkillGapProgress,
    StudentProfile,
)
from app.services.recommendation_service import get_matching_opportunities_for_student


# Domain mastery roadmap so every domain has clear expert-level skills beyond entry requirements
DOMAIN_EXPERT_ROADMAPS: dict[str, list[tuple[str, str]]] = {
    "Coding": [
        ("Python", "Master OOP, async patterns, testing, and clean backend APIs"),
        ("React", "Build accessible component architectures and state management"),
        ("SQL", "Design normalized schemas, indexes, and query optimization"),
        ("Git", "Lead branching strategies, rebasing, and CI/CD code reviews"),
        ("TypeScript", "Apply strict static typing across large frontend codebases"),
    ],
    "AI/ML": [
        ("Python", "Write vectorized data pipelines with NumPy and Pandas"),
        ("Machine Learning", "Design feature engineering, cross-validation, and model tuning"),
        ("Deep Learning", "Train and evaluate neural architectures with PyTorch"),
        ("Data Analysis", "Communicate statistical insights and error analysis clearly"),
        ("SQL", "Extract and aggregate large training datasets efficiently"),
    ],
    "Robotics": [
        ("Robotics", "Integrate kinematics, localization, and closed-loop control"),
        ("Arduino & Embedded", "Debug real-time sensor buses, PWM, and power budgets"),
        ("ROS", "Architect modular ROS2 nodes, TF trees, and Gazebo simulation"),
        ("Python", "Implement autonomy state machines and vision scripts"),
        ("3D CAD & Modeling", "Design lightweight brackets, mounts, and chassis assemblies"),
    ],
    "Dance": [
        ("Choreography", "Compose multi-count stage formations, transitions, and musicality"),
        ("Stage Design", "Coordinate lighting cues, stage blocking, and spatial flow"),
        ("Team Coordination", "Lead group synchronization rehearsals and performance pacing"),
        ("Costume & Stage Styling", "Align visual theme, props, and movement-friendly costumes"),
    ],
    "Music": [
        ("Vocal Music", "Develop pitch control, harmony layering, and stage dynamics"),
        ("Event Production", "Manage soundcheck, mic placement, and live mixing balance"),
        ("Team Coordination", "Arrange multi-instrument cues and tight ensemble transitions"),
    ],
    "Drama": [
        ("Theatre & Acting", "Command vocal projection, blocking, and character arcs"),
        ("Stage Design", "Build modular set layouts, lighting moods, and prop transitions"),
        ("Creative Writing", "Draft tight dialogue, pacing, and dramatic beats"),
    ],
    "Photography": [
        ("Photography", "Master manual exposure, natural/studio lighting, and composition"),
        ("Video Editing", "Cut narrative pacing, color grade, and sync audio cleanly"),
        ("UI/UX Design", "Curate cohesive visual portfolios and exhibition layouts"),
    ],
    "Sports": [
        ("Athletics & Endurance", "Structure progressive conditioning, sprint mechanics, and recovery"),
        ("Team Coordination", "Execute match tactics, communication, and squad leadership"),
        ("Event Management", "Organize tournament brackets, warmups, and logistics"),
    ],
    "Entrepreneurship": [
        ("Product Strategy", "Validate customer problems, pricing, and MVP roadmaps"),
        ("Public Speaking", "Deliver persuasive investor & competition pitches"),
        ("Data Analysis", "Track unit economics, retention cohorts, and funnel metrics"),
        ("Event Management", "Coordinate founder panels, demo days, and partner outreach"),
    ],
    "Architecture & Stage Design": [
        ("Architecture", "Develop spatial concepts, scale drawings, and structural feasibility"),
        ("Stage Design", "Design performance stages, sightlines, lighting, and backdrop rigs"),
        ("Design & Crafts", "Fabricate tactile models, props, and material finishes"),
        ("Set & Prop Design", "Create modular stage props tailored for dancers and performers"),
        ("3D CAD & Modeling", "Produce accurate 3D stage renders and fabrication blueprints"),
    ],
    "Crafts & Design": [
        ("Design & Crafts", "Master material joinery, texture finishing, and sculptural forms"),
        ("Set & Prop Design", "Build durable, lightweight stage props and backdrops"),
        ("Costume & Stage Styling", "Craft wearable art, silhouettes, and stage-ready accessories"),
        ("Stage Design", "Integrate crafts seamlessly into live performance spaces"),
    ],
    "Literature": [
        ("Creative Writing", "Craft compelling essays, fiction, and editorial pieces"),
        ("Public Speaking", "Deliver structured debates, critiques, and spoken-word sets"),
    ],
}


def _match_domains_from_student(student: StudentProfile) -> list[str]:
    tokens = {
        str(x).strip().lower()
        for x in (student.interests or []) + (student.preferred_categories or [])
        if str(x).strip()
    }
    if not tokens:
        return []

    matched: list[str] = []
    for domain in DOMAIN_EXPERT_ROADMAPS:
        d_low = domain.lower()
        d_words = {w for w in d_low.replace("&", " ").replace("/", " ").split() if len(w) >= 2}
        if any(
            t == d_low or t in d_low or d_low in t or (d_words & set(t.replace("&", " ").split()))
            for t in tokens
        ):
            matched.append(domain)
    return matched


def analyze_interest_expert_skill_gaps(student: StudentProfile) -> dict:
    """Compute ONLY the remaining skills the student needs to master their entered interests."""
    matched_domains = _match_domains_from_student(student)
    student_tokens = {
        str(x).strip().lower()
        for x in (student.interests or []) + (student.preferred_categories or [])
        if str(x).strip()
    }

    # Find only clubs matching student's entered interests/categories
    approved_clubs = Club.query.filter_by(approval_status="Approved").all()
    matched_clubs: list[Club] = []
    for club in approved_clubs:
        c_tokens = {str(i).strip().lower() for i in (club.interests or []) if str(i).strip()}
        if club.category:
            c_tokens.add(club.category.strip().lower())
        if any(
            st in ct or ct in st
            for st in student_tokens
            for ct in c_tokens
        ) or club.category in matched_domains:
            matched_clubs.append(club)

    student_skill_map = {
        ss.skill.name.lower(): ss
        for ss in (student.skills or [])
        if ss.skill is not None
    }
    progress_rows = SkillGapProgress.query.filter_by(student_profile_id=student.id).all()
    completed_map = {p.skill_name.lower(): p for p in progress_rows if p.is_completed}

    # Aggregate expert skill targets from matched domains + matched clubs (ONLY what student is interested in)
    target_skills: dict[str, dict] = {}

    for domain in matched_domains:
        for sk_name, guidance in DOMAIN_EXPERT_ROADMAPS.get(domain, []):
            key = sk_name.lower()
            if key not in target_skills:
                target_skills[key] = {
                    "skill_name": sk_name,
                    "domain": domain,
                    "target_proficiency": "Advanced",
                    "club_names": [],
                    "learning_resources": [guidance],
                }

    for club in matched_clubs:
        for req in club.requirements or []:
            if not req.skill:
                continue
            key = req.skill.name.lower()
            if key not in target_skills:
                target_skills[key] = {
                    "skill_name": req.skill.name,
                    "domain": club.category,
                    "target_proficiency": "Advanced",
                    "club_names": [club.name],
                    "learning_resources": list(req.learning_resources or [f"Practice advanced {req.skill.name} projects"]),
                }
            else:
                if club.name not in target_skills[key]["club_names"]:
                    target_skills[key]["club_names"].append(club.name)
                for res in req.learning_resources or []:
                    if res not in target_skills[key]["learning_resources"]:
                        target_skills[key]["learning_resources"].append(res)

    remaining_gaps: list[dict] = []
    completed_gaps: list[dict] = []
    already_expert: list[dict] = []

    for key, info in target_skills.items():
        ss = student_skill_map.get(key)
        comp = completed_map.get(key)
        current_prof = ss.proficiency if ss else "Not Started"
        current_rank = PROFICIENCY_RANK.get(current_prof, 0)

        if comp:
            completed_gaps.append(
                {
                    "progress_id": comp.id,
                    "skill_name": info["skill_name"],
                    "domain": comp.domain or info["domain"],
                    "current_proficiency": current_prof,
                    "target_proficiency": "Expert (Advanced)",
                    "notes": comp.notes,
                    "completed_at": comp.completed_at.isoformat() if comp.completed_at else None,
                }
            )
            continue

        if current_rank >= 3:
            already_expert.append(
                {
                    "skill_name": info["skill_name"],
                    "domain": info["domain"],
                    "current_proficiency": current_prof,
                }
            )
            continue

        # Still needs to learn or level up to become Expert in this domain
        remaining_gaps.append(
            {
                "skill_name": info["skill_name"],
                "domain": info["domain"],
                "current_proficiency": current_prof,
                "target_proficiency": "Expert (Advanced)",
                "gap_type": "New Skill to Learn" if current_rank == 0 else f"Level Up ({current_prof} → Expert)",
                "club_names": info["club_names"],
                "learning_resources": info["learning_resources"],
            }
        )

    # Also include any manually completed skill gaps that came from custom/other clubs
    seen_completed_keys = {c["skill_name"].lower() for c in completed_gaps}
    for key, comp in completed_map.items():
        if key not in seen_completed_keys:
            completed_gaps.append(
                {
                    "progress_id": comp.id,
                    "skill_name": comp.skill_name,
                    "domain": comp.domain or "General",
                    "current_proficiency": student_skill_map[key].proficiency if key in student_skill_map else "Completed",
                    "target_proficiency": "Expert (Advanced)",
                    "notes": comp.notes,
                    "completed_at": comp.completed_at.isoformat() if comp.completed_at else None,
                }
            )

    total_domain_skills = len(remaining_gaps) + len(completed_gaps) + len(already_expert)
    mastered_count = len(completed_gaps) + len(already_expert)
    expert_readiness = (
        int(round((mastered_count / total_domain_skills) * 100))
        if total_domain_skills > 0
        else 0
    )

    recommended_opps = get_matching_opportunities_for_student(student, limit=6)

    return {
        "has_interests": len(student_tokens) > 0,
        "entered_interests": list(student.interests or []),
        "preferred_categories": list(student.preferred_categories or []),
        "matched_domains": matched_domains,
        "matched_clubs": [
            {"id": c.id, "name": c.name, "category": c.category, "status": c.status}
            for c in matched_clubs
        ],
        "expert_readiness_percentage": expert_readiness,
        "remaining_gaps": remaining_gaps,
        "completed_gaps": completed_gaps,
        "already_expert_skills": already_expert,
        "recommended_opportunities": recommended_opps,
    }


def analyze_skill_gap(student: StudentProfile, club: Club) -> dict:
    student_skill_map = {
        ss.skill_id: ss
        for ss in (student.skills or [])
        if ss.skill_id is not None and ss.skill is not None
    }
    completed_names = {
        p.skill_name.lower()
        for p in SkillGapProgress.query.filter_by(
            student_profile_id=student.id, is_completed=True
        ).all()
    }

    available_skills: list[dict] = []
    proficiency_gaps: list[dict] = []
    missing_skills: list[dict] = []

    for req in club.requirements or []:
        if req.skill is None:
            continue
        req_rank = PROFICIENCY_RANK.get(req.required_proficiency, 1)
        ss = student_skill_map.get(req.skill_id)
        is_marked_done = req.skill.name.lower() in completed_names
        if ss is not None:
            stu_rank = PROFICIENCY_RANK.get(ss.proficiency, 1)
            entry = {
                "skill_id": req.skill_id,
                "skill_name": req.skill.name,
                "student_proficiency": ss.proficiency,
                "required_proficiency": req.required_proficiency,
                "meets_requirement": (stu_rank >= req_rank) or is_marked_done,
                "learning_resources": req.learning_resources or [],
            }
            available_skills.append(entry)
            if stu_rank < req_rank and not is_marked_done:
                proficiency_gaps.append(entry)
        elif is_marked_done:
            available_skills.append(
                {
                    "skill_id": req.skill_id,
                    "skill_name": req.skill.name,
                    "student_proficiency": "Completed",
                    "required_proficiency": req.required_proficiency,
                    "meets_requirement": True,
                    "learning_resources": req.learning_resources or [],
                }
            )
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

    position_gaps = []
    student_skill_names_lower = {
        ss.skill.name.lower(): ss.proficiency
        for ss in (student.skills or [])
        if ss.skill is not None
    }
    for pos in club.positions or []:
        req_list = pos.required_skills or []
        pos_available = [
            r for r in req_list if r.lower() in student_skill_names_lower or r.lower() in completed_names
        ]
        pos_missing = [
            r for r in req_list if r.lower() not in student_skill_names_lower and r.lower() not in completed_names
        ]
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
