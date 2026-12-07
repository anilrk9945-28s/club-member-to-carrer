import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import api, { getErrorMessage } from '../../services/api';
import { ApplicationItem } from '../../types';

export default function StudentApplicationsPage() {
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  const loadApps = async () => {
    setLoading(true);
    try {
      const res = await api.get<{ applications: ApplicationItem[] }>('/applications/my');
      setApplications(res.data.applications);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApps();
  }, []);

  const withdraw = async (id: number) => {
    setMsg(null);
    try {
      await api.patch(`/applications/${id}/status`, { status: 'Withdrawn' });
      await loadApps();
    } catch (err) {
      setMsg(getErrorMessage(err));
    }
  };

  return (
    <DashboardLayout
      title="My Applications"
      subtitle="Track application status updates and review history in real time"
    >
      <div className="space-y-4">
        {msg && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">
            {msg}
          </div>
        )}
        {loading ? (
          <div className="glass-panel rounded-3xl p-8 text-center text-sm text-white/60">
            Loading applications...
          </div>
        ) : applications.length === 0 ? (
          <div className="glass-panel rounded-3xl p-10 text-center space-y-3">
            <p className="text-sm text-white/70">You haven't applied to any club positions yet.</p>
            <Link
              to="/clubs"
              className="inline-block px-5 py-2.5 rounded-xl bg-[#fbcfe8] text-[#011d17] font-bold text-xs"
            >
              Explore Clubs
            </Link>
          </div>
        ) : (
          applications.map((app) => (
            <div key={app.id} className="glass-panel rounded-3xl p-6 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/clubs/${app.club_id}`}
                      className="font-heading font-bold text-lg hover:text-[#fbcfe8]"
                    >
                      {app.position_title}
                    </Link>
                    <StatusBadge status={app.status} />
                  </div>
                  <div className="text-xs text-white/60 mt-0.5">
                    {app.club_name} ({app.club_category}) · Applied{' '}
                    {new Date(app.applied_at).toLocaleDateString()}
                  </div>
                </div>
                {['Pending', 'Under Review', 'Shortlisted'].includes(app.status) && (
                  <button
                    type="button"
                    onClick={() => withdraw(app.id)}
                    className="px-3.5 py-1.5 rounded-xl border border-rose-500/30 text-rose-300 hover:bg-rose-500/10 text-xs"
                  >
                    Withdraw
                  </button>
                )}
              </div>

              <p className="text-xs sm:text-sm text-white/80">{app.short_introduction}</p>

              {app.reviews && app.reviews.length > 0 && (
                <div className="pt-3 border-t border-white/10 space-y-1.5">
                  <div className="text-[11px] uppercase tracking-wider text-white/50">
                    Review Updates
                  </div>
                  {app.reviews.map((rev) => (
                    <div key={rev.id} className="text-xs text-white/75">
                      <span className="font-semibold text-[#2DD4BF]">{rev.decision}</span>
                      {rev.internal_comments ? ` — ${rev.internal_comments}` : ''}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </DashboardLayout>
  );
}
