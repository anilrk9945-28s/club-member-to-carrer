import React, { useEffect, useState } from 'react';
import { Flag, Send } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import api, { getErrorMessage } from '../../services/api';
import { ReportItem } from '../../types';

export default function StudentFeedbackPage() {
  const { user } = useAuth();
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [reportType, setReportType] = useState('platform_suggestion');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadReports = async () => {
    const res = await api.get<{ reports: ReportItem[] }>('/reports/my');
    setReports(res.data.reports);
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      await api.post('/reports', {
        report_type: reportType,
        subject,
        description,
      });
      setSubject('');
      setDescription('');
      await loadReports();
      setMsg({ type: 'ok', text: 'Report/feedback submitted to administrators.' });
    } catch (err) {
      setMsg({ type: 'err', text: getErrorMessage(err) });
    }
  };

  return (
    <DashboardLayout
      title="Feedback & Reports"
      subtitle="Report incorrect club details, expired opportunities, or share suggestions"
    >
      <div className="space-y-6">
        {msg && (
          <div
            className={`p-3 rounded-xl text-xs border ${
              msg.type === 'ok'
                ? 'bg-[#2DD4BF]/15 border-[#2DD4BF]/30 text-[#2DD4BF]'
                : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
            }`}
          >
            {msg.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="glass-panel rounded-3xl p-6 space-y-4">
          <h2 className="font-heading font-bold text-lg flex items-center gap-2">
            <Flag className="w-5 h-5 text-[#fbcfe8]" /> Submit Feedback or Report
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-white/70 mb-1">Type</label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="w-full rounded-xl bg-[#111827] border border-white/10 px-3 py-2 text-sm"
              >
                <option value="platform_suggestion">Platform Suggestion</option>
                <option value="club_issue">Incorrect Club Details</option>
                <option value="expired_opportunity">Expired Opportunity</option>
                <option value="recommendation_rating">Recommendation Feedback</option>
                {user?.role === 'club_head' && (
                  <option value="inappropriate_application">Inappropriate Application</option>
                )}
              </select>
            </div>
            <div>
              <label className="block text-xs text-white/70 mb-1">Subject *</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brief summary"
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2 text-sm"
              />
            </div>
          </div>
          <textarea
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the issue or suggestion..."
            className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2 text-sm"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#fbcfe8] text-[#011d17] font-bold text-xs flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" /> Submit
          </button>
        </form>

        <section className="glass-panel rounded-3xl p-6 space-y-3">
          <h2 className="font-heading font-bold text-lg">Your Submitted Reports</h2>
          {reports.length === 0 ? (
            <p className="text-xs text-white/55">No reports submitted yet.</p>
          ) : (
            <div className="space-y-3">
              {reports.map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm">{r.subject}</span>
                    <StatusBadge status={r.status} />
                  </div>
                  <p className="text-white/70">{r.description}</p>
                  {r.resolution_notes && (
                    <p className="text-[#2DD4BF]">Resolution: {r.resolution_notes}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
