import { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, ExternalLink, MapPin, Search, X } from 'lucide-react';
import { MediaBanner } from '../components/MediaBanner';
import { useApp } from '../context/AppContext';
import { ALL_SKILLS } from '../data/mockData';
import { CampusEvent, EventType, SkillTag } from '../types';

const EVENT_TYPES: EventType[] = [
  'Hackathon',
  'Competition',
  'Workshop',
  'Cultural Event',
  'Technical Event',
  'Online Webinar',
];

export function OpportunitiesPage() {
  const { currentUser, events, globalSearch, toggleEventRegistration } = useApp();

  const [localSearch, setLocalSearch] = useState('');
  const [selectedSkill, setSelectedSkill] = useState<SkillTag | 'All'>('All');
  const [selectedType, setSelectedType] = useState<EventType | 'All'>('All');
  const [sortBy, setSortBy] = useState<'recommended' | 'date' | 'deadline'>('recommended');
  const [activeEvent, setActiveEvent] = useState<CampusEvent | null>(null);

  const query = (localSearch || globalSearch).trim().toLowerCase();

  const filteredEvents = useMemo(() => {
    const list = events.filter((ev) => {
      if (selectedSkill !== 'All' && ev.skillTag !== selectedSkill) return false;
      if (selectedType !== 'All' && ev.eventType !== selectedType) return false;
      if (query) {
        const hay = `${ev.title} ${ev.description} ${ev.skillTag} ${ev.eventType} ${ev.organizer}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'recommended' && currentUser) {
        const aMatch = currentUser.skills.includes(a.skillTag) ? 1 : 0;
        const bMatch = currentUser.skills.includes(b.skillTag) ? 1 : 0;
        if (bMatch !== aMatch) return bMatch - aMatch;
      }
      if (sortBy === 'deadline') return a.deadline.localeCompare(b.deadline);
      return a.date.localeCompare(b.date);
    });
  }, [events, selectedSkill, selectedType, query, sortBy, currentUser]);

  return (
    <div className="space-y-7">
      <section>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
          Discover Opportunities
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-white/70">
          Turn your skills into real-world achievements. Curated competitions, hackathons, and
          workshops prioritized around your skills.
        </p>
      </section>

      {/* Filters Toolbar */}
      <section className="cc-glass rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-white/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search competitions, workshops, or hackathons..."
              className="w-full rounded-xl bg-white/[0.06] border border-white/12 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-white/45 focus:border-[#0b8a78] focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value as SkillTag | 'All')}
              aria-label="Filter by skill category"
              className="w-full rounded-xl bg-[#071a17] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
            >
              <option value="All">All Skill Categories</option>
              {ALL_SKILLS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'recommended' | 'date' | 'deadline')}
              aria-label="Sort opportunities"
              className="w-full rounded-xl bg-[#071a17] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
            >
              <option value="recommended">Prioritize Matching My Skills</option>
              <option value="date">Sort by Upcoming Event Date</option>
              <option value="deadline">Sort by Registration Deadline</option>
            </select>
          </div>
        </div>

        {/* Event Type Segmented Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          {(['All', ...EVENT_TYPES] as const).map((type) => {
            const active = selectedType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedType(type)}
                className={`px-3 py-1.5 rounded-lg text-xs font-nav font-medium transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'cc-active-gradient text-white shadow'
                    : 'bg-white/[0.05] text-white/70 hover:text-white hover:bg-white/10'
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>
      </section>

      {/* Opportunity Cards Grid */}
      {filteredEvents.length === 0 ? (
        <div className="cc-glass rounded-2xl p-12 text-center">
          <Calendar className="w-10 h-10 text-white/35 mx-auto" />
          <h2 className="mt-3 font-display text-xl font-bold text-white">No events match your filters</h2>
          <p className="mt-1 text-sm text-white/65">
            Reset your skill or event type filter to browse all campus opportunities.
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredEvents.map((ev) => {
            const isMatchingSkill = currentUser?.skills.includes(ev.skillTag);
            const isRegistered = currentUser ? ev.registeredUserIds.includes(currentUser.id) : false;

            return (
              <article
                key={ev.id}
                className="group cc-glass rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:border-white/20"
              >
                <MediaBanner
                  src={ev.bannerImage}
                  alt={ev.title}
                  title={ev.title}
                  category={ev.skillTag}
                  accentGradient={ev.accentGradient}
                  className="h-44"
                />

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs font-nav text-white/60">
                      <span>
                        {ev.eventType} · {ev.mode}
                      </span>
                      {isMatchingSkill && (
                        <span className="text-[#2dd4bf] font-semibold">Matches your skill</span>
                      )}
                    </div>

                    <h2 className="mt-2 font-display text-xl font-bold text-white leading-snug">
                      {ev.title}
                    </h2>
                    <p className="mt-2 text-sm text-white/70 leading-relaxed line-clamp-3">
                      {ev.description}
                    </p>

                    <div className="mt-4 space-y-1.5 text-xs font-nav text-white/65 tabular-nums">
                      <p>
                        <span className="text-white/45">Skill Focus:</span>{' '}
                        <span className="text-[#fbcfe8]">{ev.skillTag}</span>
                      </p>
                      <p className="inline-flex items-center gap-1.5 mr-4">
                        <Calendar className="w-3.5 h-3.5 text-[#2dd4bf]" />
                        Event: {ev.date}
                      </p>
                      <p className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#fbcfe8]" />
                        Deadline: {ev.deadline}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={() => setActiveEvent(ev)}
                      className="px-3.5 py-2 rounded-xl text-xs font-nav font-semibold text-white/85 bg-white/8 hover:bg-white/15 transition-colors cursor-pointer"
                    >
                      View Details
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleEventRegistration(ev.id)}
                      className={`px-4 py-2 rounded-xl text-xs font-nav font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                        isRegistered
                          ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/35'
                          : 'cc-active-gradient text-white hover:brightness-110'
                      }`}
                    >
                      {isRegistered && <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>{isRegistered ? 'Registered' : 'Register'}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Event Details Modal */}
      {activeEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="cc-glass-strong rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl animate-page-in">
            <div className="relative">
              <MediaBanner
                src={activeEvent.bannerImage}
                alt={activeEvent.title}
                title={activeEvent.title}
                accentGradient={activeEvent.accentGradient}
                className="h-48"
              />
              <button
                type="button"
                onClick={() => setActiveEvent(null)}
                aria-label="Close event details"
                className="absolute top-4 right-4 p-2 rounded-xl bg-black/55 text-white hover:bg-black/80 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-xs font-nav text-[#fbcfe8]">
                {activeEvent.eventType} · {activeEvent.mode} · {activeEvent.skillTag}
              </p>
              <h3 className="font-display text-2xl font-bold text-white">{activeEvent.title}</h3>
              <p className="text-sm text-white/75 leading-relaxed">{activeEvent.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs font-nav text-white/75 tabular-nums">
                <p className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#2dd4bf]" />
                  <span>Date: {activeEvent.date}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#fbcfe8]" />
                  <span>Deadline: {activeEvent.deadline}</span>
                </p>
                <p className="flex items-center gap-2 sm:col-span-2">
                  <MapPin className="w-4 h-4 text-sky-300" />
                  <span>
                    {activeEvent.location} · Organized by {activeEvent.organizer}
                  </span>
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-xs text-white/55 font-nav">
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Link: {activeEvent.registrationUrl}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    toggleEventRegistration(activeEvent.id);
                    setActiveEvent(null);
                  }}
                  className="px-5 py-2.5 rounded-xl text-xs font-nav font-semibold text-white cc-active-gradient hover:brightness-110 cursor-pointer"
                >
                  {currentUser && activeEvent.registeredUserIds.includes(currentUser.id)
                    ? 'Cancel Registration'
                    : 'Confirm Registration'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
