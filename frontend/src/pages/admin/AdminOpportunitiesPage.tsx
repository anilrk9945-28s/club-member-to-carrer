import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import api, { getErrorMessage } from '../../services/api';
import { Opportunity } from '../../types';

export default function AdminOpportunitiesPage() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [form, setForm] = useState({
    title: '',
    organizer: '',
    category: 'Hackathons',
    description: '',
    registration_link: '',
    start_date: '',
    end_date: '',
    registration_deadline: '',
    eligibility: 'All college students',
    required_skills_text: '',
    mode: 'Online',
    location: '',
  });
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadOpps = async () => {
    const res = await api.get<{ opportunities: Opportunity[] }>('/opportunities', {
      params: { include_expired: 'true', per_page: 100 },
    });
    setOpportunities(res.data.opportunities);
  };

  useEffect(() => {
    loadOpps();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      await api.post('/opportunities', {
        ...form,
        required_skills: form.required_skills_text
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setForm({
        title: '',
        organizer: '',
        category: 'Hackathons',
        description: '',
        registration_link: '',
        start_date: '',
        end_date: '',
        registration_deadline: '',
        eligibility: 'All college students',
        required_skills_text: '',
        mode: 'Online',
        location: '',
      });
      await loadOpps();
      setMsg({ type: 'ok', text: 'Opportunity published!' });
    } catch (err) {
      setMsg({ type: 'err', text: getErrorMessage(err) });
    }
  };

  const purgeExpired = async () => {
    const res = await api.delete<{ message: string }>('/admin/opportunities/expired');
    setMsg({ type: 'ok', text: res.data.message });
    loadOpps();
  };

  const removeOpp = async (id: number) => {
    await api.delete(`/opportunities/${id}`);
    loadOpps();
  };

  return (
    <DashboardLayout
      title="Opportunity Management"
      subtitle="Publish verified hackathons, internships, workshops, and remove expired listings"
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

        <form onSubmit={handleCreate} className="glass-panel rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-bold text-lg flex items-center gap-2">
              <Plus className="w-5 h-5 text-[#2DD4BF]" /> Publish Opportunity
            </h2>
            <button
              type="button"
              onClick={purgeExpired}
              className="px-3.5 py-1.5 rounded-xl bg-rose-500/15 text-rose-300 text-xs"
            >
              Remove Expired
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Title *"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Organizer *"
              value={form.organizer}
              onChange={(e) => setForm({ ...form, organizer: e.target.value })}
              className="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2 text-sm"
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="rounded-xl bg-[#111827] border border-white/10 px-3 py-2 text-sm"
            >
              {[
                'Architecture & Stage Design',
                'Crafts & Design',
                'Hackathons',
                'Coding competitions',
                'AI/ML competitions',
                'Internships',
                'Workshops',
                'Seminars',
                'Technical events',
                'Cultural events',
                'Sports events',
                'Entrepreneurship competitions',
              ].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] text-white/60 mb-1">Start Date *</label>
              <input
                type="date"
                required
                value={form.start_date}
                onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] text-white/60 mb-1">End Date *</label>
              <input
                type="date"
                required
                value={form.end_date}
                onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] text-white/60 mb-1">Registration Deadline *</label>
              <input
                type="date"
                required
                value={form.registration_deadline}
                onChange={(e) => setForm({ ...form, registration_deadline: e.target.value })}
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="url"
              placeholder="Registration Link (https://...)"
              value={form.registration_link}
              onChange={(e) => setForm({ ...form, registration_link: e.target.value })}
              className="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Required skills (Python, Git)"
              value={form.required_skills_text}
              onChange={(e) => setForm({ ...form, required_skills_text: e.target.value })}
              className="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2 text-sm"
            />
            <select
              value={form.mode}
              onChange={(e) => setForm({ ...form, mode: e.target.value })}
              className="rounded-xl bg-[#111827] border border-white/10 px-3 py-2 text-sm"
            >
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>

          <textarea
            required
            rows={2}
            placeholder="Opportunity description..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2 text-sm"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#fbcfe8] text-[#011d17] font-bold text-xs"
          >
            Publish Opportunity
          </button>
        </form>

        <div className="space-y-3">
          {opportunities.map((opp) => (
            <div
              key={opp.id}
              className="glass-panel rounded-2xl p-4 flex items-center justify-between gap-4 text-xs"
            >
              <div>
                <div className="font-heading font-bold text-base">
                  {opp.title}{' '}
                  {opp.is_expired && (
                    <span className="ml-2 px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px]">
                      Expired
                    </span>
                  )}
                </div>
                <div className="text-white/60">
                  {opp.category} · {opp.organizer} · Deadline {opp.registration_deadline}
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeOpp(opp.id)}
                className="p-2 rounded-xl text-rose-300 hover:bg-rose-500/10"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
