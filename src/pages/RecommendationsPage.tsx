import { ArrowRight, CheckCircle2, Info, Sparkles, Upload } from 'lucide-react';
import { MediaBanner } from '../components/MediaBanner';
import { getStudentRecommendations, useApp } from '../context/AppContext';

export function RecommendationsPage() {
  const {
    currentUser,
    clubs,
    proofs,
    positions,
    recommendationStatuses,
    navigate,
  } = useApp();

  if (!currentUser) return null;

  const recommendations = getStudentRecommendations(
    currentUser,
    clubs,
    proofs,
    positions,
    recommendationStatuses
  );

  return (
    <div className="space-y-8">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Your Personalized Club Matches
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-white/70 max-w-2xl">
            We match your interests and verified talent proofs with clubs looking for students like
            you.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('upload_proof')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-nav font-semibold text-white cc-active-gradient hover:brightness-110 transition-all cursor-pointer whitespace-nowrap self-start"
        >
          <Upload className="w-4 h-4" />
          <span>Boost Score With Proofs</span>
        </button>
      </section>

      {/* Transparent Formula Bar */}
      <section className="cc-blue-surface rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-sky-300 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-white">Transparent Recommendation Formula</p>
            <p className="mt-0.5 text-xs text-white/75 leading-relaxed">
              Interest Score (+1 pt per overlapping club skill) + Verified Proof Score (+2 pts per
              Admin-verified matching proof) = Total Score normalized into your Match %. Pending or
              rejected files never inflate your score.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('student_profile')}
          className="px-4 py-2 rounded-xl text-xs font-nav font-semibold text-white bg-white/10 hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          Edit My Skills ({currentUser.skills.length})
        </button>
      </section>

      {/* Ranked Recommendation Cards */}
      <section className="space-y-5">
        {recommendations.map((rec, index) => (
          <article
            key={rec.club.id}
            className="cc-glass rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 transition-all duration-200 hover:border-white/20"
          >
            <div className="lg:col-span-3">
              <MediaBanner
                src={rec.club.coverImage}
                alt={rec.club.name}
                title={rec.club.name}
                category={rec.club.category}
                accentGradient={rec.club.accentGradient}
                className="h-48 lg:h-full"
              />
            </div>

            <div className="lg:col-span-9 p-6 flex flex-col justify-between gap-5">
              <div>
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-nav text-white/60">
                      <span className="tabular-nums">Rank #{index + 1}</span>
                      <span aria-hidden="true">·</span>
                      <span>{rec.club.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>Head: {rec.club.headName}</span>
                      {rec.status === 'shortlisted' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-300 font-semibold">Shortlisted</span>
                        </>
                      )}
                      {rec.status === 'rejected' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-rose-300 font-semibold">Declined</span>
                        </>
                      )}
                    </div>
                    <h2 className="mt-1 font-display text-2xl font-bold text-white">
                      {rec.club.name}
                    </h2>
                  </div>

                  <div className="sm:text-right shrink-0">
                    <div className="inline-flex items-baseline gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#2dd4bf]" />
                      <span className="font-display text-3xl font-bold text-[#2dd4bf] tabular-nums">
                        {rec.matchPercentage}%
                      </span>
                      <span className="text-xs font-nav text-white/65">Match</span>
                    </div>
                    <p className="text-[11px] font-nav text-white/55 tabular-nums">
                      Score: {rec.totalScore} / {rec.maxPossibleScore} pts ({rec.interestScore} skill +{' '}
                      {rec.proofScore} proof)
                    </p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-3 h-2 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full cc-active-gradient transition-all duration-300"
                    style={{ width: `${rec.matchPercentage}%` }}
                  />
                </div>

                <p className="mt-4 text-sm text-white/80 leading-relaxed">{rec.explanation}</p>

                {/* Breakdown columns */}
                <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-white/10 text-xs font-nav">
                  <div>
                    <p className="text-white/50">Matching interests</p>
                    <p className="mt-1 text-white/90 font-medium">
                      {rec.matchingInterests.length > 0
                        ? rec.matchingInterests.join(', ')
                        : 'None selected yet'}
                    </p>
                  </div>
                  <div>
                    <p className="text-white/50">Verified talent proofs</p>
                    <p className="mt-1 text-white/90 font-medium">
                      {rec.verifiedMatchingProofs.length > 0 ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-300">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {rec.verifiedMatchingProofs.length} verified (
                            {Array.from(
                              new Set(rec.verifiedMatchingProofs.map((p) => `${p.skillTag} ${p.type}`))
                            ).join(', ')}
                            )
                          </span>
                        </span>
                      ) : (
                        '0 verified matching proofs'
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-white/50">Open positions</p>
                    <p className="mt-1 text-[#fbcfe8] font-medium">
                      {rec.openPositions.length > 0
                        ? rec.openPositions.map((p) => p.title).join(', ')
                        : 'All roles currently filled'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => navigate('club_detail', { clubId: rec.club.id })}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-nav font-semibold text-white cc-active-gradient hover:brightness-110 transition-all cursor-pointer"
                >
                  <span>View Club</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
