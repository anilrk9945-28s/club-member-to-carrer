import { useMemo, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Eye,
  FileCheck2,
  Film,
  Lock,
  Mic,
  Sparkles,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import { MediaBanner } from '../components/MediaBanner';
import { StatCard } from '../components/StatCard';
import { getClubRecommendedStudents, useApp } from '../context/AppContext';
import { TalentProof } from '../types';

interface ClubHeadDashboardProps {
  section: 'dashboard' | 'recommended' | 'profiles' | 'shortlisted' | 'club_details';
}

export function ClubHeadDashboard({ section }: ClubHeadDashboardProps) {
  const {
    currentUser,
    clubs,
    users,
    proofs,
    positions,
    recommendationStatuses,
    reviewedStudentIds,
    selectedStudentId,
    globalSearch,
    navigate,
    updateRecommendationStatus,
    markStudentReviewed,
    getAuthorizedProofsForStudent,
  } = useApp();

  const [activeStudentId, setActiveStudentId] = useState<string | null>(selectedStudentId);
  const [previewProof, setPreviewProof] = useState<TalentProof | null>(null);

  const managedClub = useMemo(
    () => clubs.find((c) => c.id === currentUser?.managedClubId) || clubs[0],
    [clubs, currentUser]
  );

  const recommendedEntries = useMemo(() => {
    if (!managedClub) return [];
    return getClubRecommendedStudents(
      managedClub,
      users,
      proofs,
      positions,
      recommendationStatuses
    );
  }, [managedClub, users, proofs, positions, recommendationStatuses]);

  if (!currentUser || !managedClub) return null;

  const clubPositions = positions.filter((p) => p.clubId === managedClub.id);
  const openPositionsCount = clubPositions.filter((p) => p.status === 'open').length;
  const shortlistedEntries = recommendedEntries.filter(
    (e) => e.recommendation.status === 'shortlisted'
  );

  const query = globalSearch.trim().toLowerCase();
  const visibleEntries = (
    section === 'shortlisted' ? shortlistedEntries : recommendedEntries
  ).filter((entry) => {
    if (!query) return true;
    const hay = `${entry.student.name} ${entry.student.department} ${entry.student.year} ${entry.student.skills.join(' ')}`.toLowerCase();
    return hay.includes(query);
  });

  const inspectedEntry =
    recommendedEntries.find((e) => e.student.id === activeStudentId) ||
    (section === 'profiles' ? recommendedEntries[0] : null);

  const openStudentProfile = (studentId: string) => {
    setActiveStudentId(studentId);
    markStudentReviewed(studentId, managedClub.id);
  };

  if (section === 'club_details') {
    return (
      <div className="space-y-6">
        <div>
          <p className="font-nav text-xs text-[#fbcfe8]">Managed Organization</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">{managedClub.name}</h1>
          <p className="mt-1 text-sm text-white/70">
            Overview of your club profile, required skills, and open leadership roles.
          </p>
        </div>

        <div className="cc-glass rounded-3xl overflow-hidden">
          <MediaBanner
            src={managedClub.coverImage}
            alt={managedClub.name}
            title={managedClub.name}
            category={managedClub.category}
            accentGradient={managedClub.accentGradient}
            className="h-56"
          />
          <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-display text-xl font-bold text-white">Club Description</h2>
              <p className="text-sm text-white/75 leading-relaxed">{managedClub.longDescription}</p>
              <div className="pt-2 text-xs font-nav text-white/70 space-y-1.5">
                <p>
                  <span className="text-white/45">Category:</span> {managedClub.category}
                </p>
                <p>
                  <span className="text-white/45">Required Skill Tags:</span>{' '}
                  {managedClub.tags.join(' · ')}
                </p>
                <p>
                  <span className="text-white/45">Schedule:</span> {managedClub.meetingSchedule}
                </p>
                <p>
                  <span className="text-white/45">Venue:</span> {managedClub.location}
                </p>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <h2 className="font-display text-xl font-bold text-white">
                Positions ({openPositionsCount} Open)
              </h2>
              {clubPositions.map((pos) => (
                <div
                  key={pos.id}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display text-sm font-bold text-white">{pos.title}</p>
                    <span
                      className={`text-xs font-nav font-semibold ${
                        pos.status === 'open' ? 'text-emerald-300' : 'text-white/45'
                      }`}
                    >
                      {pos.status === 'open' ? 'Open' : 'Filled'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-white/65">{pos.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="font-nav text-xs font-medium text-[#fbcfe8]">
            {managedClub.name} · Club Head Portal
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            {section === 'shortlisted'
              ? 'Shortlisted Students'
              : section === 'profiles'
                ? 'Authorized Student Profiles'
                : 'Discover Your Next Club Member'}
          </h1>
          <p className="mt-1.5 text-sm text-white/70">
            Review students matched to {managedClub.tags.join(', ')} and shortlist candidates for{' '}
            {managedClub.name}.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('head_club_details')}
          className="px-4 py-2.5 rounded-xl text-xs font-nav font-semibold text-white cc-glass hover:bg-white/10 transition-colors cursor-pointer self-start whitespace-nowrap"
        >
          View Club Details
        </button>
      </section>

      {/* Summary Cards (Dashboard view) */}
      {section === 'dashboard' && (
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            label="New Recommendations"
            value={recommendedEntries.length}
            detail={`Students matching ${managedClub.name} skills`}
            icon={<Sparkles className="w-5 h-5" />}
            accent="teal"
            onClick={() => navigate('head_recommended')}
          />
          <StatCard
            label="Students Reviewed"
            value={reviewedStudentIds.length}
            detail="Profiles inspected this recruitment cycle"
            icon={<Eye className="w-5 h-5" />}
            accent="blue"
            onClick={() => navigate('head_profiles')}
          />
          <StatCard
            label="Shortlisted Students"
            value={shortlistedEntries.length}
            detail="Candidates invited for club onboarding"
            icon={<UserCheck className="w-5 h-5" />}
            accent="emerald"
            onClick={() => navigate('head_shortlisted')}
          />
          <StatCard
            label="Open Positions"
            value={openPositionsCount}
            detail={`Across ${clubPositions.length} defined roles in ${managedClub.name}`}
            icon={<Briefcase className="w-5 h-5" />}
            accent="pink"
            onClick={() => navigate('head_club_details')}
          />
        </section>
      )}

      {/* Privacy Notice */}
      <section className="cc-blue-surface rounded-2xl px-5 py-3.5 flex items-center gap-3 text-xs sm:text-sm text-white/80">
        <Lock className="w-4 h-4 text-sky-300 shrink-0" />
        <span>
          Privacy enforced: You can only inspect talent proofs tagged for{' '}
          <strong className="text-white">{managedClub.name}</strong> ({managedClub.tags.join(', ')}
          ). Files belonging to unrelated clubs are automatically restricted.
        </span>
      </section>

      {/* Main Split: Recommended Student Cards + Authorized Profile Inspector */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-white">
              {section === 'shortlisted'
                ? `Shortlisted Candidates (${visibleEntries.length})`
                : `Recommended Students (${visibleEntries.length})`}
            </h2>
          </div>

          {visibleEntries.length === 0 ? (
            <div className="cc-glass rounded-2xl p-10 text-center">
              <p className="font-display text-lg font-bold text-white">
                {section === 'shortlisted'
                  ? 'No students shortlisted yet'
                  : 'No matching students found'}
              </p>
              <p className="mt-1 text-sm text-white/65">
                {section === 'shortlisted'
                  ? 'Open any recommended student profile and click Shortlist to add them here.'
                  : 'Try clearing your search query.'}
              </p>
            </div>
          ) : (
            visibleEntries.map(({ student, recommendation }) => {
              const isSelected = inspectedEntry?.student.id === student.id;
              return (
                <article
                  key={student.id}
                  className={`cc-glass rounded-2xl p-5 transition-all duration-150 ${
                    isSelected ? 'border-[#2dd4bf]/60 bg-white/[0.08]' : 'hover:border-white/20'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div
                        className={`w-12 h-12 rounded-xl bg-gradient-to-br ${student.avatarAccent} flex items-center justify-center font-display text-sm font-bold text-white shrink-0`}
                      >
                        {student.avatarInitials}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h3 className="font-display text-lg font-bold text-white">
                            {student.name}
                          </h3>
                          {recommendation.status === 'shortlisted' && (
                            <span className="inline-flex items-center gap-1 text-xs font-nav font-semibold text-emerald-300">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Shortlisted
                            </span>
                          )}
                          {recommendation.status === 'rejected' && (
                            <span className="inline-flex items-center gap-1 text-xs font-nav font-semibold text-rose-300">
                              <XCircle className="w-3.5 h-3.5" />
                              Rejected
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-white/65 font-nav">
                          {student.department} · {student.year}
                        </p>
                        <p className="mt-2 text-xs text-white/75 font-nav">
                          Matching skills: {recommendation.matchingInterests.join(' · ')}
                        </p>
                      </div>
                    </div>

                    <div className="sm:text-right shrink-0">
                      <p className="font-display text-2xl font-bold text-[#2dd4bf] tabular-nums">
                        {recommendation.matchPercentage}%
                      </p>
                      <p className="text-[11px] text-white/55 font-nav tabular-nums">
                        {recommendation.verifiedMatchingProofs.length} verified proofs
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={() => openStudentProfile(student.id)}
                      className="px-4 py-2 rounded-xl text-xs font-nav font-semibold text-white bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
                    >
                      View Profile &amp; Proofs
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateRecommendationStatus(student.id, managedClub.id, 'shortlisted')
                        }
                        disabled={recommendation.status === 'shortlisted'}
                        className="px-3.5 py-2 rounded-xl text-xs font-nav font-semibold text-white bg-[#0b8a78] hover:brightness-110 disabled:opacity-45 transition-all cursor-pointer"
                      >
                        {recommendation.status === 'shortlisted' ? 'Shortlisted' : 'Shortlist'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateRecommendationStatus(student.id, managedClub.id, 'rejected')
                        }
                        disabled={recommendation.status === 'rejected'}
                        className="px-3.5 py-2 rounded-xl text-xs font-nav font-semibold text-rose-200 bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/25 disabled:opacity-45 transition-all cursor-pointer"
                      >
                        {recommendation.status === 'rejected' ? 'Rejected' : 'Reject'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Right Sticky Inspector Panel */}
        <aside className="xl:col-span-5 cc-glass-strong rounded-3xl p-6 xl:sticky xl:top-24">
          {!inspectedEntry ? (
            <div className="py-10 text-center space-y-2">
              <Eye className="w-8 h-8 text-white/40 mx-auto" />
              <h3 className="font-display text-lg font-bold text-white">Select a Student</h3>
              <p className="text-xs text-white/65 max-w-xs mx-auto">
                Click &ldquo;View Profile &amp; Proofs&rdquo; on any recommended student to inspect
                their relevant verified certificates and videos.
              </p>
            </div>
          ) : (
            (() => {
              const { student, recommendation } = inspectedEntry;
              const authorizedProofs = getAuthorizedProofsForStudent(student.id);
              const totalStudentProofs = proofs.filter((p) => p.userId === student.id).length;
              const hiddenOtherClubCount = Math.max(0, totalStudentProofs - authorizedProofs.length);

              return (
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${student.avatarAccent} flex items-center justify-center font-display text-base font-bold text-white`}
                      >
                        {student.avatarInitials}
                      </div>
                      <div>
                        <h3 className="font-display text-xl font-bold text-white">
                          {student.name}
                        </h3>
                        <p className="text-xs text-white/65">
                          {student.department} · {student.year}
                        </p>
                      </div>
                    </div>
                    <span className="font-display text-xl font-bold text-[#2dd4bf] tabular-nums">
                      {recommendation.matchPercentage}%
                    </span>
                  </div>

                  {student.bio && (
                    <p className="text-sm text-white/75 leading-relaxed">{student.bio}</p>
                  )}

                  <div className="text-xs font-nav text-white/70 space-y-1">
                    <p>
                      <span className="text-white/45">Status:</span>{' '}
                      <span
                        className={`font-semibold capitalize ${
                          recommendation.status === 'shortlisted'
                            ? 'text-emerald-300'
                            : recommendation.status === 'rejected'
                              ? 'text-rose-300'
                              : 'text-[#fbcfe8]'
                        }`}
                      >
                        {recommendation.status}
                      </span>
                    </p>
                    <p>
                      <span className="text-white/45">Score breakdown:</span>{' '}
                      <span className="tabular-nums">
                        {recommendation.interestScore} skill pts + {recommendation.proofScore}{' '}
                        verified proof pts
                      </span>
                    </p>
                  </div>

                  {/* Authorized Talent Proofs */}
                  <div className="pt-4 border-t border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-display text-base font-bold text-white">
                        Relevant Talent Proofs ({authorizedProofs.length})
                      </h4>
                    </div>

                    {authorizedProofs.length === 0 ? (
                      <p className="text-xs text-white/60">
                        This student has not uploaded proofs matching {managedClub.name} skills yet.
                      </p>
                    ) : (
                      authorizedProofs.map((proof) => (
                        <div
                          key={proof.id}
                          className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5 flex items-start justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-nav text-white/55 capitalize">
                              {proof.type} · {proof.skillTag} ·{' '}
                              <span
                                className={
                                  proof.status === 'verified'
                                    ? 'text-emerald-300 font-semibold'
                                    : proof.status === 'rejected'
                                      ? 'text-rose-300'
                                      : 'text-amber-300'
                                }
                              >
                                {proof.status}
                              </span>
                            </p>
                            <p className="mt-1 text-sm font-semibold text-white truncate">
                              {proof.title}
                            </p>
                            <p className="mt-0.5 text-xs text-white/55 truncate">
                              {proof.fileName}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setPreviewProof(proof)}
                            className="px-3 py-1.5 rounded-lg text-xs font-nav font-semibold text-white bg-white/10 hover:bg-[#0b8a78] transition-colors cursor-pointer shrink-0"
                          >
                            Inspect
                          </button>
                        </div>
                      ))
                    )}

                    {hiddenOtherClubCount > 0 && (
                      <p className="text-[11px] text-white/50 flex items-center gap-1.5 pt-1">
                        <Lock className="w-3 h-3 shrink-0" />
                        <span>
                          {hiddenOtherClubCount} additional{' '}
                          {hiddenOtherClubCount === 1 ? 'proof' : 'proofs'} for unrelated clubs
                          hidden by privacy rules.
                        </span>
                      </p>
                    )}
                  </div>

                  {/* Shortlist & Reject Actions */}
                  <div className="pt-4 border-t border-white/10 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        updateRecommendationStatus(student.id, managedClub.id, 'shortlisted')
                      }
                      className="py-2.5 px-4 rounded-xl text-xs font-nav font-semibold text-white cc-active-gradient hover:brightness-110 transition-all cursor-pointer"
                    >
                      Shortlist Student
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateRecommendationStatus(student.id, managedClub.id, 'rejected')
                      }
                      className="py-2.5 px-4 rounded-xl text-xs font-nav font-semibold text-rose-200 bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/25 transition-all cursor-pointer"
                    >
                      Reject Candidate
                    </button>
                  </div>
                </div>
              );
            })()
          )}
        </aside>
      </section>

      {/* Proof Inspection Modal */}
      {previewProof && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="cc-glass-strong rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl animate-page-in">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-nav text-[#fbcfe8] capitalize">
                  Authorized Proof · {previewProof.type} · {previewProof.skillTag}
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-white">
                  {previewProof.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewProof(null)}
                aria-label="Close proof modal"
                className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#041411] p-4 flex flex-col items-center justify-center min-h-[220px]">
              {previewProof.fileUrl && !previewProof.fileMime?.includes('pdf') ? (
                <img
                  src={previewProof.fileUrl}
                  alt={previewProof.title}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-72 object-cover rounded-xl"
                />
              ) : (
                <div className="text-center py-6 space-y-2">
                  {previewProof.type === 'audio' ? (
                    <Mic className="w-10 h-10 text-sky-300 mx-auto" />
                  ) : previewProof.type === 'video' ? (
                    <Film className="w-10 h-10 text-[#fbcfe8] mx-auto" />
                  ) : (
                    <FileCheck2 className="w-10 h-10 text-[#2dd4bf] mx-auto" />
                  )}
                  <p className="text-sm font-semibold text-white">{previewProof.fileName}</p>
                  <p className="text-xs text-white/60">
                    {previewProof.organization || previewProof.description}
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewProof(null)}
                className="px-4 py-2 rounded-xl text-xs font-nav font-semibold text-white bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                Done Reviewing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
