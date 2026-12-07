from flask import Blueprint, jsonify, request
from app.extensions import db
from app.middleware.auth import get_current_user, roles_required
from app.models import Club, RecommendationFeedback, RecommendationResult
from app.services.recommendation_service import (
    get_matching_opportunities_for_student,
    recommender_engine,
)
from app.services.skill_gap_service import analyze_skill_gap

recommendations_bp = Blueprint("recommendations", __name__)


@recommendations_bp.get("")
@roles_required("student")
def get_recommendations():
    user = get_current_user()
    student = user.student_profile
    clubs = Club.query.filter_by(approval_status="Approved").all()
    results = recommender_engine.recommend_for_student(student, clubs, persist=True)
    opportunities = get_matching_opportunities_for_student(student, limit=6)
    return jsonify(
        {
            "recommendations": results,
            "recommended_opportunities": opportunities,
            "profile_completion": student.completion_percentage(),
        }
    ), 200


@recommendations_bp.get("/<int:club_id>")
@roles_required("student")
def get_club_recommendation(club_id: int):
    user = get_current_user()
    student = user.student_profile
    club = Club.query.get_or_404(club_id)
    if club.approval_status != "Approved":
        return jsonify({"error": "Club not found"}), 404

    recommendation = recommender_engine.score_club(student, club)
    skill_gap = analyze_skill_gap(student, club)
    return jsonify({"recommendation": recommendation, "skill_gap": skill_gap}), 200


@recommendations_bp.post("/feedback")
@roles_required("student")
def submit_recommendation_feedback():
    user = get_current_user()
    student = user.student_profile
    payload = request.get_json(silent=True) or {}

    club_id = payload.get("club_id")
    rating = payload.get("rating")
    if not club_id or rating is None:
        return jsonify({"error": "club_id and rating (1-5) are required"}), 400
    try:
        rating_int = int(rating)
        if not 1 <= rating_int <= 5:
            raise ValueError()
    except (TypeError, ValueError):
        return jsonify({"error": "rating must be an integer between 1 and 5"}), 400

    Club.query.get_or_404(club_id)
    latest_result = (
        RecommendationResult.query.filter_by(student_profile_id=student.id, club_id=club_id)
        .order_by(RecommendationResult.computed_at.desc())
        .first()
    )

    fb = RecommendationFeedback(
        student_profile_id=student.id,
        club_id=club_id,
        recommendation_result_id=latest_result.id if latest_result else None,
        rating=rating_int,
        is_helpful=bool(payload.get("is_helpful", rating_int >= 3)),
        comment=(payload.get("comment") or "").strip() or None,
    )
    db.session.add(fb)
    db.session.commit()
    return jsonify({"message": "Feedback recorded", "feedback": fb.to_dict()}), 201
