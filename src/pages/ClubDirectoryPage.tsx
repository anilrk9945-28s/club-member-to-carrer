import { useMemo, useState } from 'react';
import { Filter, Search, Users } from 'lucide-react';
import { MediaBanner } from '../components/MediaBanner';
import { getStudentRecommendations, useApp } from '../context/AppContext';
import { ALL_SKILLS, CLUB_CATEGORIES } from '../data/mockData';
import { ClubCategory, SkillTag } from '../types';

export function ClubDirectoryPage() {
  const {
    currentUser,
    clubs,
    positions,
    proofs,
    recommendationStatuses,
    globalSearch,
    navigate,
  } = useApp();

  const [localSearch, setLocalSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ClubCategory | 'All'>('All');
  const [selectedSkill, setSelectedSkill] = useState<SkillTag | 'All'>('All');
  const [onlyOpenPositions, setOnlyOpenPositions] = useState(false);

  const searchQuery = (localSearch || globalSearch).trim().toLowerCase();

  const matchByClubId = useMemo(() => {
    if (!currentUser || currentUser.role !== 'student') return {};
    const recs = getStudentRecommendations(
      currentUser,
      clubs,
      proofs,
      positions,
      recommendationStatuses
    );
    return Object.fromEntries(recs.map((r) => [r.clubId, r.matchPercentage]));
  }, [currentUser, clubs, proofs, positions, recommendationStatuses]);

  const filteredClubs = useMemo(() => {
    return clubs.filter((club) => {
      if (selectedCategory !== 'All' && club.category !== selectedCategory) return false;
      if (selectedSkill !== 'All' && !club.tags.includes(selectedSkill)) return false;

      const openCount = positions.filter(
        (p) => p.clubId === club.id && p.status === 'open'
      ).length;
      if (onlyOpenPositions && openCount === 0) return false;

      if (searchQuery) {
        const hay = `${club.name} ${club.description} ${club.category} ${club.headName} ${club.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(searchQuery)) return false;
      }
      return true;
    });
  }, [clubs, positions, selectedCategory, selectedSkill, onlyOpenPositions, searchQuery]);

  return (
    <div className="space-y-7">
      <section>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
          Explore Campus Clubs
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-white/70">
          Find your community. Discover your passion.
        </p>
      </section>

      {/* Filters Toolbar */}
      <section className="cc-glass rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-white/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search by club name, head, or interest..."
              className="w-full rounded-xl bg-white/[0.06] border border-white/12 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-white/45 focus:border-[#0b8a78] focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="skill-filter" className="sr-only">
              Filter by skill
            </label>
            <select
              id="skill-filter"
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value as SkillTag | 'All')}
              className="w-full rounded-xl bg-[#071a17] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
            >
              <option value="All">All Skills</option>
              {ALL_SKILLS.map((skill) => (
                <option key={skill} value={skill}>
                  {skill}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4 flex items-center justify-between md:justify-end gap-3">
            <label className="inline-flex items-center gap-2.5 text-sm text-white/80 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyOpenPositions}
                onChange={(e) => setOnlyOpenPositions(e.target.checked)}
                className="w-4 h-4 rounded accent-[#0b8a78]"
              />
              <span>Open positions only</span>
            </label>
          </div>
        </div>

        {/* Interactive Category Segmented Filter */}
        <div className="flex items-center gap-2 flex-wrap pt-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-nav text-white/55 mr-1">
            <Filter className="w-3.5 h-3.5" />
            Categories:
          </span>
          {(['All', ...CLUB_CATEGORIES] as const).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-nav font-medium transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'cc-active-gradient text-white shadow'
                    : 'bg-white/[0.05] text-white/70 hover:text-white hover:bg-white/10'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs font-nav text-white/60">
        <span className="tabular-nums">
          Showing {filteredClubs.length} of {clubs.length} campus clubs
        </span>
        {(selectedCategory !== 'All' ||
          selectedSkill !== 'All' ||
          onlyOpenPositions ||
          localSearch) && (
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSelectedSkill('All');
              setOnlyOpenPositions(false);
              setLocalSearch('');
            }}
            className="text-[#fbcfe8] hover:text-white cursor-pointer"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Directory Grid */}
      {filteredClubs.length === 0 ? (
        <div className="cc-glass rounded-2xl p-12 text-center">
          <Users className="w-10 h-10 text-white/35 mx-auto" />
          <h2 className="mt-3 font-display text-xl font-bold text-white">No clubs match your filter</h2>
          <p className="mt-1 text-sm text-white/65">
            Try clearing a skill filter or turning off the open-positions-only toggle.
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredClubs.map((club) => {
            const clubPositions = positions.filter((p) => p.clubId === club.id);
            const openCount = clubPositions.filter((p) => p.status === 'open').length;
            const matchPct = matchByClubId[club.id];

            return (
              <article
                key={club.id}
                className="group cc-glass rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:border-white/20"
              >
                <MediaBanner
                  src={club.coverImage}
                  alt={club.name}
                  title={club.name}
                  category={club.category}
                  accentGradient={club.accentGradient}
                  className="h-44"
                />

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-white/60 font-nav">
                      <span>
                        {club.category} · <span className="tabular-nums">{club.memberCount} members</span>
                      </span>
                      {matchPct !== undefined && (
                        <span className="font-semibold text-[#2dd4bf] tabular-nums">
                          {matchPct}% match
                        </span>
                      )}
                    </div>

                    <h2 className="mt-2 font-display text-xl font-bold text-white">{club.name}</h2>
                    <p className="mt-2 text-sm text-white/70 leading-relaxed line-clamp-3">
                      {club.description}
                    </p>

                    <div className="mt-4 space-y-1.5 text-xs font-nav text-white/65">
                      <p>
                        <span className="text-white/45">Skills:</span> {club.tags.join(' · ')}
                      </p>
                      <p>
                        <span className="text-white/45">Club Head:</span> {club.headName}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                    <span
                      className={`text-xs font-nav font-semibold tabular-nums ${
                        openCount > 0 ? 'text-[#fbcfe8]' : 'text-white/45'
                      }`}
                    >
                      {openCount > 0
                        ? `${openCount} open ${openCount === 1 ? 'position' : 'positions'}`
                        : 'All roles filled'}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('club_detail', { clubId: club.id })}
                      className="px-4 py-2 rounded-xl text-xs font-nav font-semibold text-white bg-white/10 hover:bg-[#0b8a78] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
