import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import api from '../../services/api';
import { ReportItem } from '../../types';

interface AuditRow {
  id: number;
  actor_email?: string;
  action: string;
  target_type?: string;
  target_id?: number;
  ip_address?: string;
  created_at: string;
}

export default function AdminReportsPage() {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [notes, setNotes] = useState<Record<number, string>>({});

  const loadAll = async () => {
    const [rRes, lRes] = await Promise.all([
      api.get<{ reports: ReportItem[] }>('/admin/reports'),
      api.get<{ audit_logs: AuditRow[] }>('/admin/audit-logs'),
    ]);
    setReports(rRes.data.reports);
    setLogs(lRes.data.audit_logs);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const updateReport = async (id: number, status: string) => {
    await api.patch(`/admin/reports/${id}`, {
      status,
      resolution_notes: notes[id] || undefined,
    });
    loadAll();
  };

  return (
    <DashboardLayout
      title="Reports & Audit Trail"
      subtitle="Resolve user reports and monitor administrative platform activity"
    >
      <div className="space-y-8">
        <section className="space-y-3">
          <h2 className="font-heading font-bold text-xl">Submitted Reports</h2>
          {reports.length === 0 ? (
            <div className="glass-panel rounded-2xl p-6 text-xs text-white/60">
              No reports found.
            </div>
          ) : (
            reports.map((r) => (
              <div key={r.id} className="glass-panel rounded-2xl p-5 space-y-3 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-heading font-bold text-base">{r.subject}</div>
                    <div className="text-white/60">
                      From {r.reporter_name} ({r.reporter_role}) · {r.report_type}
                    </div>
                  </div>
                  <StatusBadge status={r.status} />
                </div>
                <p className="text-white/80">{r.description}</p>
                <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-white/10">
                  <input
                    type="text"
                    placeholder="Resolution notes..."
                    value={notes[r.id] || ''}
                    onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })}
                    className="flex-1 rounded-xl bg-white/5 border border-white/10 px-3 py-2"
                  />
                  <button
                    type="button"
                    onClick={() => updateReport(r.id, 'Resolved')}
                    className="px-4 py-2 rounded-xl bg-[#2DD4BF] text-[#011d17] font-bold"
                  >
                    Resolve
                  </button>
                  <button
                    type="button"
                    onClick={() => updateReport(r.id, 'Dismissed')}
                    className="px-4 py-2 rounded-xl bg-white/10 text-white/80"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ))
          )}
        </section>

        <section className="space-y-3">
          <h2 className="font-heading font-bold text-xl">Recent Audit Logs</h2>
          <div className="glass-panel rounded-2xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 text-white/60">
                <tr>
                  <th className="p-3">Time</th>
                  <th className="p-3">Actor</th>
                  <th className="p-3">Action</th>
                  <th className="p-3">Target</th>
                  <th className="p-3">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td className="p-3 text-white/60">
                      {new Date(l.created_at).toLocaleString()}
                    </td>
                    <td className="p-3">{l.actor_email || 'System'}</td>
                    <td className="p-3 text-[#fbcfe8]">{l.action}</td>
                    <td className="p-3">
                      {l.target_type} {l.target_id ? `#${l.target_id}` : ''}
                    </td>
                    <td className="p-3 text-white/50">{l.ip_address}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
