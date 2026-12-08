import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import api, { getErrorMessage } from '../../services/api';
import { Club, Opportunity, SkillGapReport } from '../../types';

interface RemainingGap {
  skill_name: string;
  domain: string;
  current_proficiency: string;
  target_proficiency: string;
  gap_type: string;
  club_names: string[];
  learning_resources: string[];
}

interface CompletedGap {
  progress_id: number;
  skill_name: string;
  domain: string;
  current_proficiency: string;
  target_proficiency: string;
  notes?: string | null;
  completed_at?: string | null;
}

interface InterestSkillGapReport {
  has_interests: boolean;
  entered_interests: string[];
  preferred_categories: string[];
  matched_domains: string[];
  matched_clubs: Array<{ id: number; name: string; category: string; status: string }>;
  expert_readiness_percentage: number;
  remaining_gaps: RemainingGap[];
  completed_gaps: CompletedGap[];
  already_expert_skills: Array<{
    skill_name: string;
    domain: string;
    current_proficiency: string;
  }>;
  recommended_opportunities: Opportunity[];
}

export default function StudentSkillGapPage() {
  const [report, setReport] = useState<InterestSkillGapReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Optional manual club inspector (secondary)
  const [showClubCompare, setShowClubCompare] = useState(false);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [selectedClubId, setSelectedClubId] = useState<number | null>(null);
  const [clubGap, setClubGap] = useState<SkillGapReport | null>(null);

  const loadInterestGaps = async () => {
    setLoading(true);
    try {
      const res = await api.get<{ skill_gap_report: InterestSkillGapReport }>(
        '/students/skill-gaps/my'
      );
      setReport(res.data.skill_gap_report);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInterestGaps();
  }, []);

  useEffect(() => {
    if (!showClubCompare || clubs.length > 0) return;
    api.get<{ clubs: Club[] }>('/clubs').then((res) => {
      setClubs(res.data.clubs);
      if (res.data.clubs.length > 0) setSelectedClubId(res.data.clubs[0].id);
    });
  }, [showClubCompare]);

  useEffect(() => {
    if (!showClubCompare || !selectedClubId) return;
    api
      .get<{ skill_gap: SkillGapReport }>(`/clubs/${selectedClubId}/skill-gap`)
      .then((res) => setClubGap(res.data.skill_gap));
  }, [showClubCompare, selectedClubId]);

  const markCompleted = async (gap: RemainingGap) => {
    setMsg(null);
    try {
      const res = await api.post<{
        message: string;
        skill_gap_report: InterestSkillGapReport;
      }>('/students/skill-gaps/complete', {
        skill_name: gap.skill_name,
        domain: gap.domain,
        notes: notesMap[gap.skill_name] || undefined,
        upgrade_skill: true,
      });
      setReport(res.data.skill_gap_report);
      setMsg({
        type: 'ok',
        text: `${res.data.message} Your expert mastery score and profile skills were updated.`,
      });
    } catch (err) {
      setMsg({ type: 'err', text: getErrorMessage(err) });
    }
  };

  const reopenGap = async (progressId: number) => {
    setMsg(null);
    try {
      const res = await api.delete<{
        message: string;
        skill_gap_report: InterestSkillGapReport;
      }>(`/students/skill-gaps/complete/${progressId}`);
      setReport(res.data.skill_gap_report);
      setMsg({ type: 'ok', text: res.data.message });
    } catch (err) {
      setMsg({ type: 'err', text: getErrorMessage(err) });
    }
  };

  return (
    <DashboardLayout
      title="Your Interest-Based Skill Gaps"
      subtitle="Focused ONLY on what you still need to learn to become an Expert in your chosen domains"
    >
      <div className="space-y-6">
        {msg && (
          <div
            className={`p-3.5 rounded-xl text-xs border ${
              msg.type === 'ok'
                ? 'bg-[#2DD4BF]/15 border-[#2DD4BF]/30 text-[#2DD4BF]'
                : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
            }`}
          >
            {msg.text}
          </div>
        )}

        {loading ? (
          <div className="glass-panel rounded-3xl p-8 text-center text-sm text-white/60">
            Analyzing your interests and expert mastery roadmap...
          </div>
        ) : !report || !report.has_interests ? (
          <div className="glass-panel rounded-3xl p-10 text-center space-y-3">
            <h2 className="font-heading font-bold text-xl">Tell Us What You Are Interested In</h2>
            <p className="text-sm text-white/70 max-w-lg mx-auto">
              Add your interests or preferred club categories in your profile (for example: Dance,
              Coding, Architecture &amp; Stage Design, Robotics, AI/ML, or Sports). We will
              automatically show only the skills you need to master that domain.
            </p>
            <Link
              to="/student/profile"
              className="inline-block px-5 py-2.5 rounded-xl bg-[#fbcfe8] text-[#011d17] font-bold text-xs"
            >
              Set My Interests in Profile →
            </Link>
          </div>
        ) : (
          <>
            {/* Domain Summary Header */}
            <div className="glass-panel rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="text-xs text-white/60 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#fbcfe8]" /> Active Domains Based on Your
                  Interests
                </div>
                <div className="flex flex-wrap gap-2">
                  {(report.matched_domains.length > 0
                    ? report.matched_domains
                    : report.entered_interests
                  ).map((d) => (
                    <span
                      key={d}
                      className="px-3 py-1 rounded-xl bg-[#fbcfe8]/15 border border-[#fbcfe8]/30 text-[#fbcfe8] text-xs font-semibold"
                    >
                      {d}
                    </span>
                  ))}
                </div>
                {report.matched_clubs.length > 0 && (
                  <p className="text-xs text-white/60">
                    Matching clubs:{' '}
                    {report.matched_clubs.map((c) => c.name).join(' · ')}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-[#2DD4BF]/15 border border-[#2DD4BF]/30">
                <Target className="w-5 h-5 text-[#2DD4BF]" />
                <div>
                  <div className="font-heading font-extrabold text-2xl text-[#2DD4BF]">
                    {report.expert_readiness_percentage}%
                  </div>
                  <div className="text-[10px] uppercase text-white/60">
                    Expert Domain Mastery
                  </div>
                </div>
              </div>
            </div>

            {/* Remaining Skills to Become an Expert */}
            <section className="glass-panel rounded-3xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-heading font-bold text-xl text-[#fbcfe8]">
                  Skills Left to Become an Expert ({report.remaining_gaps.length})
                </h2>
                <Link to="/student/profile" className="text-xs text-[#2DD4BF] hover:underline">
                  Update interests →
                </Link>
              </div>

              {report.remaining_gaps.length === 0 ? (
                <div className="rounded-2xl bg-[#2DD4BF]/10 border border-[#2DD4BF]/30 p-5 text-sm text-[#2DD4BF]">
                  You have mastered or completed every skill gap in your selected domain(s)!
                </div>
              ) : (
                <div className="space-y-3">
                  {report.remaining_gaps.map((gap) => (
                    <div
                      key={`${gap.domain}-${gap.skill_name}`}
                      className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-heading font-bold text-base">
                              {gap.skill_name}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-lg bg-[#A78BFA]/15 text-[#A78BFA] text-[11px] font-semibold">
                              {gap.domain}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-lg bg-amber-400/15 text-amber-200 text-[11px]">
                              {gap.gap_type}
                            </span>
                          </div>
                          <div className="text-xs text-white/60 mt-1">
                            Current: <strong className="text-white">{gap.current_proficiency}</strong>{' '}
                            → Goal: <strong className="text-[#2DD4BF]">{gap.target_proficiency}</strong>
                          </div>
                        </div>
                      </div>

                      {gap.learning_resources.length > 0 && (
                        <div className="text-xs text-white/75 flex items-start gap-2">
                          <BookOpen className="w-4 h-4 shrink-0 mt-0.5 text-[#2DD4BF]" />
                          <span>{gap.learning_resources.join(' · ')}</span>
                        </div>
                      )}

                      <div className="pt-2 border-t border-white/10 flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={notesMap[gap.skill_name] || ''}
                          onChange={(e) =>
                            setNotesMap({ ...notesMap, [gap.skill_name]: e.target.value })
                          }
                          placeholder="Optional note (e.g. Completed in Dance Club workshop)..."
                          className="flex-1 rounded-xl bg-white/5 border border-white/10 px-3 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => markCompleted(gap)}
                          className="px-4 py-2 rounded-xl bg-[#2DD4BF] text-[#011d17] font-bold text-xs flex items-center justify-center gap-1.5 hover:opacity-90"
                        >
                          <CheckCircle2 className="w-4 h-4" /> I Completed This Skill Gap
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Completed Skill Gaps During Club Journey */}
            <section className="glass-panel rounded-3xl p-6 space-y-4">
              <h2 className="font-heading font-bold text-lg text-[#2DD4BF] flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" /> Completed Skill Gaps (
                {report.completed_gaps.length + report.already_expert_skills.length})
              </h2>
              {report.completed_gaps.length === 0 && report.already_expert_skills.length === 0 ? (
                <p className="text-xs text-white/55">
                  As you learn in your club, click &ldquo;I Completed This Skill Gap&rdquo; above to
                  track your progress here.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {report.completed_gaps.map((cg) => (
                    <div
                      key={cg.progress_id}
                      className="rounded-2xl bg-[#2DD4BF]/10 border border-[#2DD4BF]/25 p-4 flex items-start justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="font-heading font-bold text-sm text-[#2DD4BF]">
                          {cg.skill_name}
                        </div>
                        <div className="text-white/70 mt-0.5">
                          {cg.domain} · Completed{' '}
                          {cg.completed_at ? new Date(cg.completed_at).toLocaleDateString() : ''}
                        </div>
                        {cg.notes && <div className="text-white/60 mt-1">{cg.notes}</div>}
                      </div>
                      <button
                        type="button"
                        onClick={() => reopenGap(cg.progress_id)}
                        className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] text-white/80 flex items-center gap-1 shrink-0"
                        title="Move back to remaining gaps"
                      >
                        <RotateCcw className="w-3 h-3" /> Reopen
                      </button>
                    </div>
                  ))}
                  {report.already_expert_skills.map((ex) => (
                    <div
                      key={ex.skill_name}
                      className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 text-xs"
                    >
                      <div className="font-heading font-bold text-sm text-[#2DD4BF]">
                        {ex.skill_name}
                      </div>
                      <div className="text-white/65 mt-0.5">
                        {ex.domain} · Already {ex.current_proficiency} (Expert)
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Matching Out-of-College Opportunities to Close Remaining Gaps */}
            {report.recommended_opportunities.length > 0 && (
              <section className="glass-panel rounded-3xl p-6 space-y-3">
                <h2 className="font-heading font-bold text-lg flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-300" /> Out-of-College Events to Build
                  These Skills
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {report.recommended_opportunities.map((o) => (
                    <Link
                      key={o.id}
                      to="/opportunities"
                      className="rounded-2xl bg-white/[0.03] border border-white/10 hover:border-[#2DD4BF]/40 p-4 text-xs space-y-1 transition"
                    >
                      <div className="font-semibold text-sm">{o.title}</div>
                      <div className="text-white/60">
                        {o.category} · {o.organizer} · Due {o.registration_deadline}
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* Optional Club-Specific Comparison */}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setShowClubCompare((v) => !v)}
            className="text-xs text-white/65 hover:text-white underline"
          >
            {showClubCompare
              ? 'Hide specific club comparison'
              : 'Optional: Compare skills against a specific club manually'}
          </button>

          {showClubCompare && (
            <div className="mt-4 glass-panel rounded-3xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-semibold">Inspect Specific Club Requirements</span>
                <select
                  value={selectedClubId ?? ''}
                  onChange={(e) => setSelectedClubId(Number(e.target.value))}
                  className="rounded-xl bg-[#111827] border border-white/15 px-4 py-2 text-xs"
                >
                  {clubs.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.category})
                    </option>
                  ))}
                </select>
              </div>
              {clubGap && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <div className="text-[#2DD4BF] font-semibold mb-1.5">
                      Available ({clubGap.available_skills.length})
                    </div>
                    {clubGap.available_skills.map((s) => (
                      <div key={s.skill_id} className="text-white/80">
                        • {s.skill_name} ({s.student_proficiency})
                      </div>
                    ))}
                  </div>
                  <div>
                    <div className="text-[#fbcfe8] font-semibold mb-1.5">
                      Missing ({clubGap.missing_skills.length})
                    </div>
                    {clubGap.missing_skills.map((m) => (
                      <div key={m.skill_id} className="text-white/80">
                        • {m.skill_name} (Req: {m.required_proficiency})
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
