import React, { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import api, { getErrorMessage } from '../../services/api';
import { AvailabilitySlot, ProjectItem, StudentProfile } from '../../types';

const CATEGORY_OPTIONS = [
  'Architecture & Stage Design',
  'Crafts & Design',
  'Coding',
  'AI/ML',
  'Robotics',
  'Dance',
  'Music',
  'Drama',
  'Photography',
  'Sports',
  'Entrepreneurship',
  'Literature',
];

const TECH_OR_STUDY_CATEGORIES = new Set([
  'Coding',
  'AI/ML',
  'Robotics',
  'Entrepreneurship',
  'Literature',
]);

const TECH_OR_STUDY_KEYWORDS = [
  'coding',
  'code',
  'programming',
  'software',
  'developer',
  'web',
  'app',
  'python',
  'java',
  'javascript',
  'typescript',
  'react',
  'sql',
  'ai',
  'ml',
  'machine learning',
  'deep learning',
  'data',
  'robotics',
  'arduino',
  'study',
  'research',
  'academic',
  'hackathon',
  'tech',
  'engineering',
  'science',
  'literature',
  'debate',
  'open source',
];

function needsGithubField(preferredCategories: string[], interestsText: string): boolean {
  if (preferredCategories.some((c) => TECH_OR_STUDY_CATEGORIES.has(c))) {
    return true;
  }
  const normalized = interestsText.toLowerCase();
  return TECH_OR_STUDY_KEYWORDS.some((kw) => normalized.includes(kw));
}

export default function StudentProfilePage() {
  const { refreshUser } = useAuth();
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    college: '',
    department: '',
    academic_year: '',
    bio: '',
    previous_experience: '',
    github_url: '',
    portfolio_url: '',
    weekly_availability_hours: 4,
    interestsText: '',
    preferred_categories: [] as string[],
  });
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [completion, setCompletion] = useState(0);
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get<{ profile: StudentProfile }>('/students/profile').then((res) => {
      const p = res.data.profile;
      setForm({
        full_name: p.full_name || '',
        phone: p.phone || '',
        college: p.college || '',
        department: p.department || '',
        academic_year: p.academic_year || '',
        bio: p.bio || '',
        previous_experience: p.previous_experience || '',
        github_url: p.github_url || '',
        portfolio_url: p.portfolio_url || '',
        weekly_availability_hours: p.weekly_availability_hours || 0,
        interestsText: (p.interests || []).join(', '),
        preferred_categories: p.preferred_categories || [],
      });
      setProjects(p.projects || []);
      setSlots(p.availability_slots || []);
      setCompletion(p.completion_percentage);
    });
  }, []);

  const showGithubField = needsGithubField(form.preferred_categories, form.interestsText);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    setSaving(true);
    try {
      const interests = form.interestsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await api.put<{
        profile: StudentProfile;
        opportunities_email_sent?: boolean;
        matched_opportunities_count?: number;
      }>('/students/profile', {
        full_name: form.full_name,
        phone: form.phone,
        college: form.college,
        department: form.department,
        academic_year: form.academic_year,
        bio: form.bio,
        previous_experience: form.previous_experience,
        github_url: showGithubField ? form.github_url : '',
        portfolio_url: form.portfolio_url,
        weekly_availability_hours: Number(form.weekly_availability_hours) || 0,
        interests,
        preferred_categories: form.preferred_categories,
        projects,
        availability_slots: slots,
      });
      setCompletion(res.data.profile.completion_percentage);
      await refreshUser();
      const oppNote =
        res.data.opportunities_email_sent && res.data.matched_opportunities_count
          ? ` Sent ${res.data.matched_opportunities_count} matching out-of-college opportunities to your email.`
          : '';
      setStatus({ type: 'ok', text: `Profile saved to database!${oppNote}` });
    } catch (err) {
      setStatus({ type: 'err', text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="My Student Profile"
      subtitle={`Profile completion: ${completion}% — keep details updated for accurate club recommendations`}
    >
      <form onSubmit={handleSave} className="space-y-6">
        {status && (
          <div
            className={`p-3.5 rounded-2xl text-sm border ${
              status.type === 'ok'
                ? 'bg-[#2DD4BF]/15 border-[#2DD4BF]/30 text-[#2DD4BF]'
                : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
            }`}
          >
            {status.text}
          </div>
        )}

        <section className="glass-panel rounded-3xl p-6 space-y-4">
          <h2 className="font-heading font-bold text-lg">Academic & Contact Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-white/70 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-white/70 mb-1">Phone Number</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 9876543210"
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-white/70 mb-1">College</label>
              <input
                type="text"
                value={form.college}
                onChange={(e) => setForm({ ...form, college: e.target.value })}
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-white/70 mb-1">Department</label>
              <input
                type="text"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                placeholder="CSE"
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-white/70 mb-1">Academic Year</label>
              <select
                value={form.academic_year}
                onChange={(e) => setForm({ ...form, academic_year: e.target.value })}
                className="w-full rounded-xl bg-[#111827] border border-white/10 px-3.5 py-2 text-sm"
              >
                <option value="">Select Year</option>
                {['1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate'].map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-white/70 mb-1">Weekly Availability (Hours)</label>
              <input
                type="number"
                min={0}
                max={60}
                value={form.weekly_availability_hours}
                onChange={(e) =>
                  setForm({ ...form, weekly_availability_hours: Number(e.target.value) })
                }
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-white/70 mb-1">
              Interests (comma-separated, e.g. Dance, Music, Coding, Robotics)
            </label>
            <input
              type="text"
              value={form.interestsText}
              onChange={(e) => setForm({ ...form, interestsText: e.target.value })}
              className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-white/70 mb-2">Preferred Club Categories</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_OPTIONS.map((cat) => {
                const selected = form.preferred_categories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        preferred_categories: selected
                          ? prev.preferred_categories.filter((c) => c !== cat)
                          : [...prev.preferred_categories, cat],
                      }))
                    }
                    className={`px-3 py-1.5 rounded-xl text-xs border transition ${
                      selected
                        ? 'bg-[#fbcfe8] text-[#011d17] border-[#fbcfe8] font-semibold'
                        : 'bg-white/5 border-white/10 text-white/75'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={`grid grid-cols-1 ${showGithubField ? 'sm:grid-cols-2' : ''} gap-4`}>
            {showGithubField && (
              <div>
                <label className="block text-xs text-white/70 mb-1">GitHub Profile URL</label>
                <input
                  type="url"
                  value={form.github_url}
                  onChange={(e) => setForm({ ...form, github_url: e.target.value })}
                  placeholder="https://github.com/username"
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2 text-sm"
                />
              </div>
            )}
            <div>
              <label className="block text-xs text-white/70 mb-1">
                {showGithubField
                  ? 'Portfolio Website'
                  : 'Portfolio / Showcase Link (optional)'}
              </label>
              <input
                type="url"
                value={form.portfolio_url}
                onChange={(e) => setForm({ ...form, portfolio_url: e.target.value })}
                placeholder={
                  showGithubField
                    ? 'https://portfolio.dev'
                    : 'https://youtube.com/... or showcase link'
                }
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-white/70 mb-1">Previous Experience & Bio</label>
            <textarea
              rows={3}
              value={form.previous_experience}
              onChange={(e) => setForm({ ...form, previous_experience: e.target.value })}
              placeholder="Summarize past clubs, hackathons, leadership, or competitions..."
              className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2 text-sm"
            />
          </div>
        </section>

        {/* Projects Section */}
        <section className="glass-panel rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-bold text-lg">Projects</h2>
            <button
              type="button"
              onClick={() =>
                setProjects((p) => [...p, { title: '', description: '', link: '', tech_stack: [] }])
              }
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Add Project
            </button>
          </div>
          {projects.length === 0 ? (
            <p className="text-xs text-white/50">No projects added yet.</p>
          ) : (
            <div className="space-y-3">
              {projects.map((proj, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-2.5"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Project Title"
                      value={proj.title}
                      onChange={(e) =>
                        setProjects((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item))
                        )
                      }
                      className="flex-1 rounded-xl bg-white/5 border border-white/10 px-3 py-1.5 text-sm"
                    />
                    <input
                      type="url"
                      placeholder="https://github.com/..."
                      value={proj.link || ''}
                      onChange={(e) =>
                        setProjects((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, link: e.target.value } : item))
                        )
                      }
                      className="flex-1 rounded-xl bg-white/5 border border-white/10 px-3 py-1.5 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setProjects((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-2 rounded-xl text-rose-300 hover:bg-rose-500/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="What did you build and what impact did it have?"
                    value={proj.description}
                    onChange={(e) =>
                      setProjects((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, description: e.target.value } : item
                        )
                      )
                    }
                    className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-1.5 text-xs"
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Availability Schedule Slots */}
        <section className="glass-panel rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-bold text-lg">Weekly Availability Slots</h2>
            <button
              type="button"
              onClick={() =>
                setSlots((s) => [
                  ...s,
                  {
                    day_of_week: 'Wednesday',
                    start_time: '17:00',
                    end_time: '19:00',
                    hours_per_week: 2,
                    preferred_mode: 'Hybrid',
                  },
                ])
              }
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Add Slot
            </button>
          </div>
          {slots.map((slot, idx) => (
            <div key={idx} className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-center">
              <select
                value={slot.day_of_week}
                onChange={(e) =>
                  setSlots((prev) =>
                    prev.map((s, i) => (i === idx ? { ...s, day_of_week: e.target.value } : s))
                  )
                }
                className="rounded-xl bg-[#111827] border border-white/10 px-3 py-2 text-xs"
              >
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(
                  (d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  )
                )}
              </select>
              <input
                type="time"
                value={slot.start_time}
                onChange={(e) =>
                  setSlots((prev) =>
                    prev.map((s, i) => (i === idx ? { ...s, start_time: e.target.value } : s))
                  )
                }
                className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-xs"
              />
              <input
                type="time"
                value={slot.end_time}
                onChange={(e) =>
                  setSlots((prev) =>
                    prev.map((s, i) => (i === idx ? { ...s, end_time: e.target.value } : s))
                  )
                }
                className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-xs"
              />
              <input
                type="number"
                min={1}
                max={20}
                value={slot.hours_per_week}
                onChange={(e) =>
                  setSlots((prev) =>
                    prev.map((s, i) =>
                      i === idx ? { ...s, hours_per_week: Number(e.target.value) } : s
                    )
                  )
                }
                className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() => setSlots((prev) => prev.filter((_, i) => i !== idx))}
                className="px-3 py-2 rounded-xl text-rose-300 bg-rose-500/10 text-xs"
              >
                Remove
              </button>
            </div>
          ))}
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-2xl bg-[#fbcfe8] text-[#011d17] font-nav font-bold text-sm flex items-center gap-2 shadow-glowPink"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}
