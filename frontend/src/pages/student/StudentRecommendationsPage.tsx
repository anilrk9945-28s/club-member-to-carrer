import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Sparkles, Star, XCircle } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../services/api';
import { RecommendationItem } from '../../types';

export default function StudentRecommendationsPage() {
  const [recs, setRecs] = useState<RecommendationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [ratedClubId, setRatedClubId] = useState<number | null>(null);

  useEffect(() => {
    api
      .get<{ recommendations: RecommendationItem[] }>('/recommendations')
      .then((res) => setRecs(res.data.recommendations))
      .finally(() => setLoading(false));
  }, []);

  const submitRating = async (clubId: number, rating: number) => {
    await api.post('/recommendations/feedback', {
      club_id: clubId,
      rating,
      is_helpful: rating >= 3,
    });
    setRatedClubId(clubId);
  };

  return (
    <DashboardLayout
      title="Personalized Club Recommendations"
      subtitle="Rule-based scoring: Skills (40%), Interests (25%), Experience (15%), Participation (10%), Availability (10%)"
    >
      {loading ? (
        <div className="glass-panel rounded-3xl p-8 text-center text-sm text-white/60">
          Computing recommendations from your profile...
        </div>
      ) : (
        <div className="space-y-4">
          {recs.map((rec) => (
            <div key={rec.club_id} className="glass-panel rounded-3xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#A78BFA]/20 text-[#A78BFA] text-xs font-semibold">
                      {rec.club.category}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-lg text-xs font-medium ${
                        rec.is_eligible
                          ? 'bg-[#2DD4BF]/15 text-[#2DD4BF]'
                          : 'bg-rose-500/15 text-rose-300'
                      }`}
                    >
                      {rec.eligibility_reason}
                    </span>
                  </div>
                  <h2 className="font-heading font-bold text-xl mt-1.5">{rec.club.name}</h2>
                  <p className="text-xs sm:text-sm text-white/75 mt-1">{rec.explanation}</p>
                </div>

                <div className="shrink-0 flex items-center gap-3">
                  <div className="text-center px-4 py-2 rounded-2xl bg-[#2DD4BF]/15 border border-[#2DD4BF]/30">
                    <div className="font-heading font-extrabold text-2xl text-[#2DD4BF]">
                      {rec.match_percentage}%
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-white/60">Match</div>
                  </div>
                  <Link
                    to={`/clubs/${rec.club_id}`}
                    className="px-4 py-2.5 rounded-xl bg-[#fbcfe8] text-[#011d17] font-bold text-xs"
                  >
                    View & Apply
                  </Link>
                </div>
              </div>

              {/* Score Breakdown */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                <div className="rounded-xl bg-white/[0.03] p-2.5">
                  <div className="text-white/50">Skills (40)</div>
                  <div className="font-bold text-white">{rec.breakdown.skill_score}</div>
                </div>
                <div className="rounded-xl bg-white/[0.03] p-2.5">
                  <div className="text-white/50">Interests (25)</div>
                  <div className="font-bold text-white">{rec.breakdown.interest_score}</div>
                </div>
                <div className="rounded-xl bg-white/[0.03] p-2.5">
                  <div className="text-white/50">Experience (15)</div>
                  <div className="font-bold text-white">{rec.breakdown.experience_score}</div>
                </div>
                <div className="rounded-xl bg-white/[0.03] p-2.5">
                  <div className="text-white/50">Participation (10)</div>
                  <div className="font-bold text-white">{rec.breakdown.participation_score}</div>
                </div>
                <div className="rounded-xl bg-white/[0.03] p-2.5">
                  <div className="text-white/50">Availability (10)</div>
                  <div className="font-bold text-white">{rec.breakdown.availability_score}</div>
                </div>
              </div>

              {/* Matching & Missing */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1">
                <div>
                  <div className="text-white/60 mb-1.5">Matching Skills</div>
                  <div className="flex flex-wrap gap-1.5">
                    {rec.matching_skills.length === 0 ? (
                      <span className="text-white/40">None yet</span>
                    ) : (
                      rec.matching_skills.map((s) => (
                        <span
                          key={s.skill_id}
                          className="px-2 py-0.5 rounded bg-[#2DD4BF]/15 text-[#2DD4BF] inline-flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3 h-3" /> {s.skill_name} ({s.student_proficiency})
                        </span>
                      ))
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-white/60 mb-1.5">Missing Skills</div>
                  <div className="flex flex-wrap gap-1.5">
                    {rec.missing_skills.length === 0 ? (
                      <span className="text-[#2DD4BF]">All required skills covered</span>
                    ) : (
                      rec.missing_skills.map((m) => (
                        <span
                          key={m.skill_id}
                          className="px-2 py-0.5 rounded bg-[#fbcfe8]/15 text-[#fbcfe8] inline-flex items-center gap-1"
                        >
                          <XCircle className="w-3 h-3" /> {m.skill_name} ({m.required_proficiency})
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Feedback */}
              <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="text-white/55 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#fbcfe8]" /> Was this recommendation helpful?
                </span>
                {ratedClubId === rec.club_id ? (
                  <span className="text-[#2DD4BF] font-semibold">Thanks for your rating!</span>
                ) : (
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => submitRating(rec.club_id, star)}
                        className="p-1 text-white/50 hover:text-amber-300 transition"
                        title={`Rate ${star} stars`}
                      >
                        <Star className="w-4 h-4" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
