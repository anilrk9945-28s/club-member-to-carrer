import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Filter, Search, Users } from 'lucide-react';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';
import api from '../services/api';
import { Club } from '../types';

const CATEGORIES = [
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
  'Debate',
  'Cultural activities',
];

export default function PublicClubsPage() {
  const [clubs, setClubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [skill, setSkill] = useState('');
  const [department, setDepartment] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('');
  const [beginnerOnly, setBeginnerOnly] = useState(false);
  const [openOnly, setOpenOnly] = useState(false);

  const fetchClubs = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search.trim()) params.search = search.trim();
      if (category) params.category = category;
      if (skill.trim()) params.skill = skill.trim();
      if (department.trim()) params.department = department.trim();
      if (academicYear) params.academic_year = academicYear;
      if (experienceLevel) params.experience_level = experienceLevel;
      if (beginnerOnly) params.beginner_friendly = 'true';
      if (openOnly) params.available_positions = 'true';

      const res = await api.get<{ clubs: Club[] }>('/clubs', { params });
      setClubs(res.data.clubs);
    } catch {
      setClubs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClubs();
  }, [category, academicYear, experienceLevel, beginnerOnly, openOnly]);

  return (
    <div className="min-h-screen bg-[#0f1117] text-white">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-28 pb-20 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-heading font-extrabold text-3xl sm:text-4xl">
              Explore Campus <span className="text-[#fbcfe8]">Clubs</span>
            </h1>
            <p className="text-sm text-white/65 mt-1">
              Filter by category, skills, eligibility, beginner friendliness, and open roles.
            </p>
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchClubs()}
                placeholder="Search clubs..."
                className="pl-10 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:border-[#fbcfe8]"
              />
            </div>
            <button
              type="button"
              onClick={fetchClubs}
              className="px-4 py-2 rounded-xl bg-[#fbcfe8] text-[#011d17] font-semibold text-sm"
            >
              Search
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="glass-panel rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-white/70">
            <Filter className="w-3.5 h-3.5 text-[#2DD4BF]" /> Filters
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl bg-[#111827] border border-white/10 px-3 py-2 text-xs"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchClubs()}
              placeholder="Skill (e.g. Python)"
              className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-xs"
            />

            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchClubs()}
              placeholder="Department (e.g. CSE)"
              className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-xs"
            />

            <select
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="rounded-xl bg-[#111827] border border-white/10 px-3 py-2 text-xs"
            >
              <option value="">All Academic Years</option>
              {['1st Year', '2nd Year', '3rd Year', '4th Year'].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>

            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="rounded-xl bg-[#111827] border border-white/10 px-3 py-2 text-xs"
            >
              <option value="">Any Experience Level</option>
              {['Beginner', 'Intermediate', 'Advanced', 'All'].map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-white/80">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={beginnerOnly}
                onChange={(e) => setBeginnerOnly(e.target.checked)}
                className="accent-[#fbcfe8]"
              />
              Beginner-friendly only
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={openOnly}
                onChange={(e) => setOpenOnly(e.target.checked)}
                className="accent-[#2DD4BF]"
              />
              Has open positions
            </label>
          </div>
        </div>

        {/* Club Cards */}
        {loading ? (
          <div className="text-center py-16 text-white/60 text-sm">Loading campus clubs...</div>
        ) : clubs.length === 0 ? (
          <div className="glass-panel rounded-3xl p-10 text-center text-white/60 text-sm">
            No clubs match the selected filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {clubs.map((club) => (
              <Link
                key={club.id}
                to={`/clubs/${club.id}`}
                className="glass-panel glass-card-hover rounded-3xl p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-[#A78BFA]/15 text-[#A78BFA] text-xs font-semibold">
                      {club.category}
                    </span>
                    <StatusBadge status={club.status} />
                  </div>
                  <h2 className="font-heading font-bold text-xl">{club.name}</h2>
                  <p className="text-xs sm:text-sm text-white/70 line-clamp-3">
                    {club.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(club.skills_required || []).slice(0, 4).map((req) => (
                      <span
                        key={req.id}
                        className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[11px] text-white/80"
                      >
                        {req.skill_name}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-white/65">
                  <span className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#2DD4BF]" />
                    {club.open_positions_count} open roles
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#fbcfe8]" />
                    {club.is_beginner_friendly ? 'Beginner Friendly' : club.experience_level}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
