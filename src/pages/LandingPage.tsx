import { ArrowRight, CheckCircle2, Lock, ShieldCheck, Users } from 'lucide-react';
import { AtmosphericBackground } from '../components/AtmosphericBackground';
import { BrandLogo } from '../components/BrandLogo';
import { MediaBanner } from '../components/MediaBanner';
import { useApp } from '../context/AppContext';
import { GENERATED_IMAGES } from '../data/mockData';

export function LandingPage() {
  const { clubs, positions, events, navigate, loginAsDemo } = useApp();

  const openPositionsCount = positions.filter((p) => p.status === 'open').length;
  const featuredClubs = clubs.slice(0, 3);

  return (
    <div className="min-h-screen cc-canvas-bg text-white relative overflow-x-hidden">
      <AtmosphericBackground intensity="hero" />

      {/* Clean 3-Zone Top Bar Contract */}
      <header className="relative z-20 border-b border-white/10 bg-[#011411]/60 backdrop-blur-xl sticky top-0">
        <div className="max-w-[1280px] mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="cursor-pointer text-left"
          >
            <BrandLogo size={34} />
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 font-nav text-sm font-medium text-white/75"
          >
            <a
              href="#how-it-works"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 hover:underline underline-offset-8 decoration-[#fbcfe8]"
            >
              How It Works
            </a>
            <a
              href="#campus-clubs"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 hover:underline underline-offset-8 decoration-[#fbcfe8]"
            >
              Campus Clubs
            </a>
            <a
              href="#opportunities"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 hover:underline underline-offset-8 decoration-[#fbcfe8]"
            >
              Opportunities
            </a>
            <a
              href="#role-portals"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 hover:underline underline-offset-8 decoration-[#fbcfe8]"
            >
              Role Portals
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => navigate('auth')}
              className="px-5 py-2.5 rounded-xl text-sm font-nav font-semibold text-[#011411] bg-[#fbcfe8] hover:bg-white transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {/* Hero Section */}
        <section className="max-w-[1280px] mx-auto px-6 pt-14 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="font-nav text-sm font-medium text-[#fbcfe8] tracking-wide mb-4">
                Discover Your Talent. Connect With Your Campus.
              </p>

              <h1 className="font-display font-bold tracking-tight text-white leading-[1.08] text-[clamp(2.35rem,4.4vw,3.95rem)]">
                Your Talent Deserves the{' '}
                <span className="font-script font-normal text-[#fbcfe8] tracking-normal">
                  Right Platform.
                </span>
              </h1>

              <p className="mt-6 text-base md:text-lg text-white/75 leading-relaxed max-w-xl">
                Club Connect pairs college students with active campus clubs, open leadership
                positions, and competitions using verified certificates, performance reels, and
                transparent skill matching.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => loginAsDemo('student')}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl font-nav text-sm font-semibold text-white cc-active-gradient hover:brightness-110 transition-all duration-200 shadow-lg shadow-[#0b8a78]/25 cursor-pointer whitespace-nowrap"
                >
                  <span>Explore Student Demo</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('auth')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-nav text-sm font-semibold text-white/90 cc-glass hover:bg-white/10 transition-all duration-200 cursor-pointer whitespace-nowrap"
                >
                  Create Account or Switch Role
                </button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/65 font-nav">
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#2dd4bf]" />
                  Private proof vault for Club Heads &amp; Admin only
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#fbcfe8]" />
                  Verified credentials boost club match scores
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="relative w-full rounded-3xl overflow-hidden border border-white/12 bg-[#041a16] shadow-2xl shadow-black/50 min-h-[320px] lg:min-h-[460px]">
                <img
                  src={GENERATED_IMAGES.heroCampus}
                  alt="Students collaborating across music, photography, and coding in a modern university atrium"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#011411]/90 via-[#011411]/20 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-6 sm:p-7">
                  <p className="font-nav text-xs text-[#fbcfe8]">
                    Pacific Institute of Technology · Spring 2026 Cohort
                  </p>
                  <p className="mt-1.5 font-display text-lg sm:text-xl font-semibold text-white">
                    From studio choreography to autonomous robotics — every verified skill opens a
                    door.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Full-Width 4-Column Proof Strip */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="cc-glass rounded-2xl p-5">
              <p className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                {clubs.length}
              </p>
              <p className="mt-1 text-sm text-white/70">Active Campus Clubs</p>
            </div>
            <div className="cc-glass rounded-2xl p-5">
              <p className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                {openPositionsCount}
              </p>
              <p className="mt-1 text-sm text-white/70">Open Club Positions</p>
            </div>
            <div className="cc-glass rounded-2xl p-5">
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#fbcfe8] tabular-nums">
                {events.length}
              </p>
              <p className="mt-1 text-sm text-white/70">Upcoming Competitions &amp; Labs</p>
            </div>
            <div className="cc-glass rounded-2xl p-5">
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#2dd4bf] tabular-nums">
                3
              </p>
              <p className="mt-1 text-sm text-white/70">Role-Based Portals Ready</p>
            </div>
          </div>
        </section>

        {/* How It Works — Asymmetric Bento Grid */}
        <section
          id="how-it-works"
          className="max-w-[1280px] mx-auto px-6 py-16 border-t border-white/10"
        >
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              How Club Connect matches students with the right communities
            </h2>
            <p className="mt-3 text-white/70 leading-relaxed">
              No blind sign-up sheets or buried flyers. Every match is computed transparently from
              your interests and admin-verified talent proofs.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 cc-glass rounded-3xl p-8 flex flex-col justify-between">
              <div>
                <p className="font-nav text-sm font-semibold text-[#fbcfe8]">
                  01. Verified Talent Portfolio
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold text-white">
                  Upload certificates, performance reels, and vocal recordings privately
                </h3>
                <p className="mt-3 text-sm sm:text-base text-white/70 leading-relaxed">
                  Students tag each submission with a campus skill and submit it to Student Affairs
                  for verification. Other students can never inspect your files — only Admin and the
                  relevant Club Head gain viewing access.
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap gap-x-6 gap-y-2 text-xs text-white/75 font-nav">
                <span>PDF &amp; Image Certificates</span>
                <span aria-hidden="true">·</span>
                <span>MP4 Performance Reels</span>
                <span aria-hidden="true">·</span>
                <span>MP3 / WAV Voice Auditions</span>
              </div>
            </div>

            <div className="lg:col-span-5 cc-blue-surface rounded-3xl p-8 flex flex-col justify-between">
              <div>
                <p className="font-nav text-sm font-semibold text-sky-300">
                  02. Transparent Match Scoring
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold text-white">
                  Every match percentage is calculated live
                </h3>
                <p className="mt-3 text-sm text-white/75 leading-relaxed">
                  Each overlapping interest adds +1 point and each admin-verified matching proof adds
                  +2 points, normalized clearly into a ranked club match score.
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-white/10 text-xs text-white/80 font-nav tabular-nums">
                Interest Match (+1 pt) + Verified Proof (+2 pts) = Live Match %
              </div>
            </div>

            <div className="lg:col-span-5 cc-glass rounded-3xl p-8">
              <p className="font-nav text-sm font-semibold text-[#2dd4bf]">
                03. Direct Club Head Shortlisting
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold text-white">
                Review matched talent and notify candidates immediately
              </h3>
              <p className="mt-3 text-sm text-white/70 leading-relaxed">
                Club heads see ranked student matches for their organization, inspect authorized
                proofs, and shortlist or decline candidates with automatic student notifications.
              </p>
            </div>

            <div className="lg:col-span-7 cc-glass rounded-3xl p-8 flex flex-col justify-between">
              <div>
                <p className="font-nav text-sm font-semibold text-[#fbcfe8]">
                  04. Skill-Prioritized Competitions &amp; Workshops
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold text-white">
                  Turn club participation into real-world campus achievements
                </h3>
                <p className="mt-3 text-sm sm:text-base text-white/70 leading-relaxed">
                  Admin-curated hackathons, intercollege choreography battles, photography
                  challenges, and workshops are automatically prioritized around your active skill
                  profile.
                </p>
              </div>
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => loginAsDemo('student')}
                  className="inline-flex items-center gap-2 text-sm font-nav font-semibold text-[#fbcfe8] hover:text-white transition-colors cursor-pointer"
                >
                  <span>Preview upcoming events inside the Student Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Campus Clubs */}
        <section
          id="campus-clubs"
          className="max-w-[1280px] mx-auto px-6 py-16 border-t border-white/10"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Explore Campus Clubs
              </h2>
              <p className="mt-2 text-white/70">
                Find your community across technology, performing arts, media, and leadership.
              </p>
            </div>
            <button
              type="button"
              onClick={() => loginAsDemo('student')}
              className="inline-flex items-center gap-2 text-sm font-nav font-semibold text-[#2dd4bf] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Browse all {clubs.length} clubs</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredClubs.map((club) => {
              const openCount = positions.filter(
                (p) => p.clubId === club.id && p.status === 'open'
              ).length;
              return (
                <article
                  key={club.id}
                  className="group cc-glass rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:border-white/20"
                >
                  <MediaBanner
                    src={club.coverImage}
                    alt={`${club.name} campus showcase`}
                    title={club.name}
                    category={club.category}
                    accentGradient={club.accentGradient}
                    className="h-48"
                  />
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 text-xs text-white/60 font-nav">
                      <span>{club.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{club.memberCount} members</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#2dd4bf] tabular-nums">{openCount} open roles</span>
                    </div>
                    <h3 className="mt-2 font-display text-xl font-bold text-white">{club.name}</h3>
                    <p className="mt-2 text-sm text-white/70 leading-relaxed flex-1">
                      {club.description}
                    </p>
                    <p className="mt-4 text-xs text-white/55 font-nav">
                      Skills: {club.tags.join(' · ')}
                    </p>
                    <button
                      type="button"
                      onClick={() => loginAsDemo('student')}
                      className="mt-5 w-full py-2.5 px-4 rounded-xl text-sm font-nav font-semibold text-white bg-white/8 hover:bg-[#0b8a78] transition-colors cursor-pointer"
                    >
                      View Club &amp; Match Score
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Opportunities Snapshot */}
        <section
          id="opportunities"
          className="max-w-[1280px] mx-auto px-6 py-16 border-t border-white/10"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Upcoming Competitions &amp; Workshops
              </h2>
              <p className="mt-2 text-white/70">
                Curated by campus administration and ranked automatically by your verified talents.
              </p>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {events.slice(0, 3).map((ev) => (
              <div key={ev.id} className="cc-glass rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-white/60 font-nav">
                    <span>{ev.eventType}</span>
                    <span aria-hidden="true">·</span>
                    <span>{ev.mode}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#fbcfe8]">{ev.skillTag}</span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-white">{ev.title}</h3>
                  <p className="mt-2 text-sm text-white/70 leading-relaxed">{ev.description}</p>
                </div>
                <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-white/65 font-nav tabular-nums">
                  <span>Event: {ev.date}</span>
                  <span>Deadline: {ev.deadline}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Role-Based Portal Launcher */}
        <section
          id="role-portals"
          className="max-w-[1280px] mx-auto px-6 py-16 border-t border-white/10"
        >
          <div className="cc-glass-strong rounded-3xl p-8 sm:p-10">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-bold tracking-tight text-white">
                Test all three role dashboards immediately
              </h2>
              <p className="mt-2 text-sm sm:text-base text-white/70">
                Every role shares live local state: upload a certificate as a Student, verify it as
                Admin, and watch the recommendation score and Club Head shortlist update in real
                time.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 flex flex-col justify-between">
                <div>
                  <p className="font-nav text-xs font-semibold text-[#2dd4bf]">Student Portal</p>
                  <h3 className="mt-1.5 font-display text-xl font-bold text-white">Aarav Mehta</h3>
                  <p className="mt-2 text-sm text-white/70">
                    Manage skills, upload private proofs, inspect live club matches, and register
                    for campus events.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => loginAsDemo('student', 'stu-1')}
                  className="mt-6 w-full py-2.5 px-4 rounded-xl text-sm font-nav font-semibold text-white cc-active-gradient hover:brightness-110 transition-all cursor-pointer"
                >
                  Open Student Dashboard
                </button>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 flex flex-col justify-between">
                <div>
                  <p className="font-nav text-xs font-semibold text-[#fbcfe8]">Club Head Portal</p>
                  <h3 className="mt-1.5 font-display text-xl font-bold text-white">
                    Riya Deshmukh
                  </h3>
                  <p className="mt-2 text-sm text-white/70">
                    Review students matched to Dance Club, inspect relevant verified proofs, and
                    shortlist or reject candidates.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => loginAsDemo('club_head', 'head-dance')}
                  className="mt-6 w-full py-2.5 px-4 rounded-xl text-sm font-nav font-semibold text-[#011411] bg-[#fbcfe8] hover:bg-white transition-all cursor-pointer"
                >
                  Open Club Head Dashboard
                </button>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 flex flex-col justify-between">
                <div>
                  <p className="font-nav text-xs font-semibold text-sky-300">Admin Console</p>
                  <h3 className="mt-1.5 font-display text-xl font-bold text-white">
                    Dr. Vikram Kulkarni
                  </h3>
                  <p className="mt-2 text-sm text-white/70">
                    Verify pending student certificates, manage clubs, open positions, and publish
                    campus opportunities.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => loginAsDemo('admin', 'admin-1')}
                  className="mt-6 w-full py-2.5 px-4 rounded-xl text-sm font-nav font-semibold text-white bg-white/10 hover:bg-white/18 border border-white/15 transition-all cursor-pointer"
                >
                  Open Admin Panel
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-[#011411]/80 mt-10">
        <div className="max-w-[1280px] mx-auto px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <BrandLogo size={30} />
            <p className="mt-2 text-xs text-white/60">
              Discover Your Talent. Connect With Your Campus. Student proof files remain strictly
              private to authorized Club Heads and Admin.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-white/65 font-nav">
            <button
              type="button"
              onClick={() => navigate('auth')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => loginAsDemo('student')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Student Demo
            </button>
            <button
              type="button"
              onClick={() => loginAsDemo('club_head')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Club Head Demo
            </button>
            <button
              type="button"
              onClick={() => loginAsDemo('admin')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Admin Demo
            </button>
            <span className="text-white/40">© 2026 Club Connect</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
