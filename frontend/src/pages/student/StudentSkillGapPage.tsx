import { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Target, Trophy, XCircle } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../services/api';
import { Club, SkillGapReport } from '../../types';

export default function StudentSkillGapPage() {
  const [clubs, setClubs] = useState<Club[]>([]);
  const [selectedClubId, setSelectedClubId] = useState<number | null>(null);
  const [gap, setGap] = useState<SkillGapReport | null>(null);

  useEffect(() => {
    api.get<{ clubs: Club[] }>('/clubs').then((res) => {
      setClubs(res.data.clubs);
      if (res.data.clubs.length > 0) {
        setSelectedClubId(res.data.clubs[0].id);
      }
    });
  }, []);

  useEffect(() => {
    if (!selectedClubId) return;
    api
      .get<{ skill_gap: SkillGapReport }>(`/clubs/${selectedClubId}/skill-gap`)
      .then((res) => setGap(res.data.skill_gap));
  }, [selectedClubId]);

  return (
    <DashboardLayout
      title="Skill Gap Analysis"
      subtitle="Compare your current skill proficiencies against club and position requirements"
    >
      <div className="space-y-6">
        <div className="glass-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm font-medium text-white/80">Select target club:</div>
          <select
            value={selectedClubId ?? ''}
            onChange={(e) => setSelectedClubId(Number(e.target.value))}
            className="rounded-xl bg-[#111827] border border-white/15 px-4 py-2 text-sm min-w-[260px]"
          >
            {clubs.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.category})
              </option>
            ))}
          </select>
        </div>

        {gap && (
          <>
            <div className="glass-panel rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-heading font-bold text-2xl">{gap.club_name}</h2>
                <p className="text-xs text-white/60">{gap.club_category}</p>
              </div>
              <div className="flex items-center gap-3 px-4 py-2 rounded-2xl bg-[#2DD4BF]/15 border border-[#2DD4BF]/30">
                <Target className="w-5 h-5 text-[#2DD4BF]" />
                <div>
                  <div className="font-heading font-extrabold text-2xl text-[#2DD4BF]">
                    {gap.readiness_percentage}%
                  </div>
                  <div className="text-[10px] uppercase text-white/60">Skill Readiness</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <section className="glass-panel rounded-3xl p-6 space-y-3">
                <h3 className="font-heading font-bold text-lg text-[#2DD4BF] flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" /> Available Skills ({gap.available_skills.length})
                </h3>
                {gap.available_skills.length === 0 ? (
                  <p className="text-xs text-white/55">No matching skills registered yet.</p>
                ) : (
                  <div className="space-y-2">
                    {gap.available_skills.map((s) => (
                      <div
                        key={s.skill_id}
                        className="rounded-xl bg-white/[0.03] border border-white/10 p-3 flex items-center justify-between text-xs"
                      >
                        <span className="font-semibold">{s.skill_name}</span>
                        <span className={s.meets_requirement ? 'text-[#2DD4BF]' : 'text-amber-300'}>
                          Yours: {s.student_proficiency} · Req: {s.required_proficiency}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="glass-panel rounded-3xl p-6 space-y-3">
                <h3 className="font-heading font-bold text-lg text-[#fbcfe8] flex items-center gap-2">
                  <XCircle className="w-5 h-5" /> Missing Skills ({gap.missing_skills.length})
                </h3>
                {gap.missing_skills.length === 0 ? (
                  <p className="text-xs text-[#2DD4BF]">You have all listed skills for this club!</p>
                ) : (
                  <div className="space-y-2.5">
                    {gap.missing_skills.map((m) => (
                      <div
                        key={m.skill_id}
                        className="rounded-xl bg-white/[0.03] border border-white/10 p-3 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between font-semibold">
                          <span>{m.skill_name}</span>
                          <span className="text-[#fbcfe8]">Target: {m.required_proficiency}</span>
                        </div>
                        <div className="text-white/60 flex items-start gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#A78BFA]" />
                          <span>{(m.learning_resources || []).join(' · ')}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Position-level Gaps */}
            {gap.position_gaps.length > 0 && (
              <section className="glass-panel rounded-3xl p-6 space-y-3">
                <h3 className="font-heading font-bold text-lg">Position Readiness Breakdown</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {gap.position_gaps.map((pg) => (
                    <div
                      key={pg.position_id}
                      className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 text-xs space-y-2"
                    >
                      <div className="font-heading font-bold text-sm">{pg.position_title}</div>
                      <div className="text-[#2DD4BF]">
                        Available: {pg.available.length ? pg.available.join(', ') : 'None'}
                      </div>
                      <div className="text-[#fbcfe8]">
                        Missing: {pg.missing.length ? pg.missing.join(', ') : 'None'}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Recommended Workshops & Competitions */}
            <section className="glass-panel rounded-3xl p-6 space-y-3">
              <h3 className="font-heading font-bold text-lg flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-300" /> Recommended Workshops & Competitions
              </h3>
              {gap.recommended_opportunities.length === 0 ? (
                <p className="text-xs text-white/55">
                  No active matching workshops or competitions posted yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {gap.recommended_opportunities.map((o) => (
                    <div
                      key={o.id}
                      className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 text-xs space-y-1"
                    >
                      <div className="font-semibold text-sm">{o.title}</div>
                      <div className="text-white/60">
                        {o.category} · {o.organizer} · Due {o.registration_deadline}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
