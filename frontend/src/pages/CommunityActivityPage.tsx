import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, History, Search, Sparkles, UserCheck, Users } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';
import api from '../services/api';

interface CommunityStats {
  total_registered_students: number;
  new_users_today: number;
  new_users_this_week: number;
  new_users_logged_in_today: number;
  new_users_logged_in_total: number;
  active_logged_in_today: number;
  total_login_sessions: number;
}

interface UserActivityItem {
  id: number;
  full_name: string;
  is_current_user: boolean;
  member_type: 'New User' | 'Existing Member';
  college?: string | null;
  department?: string | null;
  academic_year?: string | null;
  joined_at?: string | null;
  last_login_at?: string | null;
  login_count: number;
  recent_logins: string[];
  clubs_applied: Array<{
    application_id: number;
    club_id: number;
    club_name: string;
    club_category: string;
    position_title: string;
    status: string;
    applied_at: string;
  }>;
  skills: Array<{
    skill_name: string;
    category: string;
    proficiency: string;
  }>;
  interests: string[];
  preferred_categories: string[];
}

export default function CommunityActivityPage({ standalone = false }: { standalone?: boolean }) {
  const [stats, setStats] = useState<CommunityStats | null>(null);
  const [users, setUsers] = useState<UserActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [clubFilter, setClubFilter] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [scope, setScope] = useState<'all' | 'old' | 'new'>('all');
  const [sortBy, setSortBy] = useState<'oldest' | 'recent_login'>('oldest');

  const loadActivity = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = { scope, sort: sortBy };
      if (search.trim()) params.search = search.trim();
      if (clubFilter.trim()) params.club = clubFilter.trim();
      if (skillFilter.trim()) params.skill = skillFilter.trim();
      const res = await api.get<{
        stats: CommunityStats;
        users_activity: UserActivityItem[];
      }>('/community/activity', { params });
      setStats(res.data.stats);
      setUsers(res.data.users_activity);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadActivity();
  }, [scope, sortBy]);

  const content = (
      <div className="space-y-6">
        {/* Login Metrics */}
        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-panel rounded-2xl p-5 space-y-1">
              <div className="text-xs text-white/60 flex items-center justify-between">
                <span>New Users Logged In (24h)</span>
                <UserCheck className="w-4 h-4 text-[#2DD4BF]" />
              </div>
              <div className="font-heading font-bold text-3xl text-[#2DD4BF]">
                {stats.new_users_logged_in_today}
              </div>
              <div className="text-[11px] text-white/55">
                {stats.new_users_logged_in_total} new users logged in this week
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-1">
              <div className="text-xs text-white/60 flex items-center justify-between">
                <span>Active Logins Today</span>
                <Clock className="w-4 h-4 text-[#fbcfe8]" />
              </div>
              <div className="font-heading font-bold text-3xl text-[#fbcfe8]">
                {stats.active_logged_in_today}
              </div>
              <div className="text-[11px] text-white/55">
                {stats.new_users_today} joined in last 24h
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-1">
              <div className="text-xs text-white/60 flex items-center justify-between">
                <span>Total Registered Students</span>
                <Users className="w-4 h-4 text-[#A78BFA]" />
              </div>
              <div className="font-heading font-bold text-3xl">
                {stats.total_registered_students}
              </div>
              <div className="text-[11px] text-white/55">
                {stats.new_users_this_week} joined this week
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-1">
              <div className="text-xs text-white/60 flex items-center justify-between">
                <span>Total Login History Events</span>
                <History className="w-4 h-4 text-[#2DD4BF]" />
              </div>
              <div className="font-heading font-bold text-3xl">
                {stats.total_login_sessions}
              </div>
              <div className="text-[11px] text-white/55">Recorded across all accounts</div>
            </div>
          </div>
        )}

        {/* Filter & Scope Controls */}
        <div className="glass-panel rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'all', label: 'All Members' },
                { key: 'old', label: 'Old / Existing Users' },
                { key: 'new', label: 'New Users (24h)' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setScope(tab.key as 'all' | 'old' | 'new')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                    scope === tab.key
                      ? 'bg-[#fbcfe8] text-[#011d17]'
                      : 'bg-white/5 text-white/75 hover:bg-white/10'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'oldest' | 'recent_login')}
              className="rounded-xl bg-[#111827] border border-white/10 px-3 py-1.5 text-xs"
            >
              <option value="oldest">Sort: Old / Existing Users First</option>
              <option value="recent_login">Sort: Most Recent Login</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadActivity()}
                placeholder="Search name or department..."
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs"
              />
            </div>
            <input
              type="text"
              value={clubFilter}
              onChange={(e) => setClubFilter(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadActivity()}
              placeholder="Filter by club applied (e.g. Coding, Dance)"
              className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadActivity()}
              placeholder="Filter by skill or interest"
              className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-xs"
            />
            <button
              type="button"
              onClick={loadActivity}
              className="px-4 py-2 rounded-xl bg-[#2DD4BF] text-[#011d17] font-bold text-xs"
            >
              Apply Filters
            </button>
          </div>
        </div>

        {/* Users List */}
        {loading ? (
          <div className="glass-panel rounded-3xl p-8 text-center text-sm text-white/60">
            Loading login history and member activity...
          </div>
        ) : users.length === 0 ? (
          <div className="glass-panel rounded-3xl p-10 text-center text-sm text-white/60">
            No matching users found.
          </div>
        ) : (
          <div className="space-y-4">
            {users.map((u) => (
              <div key={u.id} className="glass-panel rounded-3xl p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-heading font-bold text-lg">{u.full_name}</h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                          u.member_type === 'New User'
                            ? 'bg-[#2DD4BF]/15 text-[#2DD4BF] border-[#2DD4BF]/30'
                            : 'bg-[#A78BFA]/15 text-[#A78BFA] border-[#A78BFA]/30'
                        }`}
                      >
                        {u.member_type}
                      </span>
                      {u.is_current_user && (
                        <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] text-white/70">
                          You
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-white/60 mt-1">
                      {u.department || 'Department not set'} · {u.academic_year || 'Year not set'}
                      {u.college ? ` · ${u.college}` : ''} · Joined{' '}
                      {u.joined_at ? new Date(u.joined_at).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>

                  <div className="text-right text-xs">
                    <div className="text-[#2DD4BF] font-semibold">
                      {u.login_count} login{u.login_count === 1 ? '' : 's'}
                    </div>
                    <div className="text-white/55">
                      Last login:{' '}
                      {u.last_login_at
                        ? new Date(u.last_login_at).toLocaleString()
                        : 'Not recorded yet'}
                    </div>
                  </div>
                </div>

                {/* Clubs Applied */}
                <div className="space-y-1.5">
                  <div className="text-[11px] uppercase tracking-wider text-white/50">
                    Clubs Applied ({u.clubs_applied.length})
                  </div>
                  {u.clubs_applied.length === 0 ? (
                    <p className="text-xs text-white/45">No club applications yet.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {u.clubs_applied.map((ca) => (
                        <Link
                          key={ca.application_id}
                          to={`/clubs/${ca.club_id}`}
                          className="px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-[#fbcfe8]/40 text-xs flex items-center gap-2"
                        >
                          <span className="font-semibold text-white">{ca.club_name}</span>
                          <span className="text-white/60">({ca.position_title})</span>
                          <StatusBadge status={ca.status} />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* Skills & Interests */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <div className="text-[11px] uppercase tracking-wider text-white/50">
                      Registered Skills
                    </div>
                    {u.skills.length === 0 ? (
                      <p className="text-white/45">No skills listed yet.</p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {u.skills.map((sk) => (
                          <span
                            key={sk.skill_name}
                            className="px-2.5 py-1 rounded-lg bg-[#2DD4BF]/10 border border-[#2DD4BF]/25 text-[#2DD4BF]"
                          >
                            {sk.skill_name} · {sk.proficiency}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[11px] uppercase tracking-wider text-white/50 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-[#fbcfe8]" /> Interested Domains & Interests
                    </div>
                    {u.interests.length === 0 && u.preferred_categories.length === 0 ? (
                      <p className="text-white/45">No interests listed yet.</p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {Array.from(new Set([...u.preferred_categories, ...u.interests])).map(
                          (item) => (
                            <span
                              key={item}
                              className="px-2.5 py-1 rounded-lg bg-[#fbcfe8]/10 border border-[#fbcfe8]/25 text-[#fbcfe8]"
                            >
                              {item}
                            </span>
                          )
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Recent Login Timestamps */}
                {u.recent_logins.length > 0 && (
                  <div className="pt-2 border-t border-white/10">
                    <div className="text-[11px] uppercase tracking-wider text-white/50 mb-1.5">
                      Recent Login History
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {u.recent_logins.map((ts, idx) => (
                        <span
                          key={`${u.id}-login-${idx}`}
                          className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[11px] text-white/70"
                        >
                          {new Date(ts).toLocaleString()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
  );

  if (standalone) {
    return (
      <div className="min-h-screen bg-[#0f1117] text-white">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-28 pb-20 space-y-6">
          <div>
            <h1 className="font-heading font-bold text-3xl sm:text-4xl">
              Member Login <span className="text-[#2DD4BF]">History</span> &amp; Club Peers
            </h1>
            <p className="text-sm text-white/65 mt-1">
              See how many new users logged in, check old members&apos; login history, find friends
              already in a club, and view their skills &amp; interests.
            </p>
          </div>
          {content}
        </main>
      </div>
    );
  }

  return (
    <DashboardLayout
      title="New User Logins & Peer Activity"
      subtitle="See how many new users logged in and explore existing members' login history, clubs applied, skills, and interests"
    >
      {content}
    </DashboardLayout>
  );
}
