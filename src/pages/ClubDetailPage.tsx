import { ArrowLeft, Calendar, CheckCircle2, Lock, Mail, MapPin, Users } from 'lucide-react';
import { MediaBanner } from '../components/MediaBanner';
import { getClubRecommendedStudents, useApp } from '../context/AppContext';
import { computeClubRecommendation } from '../services/recommendationEngine';

export function ClubDetailPage() {
  const {
    currentUser,
    clubs,
    positions,
    proofs,
    users,
    recommendationStatuses,
    selectedClubId,
    navigate,
    pushToast,
  } = useApp();

  const club = clubs.find((c) => c.id === selectedClubId) || clubs[0];
  if (!club) return null;

  const clubPositions = positions.filter((p) => p.clubId === club.id);
  const openPositions = clubPositions.filter((p) => p.status === 'open');

  const studentRec =
    currentUser && currentUser.role === 'student'
      ? computeClubRecommendation(currentUser, club, proofs, positions, recommendationStatuses)
      : null;

  const canSeeMatchingStudents =
    currentUser &&
    (currentUser.role === 'admin' ||
      (currentUser.role === 'club_head' && currentUser.managedClubId === club.id));

  const matchingStudents = canSeeMatchingStudents
    ? getClubRecommendedStudents(club, users, proofs, positions, recommendationStatuses)
    : [];

  return (
    <div className="space-y-7">
      <button
        type="button"
        onClick={() =>
          navigate(currentUser?.role === 'club_head' ? 'head_dashboard' : 'club_directory')
        }
        className="inline-flex items-center gap-2 text-sm font-nav text-white/70 hover:text-white transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Club Directory</span>
      </button>

      {/* Hero Cover Banner */}
      <section className="cc-glass rounded-3xl overflow-hidden">
        <div className="relative">
          <MediaBanner
            src={club.coverImage}
            alt={club.name}
            title={club.name}
            category={club.category}
            accentGradient={club.accentGradient}
            className="h-60 sm:h-72"
          />
          <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="font-nav text-xs text-[#fbcfe8]">
                {club.category} · <span className="tabular-nums">{club.memberCount} Active Members</span> ·{' '}
                <span className="tabular-nums">{openPositions.length} Open Positions</span>
              </p>
              <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-white">
                {club.name}
              </h1>
            </div>

            {studentRec && (
              <div className="cc-glass-strong rounded-2xl px-5 py-3 text-right shrink-0">
                <p className="font-display text-2xl font-bold text-[#2dd4bf] tabular-nums">
                  {studentRec.matchPercentage}% Match
                </p>
                <p className="text-xs text-white/65 font-nav tabular-nums">
                  {studentRec.interestScore} skill pts + {studentRec.proofScore} verified proof pts
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <div>
              <h2 className="font-display text-xl font-bold text-white">About this Club</h2>
              <p className="mt-2.5 text-sm sm:text-base text-white/75 leading-relaxed">
                {club.longDescription}
              </p>
            </div>

            <div>
              <h2 className="font-display text-xl font-bold text-white">Skills Required</h2>
              <p className="mt-2 text-sm text-white/75 font-nav">
                {club.tags.join('  ·  ')}
              </p>
              {studentRec && (
                <p className="mt-2 text-xs text-[#2dd4bf]">{studentRec.explanation}</p>
              )}
            </div>

            {/* Available Positions */}
            <div>
              <h2 className="font-display text-xl font-bold text-white">Available Positions</h2>
              <div className="mt-4 space-y-3">
                {clubPositions.length === 0 ? (
                  <p className="text-sm text-white/60">No positions listed yet for this semester.</p>
                ) : (
                  clubPositions.map((pos) => (
                    <div
                      key={pos.id}
                      className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-3">
                          <h3 className="font-display text-base font-bold text-white">
                            {pos.title}
                          </h3>
                          <span
                            className={`text-xs font-nav font-semibold ${
                              pos.status === 'open' ? 'text-emerald-300' : 'text-white/45'
                            }`}
                          >
                            {pos.status === 'open' ? 'Open' : 'Filled'}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-white/68">{pos.description}</p>
                      </div>

                      {currentUser?.role === 'student' && pos.status === 'open' && (
                        <button
                          type="button"
                          onClick={() =>
                            pushToast(
                              'success',
                              `Interest expressed for ${pos.title} in ${club.name}. ${club.headName} can review your verified portfolio.`
                            )
                          }
                          className="px-4 py-2 rounded-xl text-xs font-nav font-semibold text-white cc-active-gradient hover:brightness-110 transition-all cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Express Interest
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Sidebar Metadata */}
          <div className="lg:col-span-4 space-y-5">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
              <h3 className="font-display text-base font-bold text-white">Club Head</h3>
              <div>
                <p className="text-base font-semibold text-white">{club.headName}</p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-white/65">
                  <Mail className="w-3.5 h-3.5 text-[#2dd4bf]" />
                  <span>{club.headEmail}</span>
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 space-y-2.5 text-xs text-white/75">
                <p className="flex items-start gap-2">
                  <Calendar className="w-4 h-4 text-[#fbcfe8] shrink-0 mt-0.5" />
                  <span>{club.meetingSchedule}</span>
                </p>
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#2dd4bf] shrink-0 mt-0.5" />
                  <span>{club.location}</span>
                </p>
                <p className="flex items-start gap-2">
                  <Users className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
                  <span className="tabular-nums">{club.memberCount} registered members</span>
                </p>
              </div>
            </div>

            {currentUser?.role === 'student' && (
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <p className="inline-flex items-center gap-1.5 text-xs font-nav font-semibold text-[#2dd4bf]">
                  <Lock className="w-3.5 h-3.5" />
                  Privacy Protected
                </p>
                <p className="mt-2 text-xs text-white/68 leading-relaxed">
                  Only {club.headName} and Campus Admin can inspect proofs matching{' '}
                  {club.tags.join(', ')}. Other students never see your uploaded files.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('upload_proof')}
                  className="mt-4 w-full py-2.5 px-4 rounded-xl text-xs font-nav font-semibold text-white bg-white/10 hover:bg-[#0b8a78] transition-colors cursor-pointer"
                >
                  Upload Proof to Boost Match
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Matching Students Section — Strictly Visible ONLY to Authorized Club Head or Admin */}
      {canSeeMatchingStudents && (
        <section className="cc-glass rounded-3xl p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                Top Matching Students for {club.name}
              </h2>
              <p className="text-xs text-white/65 mt-1">
                Authorized view for {currentUser.role === 'admin' ? 'Admin' : 'Club Head'} only.
              </p>
            </div>
            {currentUser.role === 'club_head' && (
              <button
                type="button"
                onClick={() => navigate('head_recommended')}
                className="px-4 py-2 rounded-xl text-xs font-nav font-semibold text-white cc-active-gradient cursor-pointer"
              >
                Review Candidates
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {matchingStudents.map(({ student, recommendation }) => (
              <div
                key={student.id}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display font-bold text-white">{student.name}</p>
                    <p className="text-xs text-white/60">
                      {student.department} · {student.year}
                    </p>
                  </div>
                  <span className="font-display text-base font-bold text-[#2dd4bf] tabular-nums">
                    {recommendation.matchPercentage}%
                  </span>
                </div>
                <p className="mt-3 text-xs text-white/70">
                  Verified proofs: {recommendation.verifiedMatchingProofs.length} · Status:{' '}
                  <span className="capitalize text-[#fbcfe8]">{recommendation.status}</span>
                </p>
                {currentUser.role === 'club_head' && (
                  <button
                    type="button"
                    onClick={() => navigate('head_profiles', { studentId: student.id })}
                    className="mt-4 w-full py-2 rounded-lg text-xs font-nav font-semibold text-white bg-white/10 hover:bg-[#0b8a78] transition-colors cursor-pointer"
                  >
                    Inspect Authorized Proofs
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
