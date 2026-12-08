import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Bell,
  Briefcase,
  FileText,
  Sparkles,
  Target,
  UserCheck,
  Users,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  ApplicationItem,
  ClubPosition,
  NotificationItem,
  Opportunity,
  RecommendationItem,
  StudentProfile,
} from '../../types';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [recs, setRecs] = useState<RecommendationItem[]>([]);
  const [recommendedOpps, setRecommendedOpps] = useState<Opportunity[]>([]);
  const [positions, setPositions] = useState<ClubPosition[]>([]);
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [communityStats, setCommunityStats] = useState<{
    new_users_logged_in_today: number;
    total_registered_students: number;
  } | null>(null);
  const [domainGaps, setDomainGaps] = useState<
    Array<{
      skill_name: string;
      domain: string;
      gap_type: string;
      learning_resources: string[];
    }>
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get<{ profile: StudentProfile }>('/students/profile'),
      api.get<{
        recommendations: RecommendationItem[];
        recommended_opportunities: Opportunity[];
      }>('/recommendations'),
      api.get<{ positions: ClubPosition[] }>('/positions', { params: { status: 'Open' } }),
      api.get<{ applications: ApplicationItem[] }>('/applications/my'),
      api.get<{ notifications: NotificationItem[] }>('/notifications'),
      api.get<{
        stats: { new_users_logged_in_today: number; total_registered_students: number };
      }>('/community/activity'),
      api.get<{
        skill_gap_report: {
          remaining_gaps: Array<{
            skill_name: string;
            domain: string;
            gap_type: string;
            learning_resources: string[];
          }>;
        };
      }>('/students/skill-gaps/my'),
    ])
      .then(([pRes, rRes, posRes, appRes, nRes, cRes, gRes]) => {
        setProfile(pRes.data.profile);
        setRecs(rRes.data.recommendations);
        setRecommendedOpps(rRes.data.recommended_opportunities);
        setPositions(posRes.data.positions);
        setApplications(appRes.data.applications);
        setNotifications(nRes.data.notifications);
        setCommunityStats(cRes.data.stats);
        setDomainGaps(gRes.data.skill_gap_report.remaining_gaps || []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout
      title={`Welcome, ${user?.full_name || 'Student'}`}
      subtitle="Your personalized skill profile, club matches, applications, and growth plan"
    >
      {loading ? (
        <div className="glass-panel rounded-3xl p-8 text-center text-sm text-white/60">
          Loading your dashboard...
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top KPI Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between text-xs text-white/60">
                <span>Profile Completion</span>
                <UserCheck className="w-4 h-4 text-[#2DD4BF]" />
              </div>
              <div className="font-heading font-bold text-3xl text-[#2DD4BF]">
                {profile?.completion_percentage ?? 0}%
              </div>
              <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#fbcfe8] to-[#2DD4BF]"
                  style={{ width: `${profile?.completion_percentage ?? 0}%` }}
                />
              </div>
              <Link to="/student/profile" className="text-xs text-[#fbcfe8] hover:underline block">
                Complete profile →
              </Link>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-white/60">
                <span>Skills & Certificates</span>
                <Award className="w-4 h-4 text-[#fbcfe8]" />
              </div>
              <div className="font-heading font-bold text-3xl">
                {profile?.skills?.length ?? 0}{' '}
                <span className="text-sm font-normal text-white/60">
                  skills · {profile?.certificates?.length ?? 0} certs
                </span>
              </div>
              <Link to="/student/skills" className="text-xs text-[#2DD4BF] hover:underline block">
                Manage skills & certificates →
              </Link>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-white/60">
                <span>My Applications</span>
                <FileText className="w-4 h-4 text-[#A78BFA]" />
              </div>
              <div className="font-heading font-bold text-3xl">{applications.length}</div>
              <Link
                to="/student/applications"
                className="text-xs text-[#A78BFA] hover:underline block"
              >
                Track statuses →
              </Link>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-white/60">
                <span>Open Club Positions</span>
                <Briefcase className="w-4 h-4 text-[#2DD4BF]" />
              </div>
              <div className="font-heading font-bold text-3xl">{positions.length}</div>
              <Link to="/clubs" className="text-xs text-[#fbcfe8] hover:underline block">
                Explore open roles →
              </Link>
            </div>
          </div>

          {/* Community & Old Users Login History Banner */}
          {communityStats && (
            <div className="glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-[#A78BFA]/30">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#A78BFA]/15 flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5 text-[#A78BFA]" />
                </div>
                <div>
                  <div className="font-heading font-bold text-base">
                    {communityStats.new_users_logged_in_today} New User
                    {communityStats.new_users_logged_in_today === 1 ? '' : 's'} Logged In Today ·{' '}
                    {communityStats.total_registered_students} Total Members
                  </div>
                  <p className="text-xs text-white/65 mt-0.5">
                    Explore existing & old users&apos; login history, which clubs they applied to,
                    and their skills &amp; interests.
                  </p>
                </div>
              </div>
              <Link
                to="/student/community"
                className="shrink-0 px-4 py-2.5 rounded-xl bg-[#fbcfe8] text-[#011d17] font-bold text-xs hover:opacity-90"
              >
                View Old Users &amp; Login History →
              </Link>
            </div>
          )}

          {/* Recommended Clubs & Skill Suggestions */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-8 glass-panel rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-heading font-bold text-lg flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#fbcfe8]" /> Top Recommended Clubs
                </h2>
                <Link
                  to="/student/recommendations"
                  className="text-xs text-[#2DD4BF] hover:underline flex items-center gap-1"
                >
                  View all <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="space-y-3">
                {recs.slice(0, 3).map((rec) => (
                  <Link
                    key={rec.club_id}
                    to={`/clubs/${rec.club_id}`}
                    className="block rounded-2xl bg-white/[0.03] border border-white/10 hover:border-[#fbcfe8]/40 p-4 transition"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-heading font-bold text-base">{rec.club.name}</span>
                          <span className="text-[11px] px-2 py-0.5 rounded bg-white/10 text-white/75">
                            {rec.club.category}
                          </span>
                        </div>
                        <p className="text-xs text-white/70 mt-1">{rec.explanation}</p>
                      </div>
                      <span className="shrink-0 px-3 py-1 rounded-xl bg-[#2DD4BF]/15 text-[#2DD4BF] font-bold text-sm">
                        {rec.match_percentage}%
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            <section className="lg:col-span-4 glass-panel rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-heading font-bold text-lg flex items-center gap-2">
                  <Target className="w-5 h-5 text-[#2DD4BF]" /> Skill Suggestions
                </h2>
                <Link to="/student/skill-gaps" className="text-xs text-[#fbcfe8] hover:underline">
                  Full analysis
                </Link>
              </div>
              {domainGaps.length === 0 ? (
                <p className="text-xs text-white/60">
                  Add your interests in My Profile to see the skills needed to master your domain.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {domainGaps.slice(0, 4).map((m) => (
                    <div
                      key={`${m.domain}-${m.skill_name}`}
                      className="rounded-xl bg-white/[0.03] border border-white/10 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between font-semibold">
                        <span>{m.skill_name}</span>
                        <span className="text-[#fbcfe8]">{m.domain}</span>
                      </div>
                      <div className="text-[11px] text-[#2DD4BF] mt-0.5">{m.gap_type}</div>
                      {m.learning_resources?.[0] && (
                        <p className="text-white/60 mt-1">{m.learning_resources[0]}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Applications, Opportunities, Notifications */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section className="glass-panel rounded-3xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-heading font-bold text-base">Application Status</h3>
                <Link to="/student/applications" className="text-xs text-[#2DD4BF] hover:underline">
                  All
                </Link>
              </div>
              {applications.length === 0 ? (
                <p className="text-xs text-white/55">No applications submitted yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {applications.slice(0, 4).map((app) => (
                    <div
                      key={app.id}
                      className="rounded-xl bg-white/[0.03] border border-white/10 p-3 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold truncate">{app.position_title}</div>
                        <div className="text-white/60 truncate">{app.club_name}</div>
                      </div>
                      <StatusBadge status={app.status} />
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="glass-panel rounded-3xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-heading font-bold text-base">Upcoming Opportunities</h3>
                <Link to="/opportunities" className="text-xs text-[#fbcfe8] hover:underline">
                  Explore
                </Link>
              </div>
              {recommendedOpps.length === 0 ? (
                <p className="text-xs text-white/55">No upcoming opportunities right now.</p>
              ) : (
                <div className="space-y-2.5">
                  {recommendedOpps.slice(0, 4).map((opp) => (
                    <div
                      key={opp.id}
                      className="rounded-xl bg-white/[0.03] border border-white/10 p-3 text-xs"
                    >
                      <div className="font-semibold">{opp.title}</div>
                      <div className="text-white/60 mt-0.5">
                        {opp.category} · Due {opp.registration_deadline}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="glass-panel rounded-3xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-heading font-bold text-base flex items-center gap-1.5">
                  <Bell className="w-4 h-4 text-[#A78BFA]" /> Recent Notifications
                </h3>
                <Link to="/student/notifications" className="text-xs text-[#2DD4BF] hover:underline">
                  View all
                </Link>
              </div>
              {notifications.length === 0 ? (
                <p className="text-xs text-white/55">You are all caught up.</p>
              ) : (
                <div className="space-y-2.5">
                  {notifications.slice(0, 4).map((n) => (
                    <div
                      key={n.id}
                      className="rounded-xl bg-white/[0.03] border border-white/10 p-3 text-xs"
                    >
                      <div className="font-semibold">{n.title}</div>
                      <p className="text-white/60 mt-0.5 line-clamp-2">{n.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
