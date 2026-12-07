import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Compass,
  Sparkles,
  Upload,
} from 'lucide-react';
import { MediaBanner } from '../components/MediaBanner';
import { StatCard } from '../components/StatCard';
import { getStudentRecommendations, useApp } from '../context/AppContext';

export function StudentDashboard() {
  const {
    currentUser,
    clubs,
    proofs,
    positions,
    events,
    activities,
    recommendationStatuses,
    navigate,
    toggleEventRegistration,
  } = useApp();

  if (!currentUser) return null;

  const recommendations = getStudentRecommendations(
    currentUser,
    clubs,
    proofs,
    positions,
    recommendationStatuses
  );

  const topRecommendations = recommendations.slice(0, 4);
  const myProofs = proofs.filter((p) => p.userId === currentUser.id);
  const verifiedCertificatesCount = myProofs.filter((p) => p.status === 'verified').length;
  const myActivities = activities.filter((a) => a.userId === currentUser.id).slice(0, 4);

  // Prioritize upcoming events matching student's skills
  const prioritizedEvents = [...events]
    .sort((a, b) => {
      const aMatch = currentUser.skills.includes(a.skillTag) ? 1 : 0;
      const bMatch = currentUser.skills.includes(b.skillTag) ? 1 : 0;
      if (bMatch !== aMatch) return bMatch - aMatch;
      return a.date.localeCompare(b.date);
    })
    .slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="font-nav text-xs font-medium text-[#fbcfe8]">
            {currentUser.department} · {currentUser.year} · {currentUser.college}
          </p>
          <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Welcome back, {currentUser.name.split(' ')[0]}!
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-white/70">
            Discover new opportunities and showcase your talents.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('upload_proof')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-nav text-sm font-semibold text-white cc-active-gradient hover:brightness-110 transition-all cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Talent Proof</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('club_directory')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-nav text-sm font-semibold text-white/90 cc-glass hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Compass className="w-4 h-4" />
            <span>Explore Clubs</span>
          </button>
        </div>
      </section>

      {/* Four Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Recommended Clubs"
          value={recommendations.filter((r) => r.matchPercentage >= 35).length}
          detail="Ranked live from your skills and verified proofs"
          icon={<Sparkles className="w-5 h-5" />}
          accent="teal"
          onClick={() => navigate('recommendations')}
        />
        <StatCard
          label="Skills Added"
          value={currentUser.skills.length}
          detail="Active talent tags driving your campus matches"
          icon={<Award className="w-5 h-5" />}
          accent="pink"
          onClick={() => navigate('student_profile')}
        />
        <StatCard
          label="Verified Certificates"
          value={verifiedCertificatesCount}
          detail={`${myProofs.filter((p) => p.status === 'pending').length} pending Admin verification`}
          icon={<CheckCircle2 className="w-5 h-5" />}
          accent="emerald"
          onClick={() => navigate('upload_proof')}
        />
        <StatCard
          label="Upcoming Opportunities"
          value={events.length}
          detail={`${events.filter((e) => currentUser.skills.includes(e.skillTag)).length} match your active skills`}
          icon={<Calendar className="w-5 h-5" />}
          accent="blue"
          onClick={() => navigate('opportunities')}
        />
      </section>

      {/* Recommended For You */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">Recommended For You</h2>
            <p className="mt-1 text-sm text-white/65">
              Calculated dynamically from your overlapping interests (+1 pt) and verified proofs (+2
              pts each).
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('recommendations')}
            className="inline-flex items-center gap-1.5 text-sm font-nav font-semibold text-[#2dd4bf] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>See Full Match Breakdown</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {topRecommendations.map((rec) => (
            <article
              key={rec.club.id}
              className="group cc-glass rounded-2xl overflow-hidden flex flex-col sm:flex-row transition-all duration-200 hover:border-white/20"
            >
              <div className="sm:w-44 shrink-0">
                <MediaBanner
                  src={rec.club.coverImage}
                  alt={rec.club.name}
                  title={rec.club.name}
                  category={rec.club.category}
                  accentGradient={rec.club.accentGradient}
                  className="h-44 sm:h-full"
                />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between min-w-0">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-white/55 font-nav">
                        {rec.club.category} · Head: {rec.club.headName}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-bold text-white truncate">
                        {rec.club.name}
                      </h3>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-display text-xl font-bold text-[#2dd4bf] tabular-nums">
                        {rec.matchPercentage}%
                      </span>
                      <p className="text-[11px] text-white/55 font-nav">Match</p>
                    </div>
                  </div>

                  <p className="mt-2 text-xs sm:text-sm text-white/70 line-clamp-2 leading-relaxed">
                    {rec.club.description}
                  </p>

                  <div className="mt-3 space-y-1 text-xs text-white/65 font-nav">
                    <p className="truncate">
                      <span className="text-white/45">Matching skills:</span>{' '}
                      {rec.matchingInterests.length > 0
                        ? rec.matchingInterests.join(' · ')
                        : 'Add overlapping skills'}
                    </p>
                    <p className="truncate">
                      <span className="text-white/45">Open positions:</span>{' '}
                      {rec.openPositions.length > 0
                        ? rec.openPositions.map((p) => p.title).join(', ')
                        : 'No current openings'}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3.5 border-t border-white/10 flex items-center justify-between gap-3">
                  <span className="text-xs font-nav text-white/65 tabular-nums">
                    {rec.status === 'shortlisted' ? (
                      <span className="text-emerald-300 font-semibold">Shortlisted by Club Head</span>
                    ) : rec.status === 'rejected' ? (
                      <span className="text-rose-300 font-semibold">Not Selected</span>
                    ) : (
                      <span>{rec.verifiedMatchingProofs.length} verified matching proofs</span>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate('club_detail', { clubId: rec.club.id })}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-nav font-semibold text-white bg-white/10 hover:bg-[#0b8a78] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    View Details
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Bottom Split: Recent Activity + Upcoming Events */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Recent Activity */}
        <div className="xl:col-span-5 cc-glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-bold text-white">Your Recent Activity</h2>
            <button
              type="button"
              onClick={() => navigate('notifications')}
              className="text-xs font-nav font-semibold text-[#fbcfe8] hover:text-white cursor-pointer"
            >
              View Alerts
            </button>
          </div>

          {myActivities.length === 0 ? (
            <p className="text-sm text-white/60 py-6">
              Upload your first certificate or register for an upcoming competition to track
              activity here.
            </p>
          ) : (
            <ul className="divide-y divide-white/10">
              {myActivities.map((act) => (
                <li key={act.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-white">{act.title}</p>
                    <span className="text-xs text-white/50 font-nav tabular-nums shrink-0">
                      {act.timestamp}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-white/68 leading-relaxed">{act.detail}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Upcoming Events */}
        <div className="xl:col-span-7 cc-glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-xl font-bold text-white">Upcoming Events</h2>
              <p className="text-xs text-white/60 mt-0.5">
                Prioritized around your active campus skills
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('opportunities')}
              className="text-xs font-nav font-semibold text-[#2dd4bf] hover:text-white cursor-pointer whitespace-nowrap"
            >
              Explore All Events
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {prioritizedEvents.map((ev) => {
              const isRegistered = ev.registeredUserIds.includes(currentUser.id);
              return (
                <div
                  key={ev.id}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-4 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs text-[#fbcfe8] font-nav">
                      {ev.skillTag} · {ev.mode}
                    </p>
                    <h3 className="mt-1.5 font-display text-base font-bold text-white leading-snug">
                      {ev.title}
                    </h3>
                    <p className="mt-2 text-xs text-white/65 tabular-nums">
                      Event: {ev.date}
                      <br />
                      Deadline: {ev.deadline}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleEventRegistration(ev.id)}
                    className={`mt-4 w-full py-2 px-3 rounded-lg text-xs font-nav font-semibold transition-colors cursor-pointer ${
                      isRegistered
                        ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/35 hover:bg-emerald-500/30'
                        : 'bg-white/10 text-white hover:bg-[#0b8a78]'
                    }`}
                  >
                    {isRegistered ? 'Registered' : 'Register Now'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
