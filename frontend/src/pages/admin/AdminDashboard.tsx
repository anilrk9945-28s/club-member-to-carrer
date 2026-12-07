import { useEffect, useState } from 'react';
import { Award, BarChart3, FileText, FolderKanban, ShieldAlert, Users } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../services/api';

interface AdminDashboardData {
  summary: {
    total_students: number;
    total_club_heads: number;
    total_clubs: number;
    pending_clubs: number;
    total_applications: number;
    pending_certificates: number;
    open_reports: number;
    expired_opportunities: number;
    selection_rate_percentage: number;
    new_users_today?: number;
    new_users_logged_in_today?: number;
    active_logged_in_today?: number;
    total_login_sessions?: number;
  };
  analytics: {
    popular_clubs: Array<{ club_name: string; applications: number }>;
    most_requested_skills: Array<{ skill_name: string; club_count: number }>;
    application_statistics: Record<string, number>;
    active_departments: Array<{ department: string; students: number }>;
    popular_opportunity_categories: Array<{ category: string; count: number }>;
  };
}

export default function AdminDashboard() {
  const [data, setData] = useState<AdminDashboardData | null>(null);

  useEffect(() => {
    api.get<AdminDashboardData>('/admin/dashboard').then((res) => setData(res.data));
  }, []);

  return (
    <DashboardLayout
      title="Admin Analytics & Control"
      subtitle="Monitor platform usage, approvals, certificate verification, and skill demand"
    >
      {!data ? (
        <div className="glass-panel rounded-3xl p-8 text-center text-sm text-white/60">
          Loading platform analytics...
        </div>
      ) : (
        <div className="space-y-6">
          {/* Summary KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-panel rounded-2xl p-4">
              <div className="text-xs text-white/60 flex justify-between">
                Total Students <Users className="w-4 h-4 text-[#2DD4BF]" />
              </div>
              <div className="font-heading font-bold text-3xl mt-1">
                {data.summary.total_students}
              </div>
              <div className="text-[11px] text-white/50">
                {data.summary.total_club_heads} club heads ·{' '}
                {data.summary.new_users_logged_in_today ?? 0} new logged in today
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-4">
              <div className="text-xs text-white/60 flex justify-between">
                Total Clubs <FolderKanban className="w-4 h-4 text-[#A78BFA]" />
              </div>
              <div className="font-heading font-bold text-3xl mt-1">{data.summary.total_clubs}</div>
              <div className="text-[11px] text-[#fbcfe8]">
                {data.summary.pending_clubs} pending approval
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-4">
              <div className="text-xs text-white/60 flex justify-between">
                Applications <FileText className="w-4 h-4 text-[#fbcfe8]" />
              </div>
              <div className="font-heading font-bold text-3xl mt-1">
                {data.summary.total_applications}
              </div>
              <div className="text-[11px] text-[#2DD4BF]">
                {data.summary.selection_rate_percentage}% selection rate
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-4">
              <div className="text-xs text-white/60 flex justify-between">
                Review Queues <ShieldAlert className="w-4 h-4 text-amber-300" />
              </div>
              <div className="font-heading font-bold text-3xl mt-1">
                {data.summary.pending_certificates}
              </div>
              <div className="text-[11px] text-white/60">
                pending certs · {data.summary.open_reports} open reports
              </div>
            </div>
          </div>

          {/* Analytics Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="glass-panel rounded-3xl p-6 space-y-4">
              <h2 className="font-heading font-bold text-lg flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#fbcfe8]" /> Popular Clubs by Applications
              </h2>
              {data.analytics.popular_clubs.length === 0 ? (
                <p className="text-xs text-white/50">No application data yet.</p>
              ) : (
                <div className="space-y-3">
                  {data.analytics.popular_clubs.map((c) => {
                    const max = Math.max(1, ...data.analytics.popular_clubs.map((x) => x.applications));
                    return (
                      <div key={c.club_name} className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span>{c.club_name}</span>
                          <span className="font-bold text-[#2DD4BF]">{c.applications}</span>
                        </div>
                        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#fbcfe8] to-[#2DD4BF]"
                            style={{ width: `${(c.applications / max) * 100}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="glass-panel rounded-3xl p-6 space-y-4">
              <h2 className="font-heading font-bold text-lg flex items-center gap-2">
                <Award className="w-5 h-5 text-[#2DD4BF]" /> Most Requested Club Skills
              </h2>
              {data.analytics.most_requested_skills.length === 0 ? (
                <p className="text-xs text-white/50">No skill requirement data yet.</p>
              ) : (
                <div className="space-y-3">
                  {data.analytics.most_requested_skills.map((s) => {
                    const max = Math.max(
                      1,
                      ...data.analytics.most_requested_skills.map((x) => x.club_count)
                    );
                    return (
                      <div key={s.skill_name} className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span>{s.skill_name}</span>
                          <span className="font-bold text-[#A78BFA]">{s.club_count} clubs</span>
                        </div>
                        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full bg-[#A78BFA]"
                            style={{ width: `${(s.club_count / max) * 100}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="glass-panel rounded-3xl p-6 space-y-3">
              <h2 className="font-heading font-bold text-lg">Active Student Departments</h2>
              {data.analytics.active_departments.length === 0 ? (
                <p className="text-xs text-white/50">No department data yet.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {data.analytics.active_departments.map((d) => (
                    <span
                      key={d.department}
                      className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs"
                    >
                      {d.department}: <strong className="text-[#2DD4BF]">{d.students}</strong>
                    </span>
                  ))}
                </div>
              )}
            </section>

            <section className="glass-panel rounded-3xl p-6 space-y-3">
              <h2 className="font-heading font-bold text-lg">Application Breakdown</h2>
              <div className="flex flex-wrap gap-2">
                {Object.entries(data.analytics.application_statistics).length === 0 ? (
                  <p className="text-xs text-white/50">No applications yet.</p>
                ) : (
                  Object.entries(data.analytics.application_statistics).map(([status, count]) => (
                    <span
                      key={status}
                      className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs"
                    >
                      {status}: <strong className="text-[#fbcfe8]">{count}</strong>
                    </span>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
