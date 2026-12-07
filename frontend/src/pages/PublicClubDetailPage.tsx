import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle2, Clock, Send, Target, Users } from 'lucide-react';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import api, { getErrorMessage } from '../services/api';
import { Certificate, Club, ClubPosition, SkillGapReport } from '../types';

export default function PublicClubDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [club, setClub] = useState<Club | null>(null);
  const [skillGap, setSkillGap] = useState<SkillGapReport | null>(null);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  const [applyPosition, setApplyPosition] = useState<ClubPosition | null>(null);
  const [intro, setIntro] = useState('');
  const [portfolioLink, setPortfolioLink] = useState('');
  const [selectedCertIds, setSelectedCertIds] = useState<number[]>([]);
  const [submitMsg, setSubmitMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get<{ club: Club }>(`/clubs/${id}`)
      .then((res) => setClub(res.data.club))
      .catch(() => setClub(null))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (user?.role === 'student' && id) {
      api
        .get<{ skill_gap: SkillGapReport }>(`/clubs/${id}/skill-gap`)
        .then((res) => setSkillGap(res.data.skill_gap))
        .catch(() => {});
      api
        .get<{ certificates: Certificate[] }>('/certificates')
        .then((res) => setCertificates(res.data.certificates))
        .catch(() => {});
      const isStudyOrTechClub = [
        'Coding',
        'AI/ML',
        'Robotics',
        'Entrepreneurship',
        'Literature',
        'Debate',
      ].includes(club?.category || '');
      setPortfolioLink(
        user.student_profile?.portfolio_url ||
          (isStudyOrTechClub ? user.student_profile?.github_url : '') ||
          ''
      );
    }
  }, [user, id, club]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyPosition) return;
    setSubmitMsg(null);
    setSubmitting(true);
    try {
      const res = await api.post<{ leader_email_sent?: boolean; leader_email_status?: string }>(
        '/applications',
        {
          position_id: applyPosition.id,
          short_introduction: intro,
          portfolio_link: portfolioLink || undefined,
          certificate_ids: selectedCertIds,
        }
      );
      const emailNote = res.data.leader_email_sent
        ? ' Notification email sent to the club coordinator.'
        : res.data.leader_email_status
        ? ` (Note: ${res.data.leader_email_status})`
        : '';
      setSubmitMsg({
        type: 'ok',
        text: `Application submitted for ${applyPosition.title}!${emailNote}`,
      });
      setIntro('');
      setApplyPosition(null);
    } catch (err) {
      setSubmitMsg({ type: 'err', text: getErrorMessage(err) });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f1117] text-white">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-28 pb-20 space-y-8">
        <Link to="/clubs" className="inline-flex items-center gap-2 text-xs text-white/70 hover:text-white">
          <ArrowLeft className="w-4 h-4" /> Back to Clubs
        </Link>

        {loading ? (
          <div className="glass-panel rounded-3xl p-10 text-center text-sm text-white/60">
            Loading club details...
          </div>
        ) : !club ? (
          <div className="glass-panel rounded-3xl p-10 text-center text-sm text-rose-300">
            Club not found.
          </div>
        ) : (
          <>
            {submitMsg && (
              <div
                className={`p-4 rounded-2xl text-sm border ${
                  submitMsg.type === 'ok'
                    ? 'bg-[#2DD4BF]/15 border-[#2DD4BF]/30 text-[#2DD4BF]'
                    : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                }`}
              >
                {submitMsg.text}
              </div>
            )}

            <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-3 py-1 rounded-full bg-[#A78BFA]/15 text-[#A78BFA] text-xs font-semibold">
                      {club.category}
                    </span>
                    <StatusBadge status={club.status} />
                  </div>
                  <h1 className="font-heading font-extrabold text-3xl sm:text-4xl">{club.name}</h1>
                  {(club.club_head_name || club.club_head_email) && (
                    <p className="text-xs text-white/60 mt-1">
                      Club Leader:{' '}
                      <span className="text-white">
                        {club.club_head_name || club.club_head_email}
                      </span>
                      {club.club_head_name && club.club_head_email
                        ? ` (${club.club_head_email})`
                        : ''}
                    </p>
                  )}
                </div>
                <div className="text-xs text-white/70 space-y-1 text-right">
                  {club.meeting_schedule && (
                    <div className="flex items-center gap-1.5 justify-end">
                      <Clock className="w-3.5 h-3.5 text-[#2DD4BF]" /> {club.meeting_schedule}
                    </div>
                  )}
                  {club.application_deadline && (
                    <div className="flex items-center gap-1.5 justify-end">
                      <Calendar className="w-3.5 h-3.5 text-[#fbcfe8]" /> Deadline:{' '}
                      {club.application_deadline}
                    </div>
                  )}
                </div>
              </div>

              <p className="text-sm sm:text-base text-white/80 leading-relaxed">{club.description}</p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4">
                  <div className="text-xs text-white/50 mb-2">Activities</div>
                  <ul className="text-xs space-y-1 text-white/85">
                    {(club.activities || []).map((a) => (
                      <li key={a}>• {a}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4">
                  <div className="text-xs text-white/50 mb-2">Eligibility</div>
                  <div className="text-xs text-white/85 space-y-1">
                    <div>Departments: {(club.department_eligibility || ['All']).join(', ')}</div>
                    <div>Years: {(club.academic_eligibility || ['All']).join(', ')}</div>
                    <div>Commitment: ~{club.expected_hours_per_week} hrs/week</div>
                  </div>
                </div>
                <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4">
                  <div className="text-xs text-white/50 mb-2">Skills Sought</div>
                  <div className="flex flex-wrap gap-1.5">
                    {(club.skills_required || []).map((r) => (
                      <span
                        key={r.id}
                        className="px-2 py-0.5 rounded-md bg-white/10 text-[11px] text-white"
                      >
                        {r.skill_name} ({r.required_proficiency})
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Student Skill Gap Preview */}
            {skillGap && (
              <section className="glass-panel rounded-3xl p-6 space-y-4 border-[#2DD4BF]/25">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading font-bold text-xl flex items-center gap-2">
                    <Target className="w-5 h-5 text-[#2DD4BF]" /> Your Skill Readiness
                  </h2>
                  <span className="px-3 py-1 rounded-full bg-[#2DD4BF]/15 text-[#2DD4BF] font-bold text-sm">
                    {skillGap.readiness_percentage}% Ready
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <div className="text-white/60 mb-1.5">Skills You Have</div>
                    <div className="flex flex-wrap gap-1.5">
                      {skillGap.available_skills.length === 0 ? (
                        <span className="text-white/40">None matched yet</span>
                      ) : (
                        skillGap.available_skills.map((s) => (
                          <span
                            key={s.skill_id}
                            className="px-2.5 py-1 rounded-lg bg-[#2DD4BF]/15 text-[#2DD4BF] flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3 h-3" /> {s.skill_name} ({s.student_proficiency})
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                  <div>
                    <div className="text-white/60 mb-1.5">Missing Skills to Build</div>
                    <div className="flex flex-wrap gap-1.5">
                      {skillGap.missing_skills.length === 0 ? (
                        <span className="text-[#2DD4BF]">No missing skills!</span>
                      ) : (
                        skillGap.missing_skills.map((m) => (
                          <span
                            key={m.skill_id}
                            className="px-2.5 py-1 rounded-lg bg-[#fbcfe8]/15 text-[#fbcfe8]"
                          >
                            {m.skill_name} ({m.required_proficiency})
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Open Positions */}
            <section className="space-y-4">
              <h2 className="font-heading font-bold text-2xl flex items-center gap-2">
                <Users className="w-5 h-5 text-[#fbcfe8]" /> Available Positions
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(club.positions || []).map((pos) => (
                  <div key={pos.id} className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-heading font-bold text-lg">{pos.title}</h3>
                        <StatusBadge status={pos.status} />
                      </div>
                      <p className="text-xs text-white/70">{pos.description}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {(pos.required_skills || []).map((sk) => (
                          <span key={sk} className="px-2 py-0.5 rounded bg-white/10 text-[11px]">
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs">
                      <span className="text-white/60">
                        {pos.remaining_slots} of {pos.total_slots} slots open
                      </span>
                      {pos.status === 'Open' && club.status === 'Open' ? (
                        user?.role === 'student' ? (
                          <button
                            type="button"
                            onClick={() => {
                              setApplyPosition(pos);
                              setSubmitMsg(null);
                            }}
                            className="px-4 py-2 rounded-xl bg-[#fbcfe8] text-[#011d17] font-bold hover:opacity-90"
                          >
                            Apply Now
                          </button>
                        ) : !user ? (
                          <button
                            type="button"
                            onClick={() => navigate('/login')}
                            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold"
                          >
                            Login to Apply
                          </button>
                        ) : null
                      ) : (
                        <span className="text-white/40">Applications Closed</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </main>

      {/* Application Modal */}
      {applyPosition && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleApply}
            className="w-full max-w-lg rounded-3xl bg-[#111827] border border-white/15 p-6 space-y-4 shadow-2xl"
          >
            <h3 className="font-heading font-bold text-xl">
              Apply for {applyPosition.title}
            </h3>
            <p className="text-xs text-white/60">{club?.name}</p>

            {submitMsg?.type === 'err' && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">
                {submitMsg.text}
              </div>
            )}

            <div>
              <label className="block text-xs text-white/75 mb-1">
                Short Introduction & Why You Fit *
              </label>
              <textarea
                required
                minLength={10}
                rows={4}
                value={intro}
                onChange={(e) => setIntro(e.target.value)}
                placeholder="Share your relevant projects, skills, and what you want to contribute..."
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-white/75 mb-1">
                {['Coding', 'AI/ML', 'Robotics', 'Entrepreneurship', 'Literature', 'Debate'].includes(
                  club?.category || ''
                )
                  ? 'Portfolio or GitHub Link'
                  : 'Showcase / Performance / Portfolio Link (optional)'}
              </label>
              <input
                type="url"
                value={portfolioLink}
                onChange={(e) => setPortfolioLink(e.target.value)}
                placeholder={
                  ['Coding', 'AI/ML', 'Robotics', 'Entrepreneurship', 'Literature', 'Debate'].includes(
                    club?.category || ''
                  )
                    ? 'https://github.com/username'
                    : 'https://drive.google.com/... or showcase link'
                }
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2 text-sm"
              />
            </div>

            {certificates.length > 0 && (
              <div>
                <label className="block text-xs text-white/75 mb-1.5">
                  Attach Certificates (optional)
                </label>
                <div className="max-h-28 overflow-y-auto space-y-1.5">
                  {certificates.map((c) => (
                    <label key={c.id} className="flex items-center gap-2 text-xs text-white/80">
                      <input
                        type="checkbox"
                        checked={selectedCertIds.includes(c.id)}
                        onChange={(e) =>
                          setSelectedCertIds((prev) =>
                            e.target.checked ? [...prev, c.id] : prev.filter((x) => x !== c.id)
                          )
                        }
                        className="accent-[#2DD4BF]"
                      />
                      <span>
                        {c.title} ({c.verification_status})
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setApplyPosition(null)}
                className="px-4 py-2 rounded-xl border border-white/15 text-xs text-white/75"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-xl bg-[#fbcfe8] text-[#011d17] font-bold text-xs flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{submitting ? 'Submitting...' : 'Submit Application'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
