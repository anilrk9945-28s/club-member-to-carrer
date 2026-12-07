import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Compass,
  FileCheck2,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Club } from '../types';

const FEATURE_CARDS = [
  {
    icon: <Sparkles className="w-5 h-5 text-[#2DD4BF]" />,
    title: 'Skill-Based Club Matching',
    desc: 'Receive transparent recommendations scored across your skills, interests, experience, participation, and weekly availability.',
  },
  {
    icon: <Target className="w-5 h-5 text-[#fbcfe8]" />,
    title: 'Clear Skill Gap Analysis',
    desc: 'See exactly which skills you already meet and which ones to build, paired with learning resources and campus workshops.',
  },
  {
    icon: <FileCheck2 className="w-5 h-5 text-[#A78BFA]" />,
    title: 'Verified Certificates & Applications',
    desc: 'Upload PDF or image certificates for admin verification, apply to open club positions, and track every status update.',
  },
];

const DEFAULT_CATEGORIES = [
  'Coding',
  'AI/ML',
  'Robotics',
  'Dance',
  'Music',
  'Photography',
  'Entrepreneurship',
  'Sports',
];

export default function LandingPage() {
  const { user } = useAuth();
  const [clubs, setClubs] = useState<Club[]>([]);
  const [stats, setStats] = useState({
    clubs_count: 0,
    open_positions_count: 0,
    active_opportunities_count: 0,
    students_count: 0,
    new_users_logged_in_today: 0,
  });

  useEffect(() => {
    api
      .get('/public/stats')
      .then((res) => setStats(res.data))
      .catch(() => {});
    api
      .get<{ clubs: Club[] }>('/clubs', { params: { per_page: 6 } })
      .then((res) => setClubs(res.data.clubs))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-[#0f1117] text-white flex flex-col">
      <Navbar />

      {/* Clean Standard Hero Section */}
      <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-10 pt-32 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-[#2DD4BF] font-medium">
              <Compass className="w-3.5 h-3.5" />
              College Club & Opportunity Platform
            </span>

            <h1 className="font-heading font-bold text-4xl sm:text-5xl leading-tight tracking-tight">
              Discover Your Talent.{' '}
              <span className="text-[#2DD4BF]">Find Your Community.</span>
            </h1>

            <p className="text-base text-white/70 max-w-2xl leading-relaxed">
              Club Connect helps college students build a skill profile, get personalized club
              recommendations, identify missing skills, apply for open positions, and discover
              hackathons, workshops, and internships in one place.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to={user ? '/student/recommendations' : '/register'}
                className="px-6 py-3 rounded-xl bg-[#fbcfe8] text-[#011d17] font-nav font-bold text-sm hover:opacity-90 transition inline-flex items-center gap-2"
              >
                <span>{user ? 'Go to Recommendations' : 'Create Student Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/clubs"
                className="px-5 py-3 rounded-xl border border-white/15 bg-white/5 text-white font-nav font-semibold text-sm hover:bg-white/10 transition"
              >
                Explore Clubs
              </Link>
              <Link
                to="/opportunities"
                className="px-5 py-3 rounded-xl border border-white/15 text-white/85 font-nav font-medium text-sm hover:bg-white/5 transition"
              >
                Browse Opportunities
              </Link>
            </div>
          </div>

          {/* Clean Platform Summary Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-[#161b26] border border-white/10 p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-heading font-bold text-lg">Platform Snapshot</h2>
                <Link to="/history" className="text-xs text-[#2DD4BF] hover:underline font-medium">
                  {stats.new_users_logged_in_today} New Logins Today →
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-white/[0.03] border border-white/10 p-4">
                  <div className="text-xs text-white/60 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#2DD4BF]" /> Active Clubs
                  </div>
                  <div className="font-heading font-bold text-2xl mt-1">{stats.clubs_count}</div>
                </div>
                <div className="rounded-xl bg-white/[0.03] border border-white/10 p-4">
                  <div className="text-xs text-white/60 flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-[#fbcfe8]" /> Open Positions
                  </div>
                  <div className="font-heading font-bold text-2xl mt-1">
                    {stats.open_positions_count}
                  </div>
                </div>
                <div className="rounded-xl bg-white/[0.03] border border-white/10 p-4">
                  <div className="text-xs text-white/60 flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-[#A78BFA]" /> Opportunities
                  </div>
                  <div className="font-heading font-bold text-2xl mt-1">
                    {stats.active_opportunities_count}
                  </div>
                </div>
                <div className="rounded-xl bg-white/[0.03] border border-white/10 p-4">
                  <div className="text-xs text-white/60 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#2DD4BF]" /> Students
                  </div>
                  <div className="font-heading font-bold text-2xl mt-1">{stats.students_count}</div>
                </div>
              </div>

              <div className="pt-2 border-t border-white/10">
                <div className="text-xs text-white/55 mb-2">Popular Club Categories</div>
                <div className="flex flex-wrap gap-1.5">
                  {DEFAULT_CATEGORIES.map((cat) => (
                    <Link
                      key={cat}
                      to="/clubs"
                      className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-white/80 hover:border-[#2DD4BF]/40"
                    >
                      {cat}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-10 py-12 border-t border-white/10">
        <div className="mb-8">
          <h2 className="font-heading font-bold text-2xl sm:text-3xl">
            Where Skills Meet Opportunities
          </h2>
          <p className="text-sm text-white/65 mt-1">
            Built for students, club heads, and college administrators.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FEATURE_CARDS.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl bg-[#161b26] border border-white/10 p-6 space-y-3"
            >
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                {f.icon}
              </div>
              <h3 className="font-heading font-bold text-lg">{f.title}</h3>
              <p className="text-sm text-white/70 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Clubs From Database (when available) */}
      {clubs.length > 0 && (
        <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-10 py-12 border-t border-white/10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-heading font-bold text-2xl">Explore Campus Clubs</h2>
            <Link to="/clubs" className="text-sm text-[#2DD4BF] hover:underline">
              View all clubs →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {clubs.map((club) => (
              <Link
                key={club.id}
                to={`/clubs/${club.id}`}
                className="rounded-2xl bg-[#161b26] border border-white/10 glass-card-hover p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#A78BFA]">{club.category}</span>
                    <StatusBadge status={club.status} />
                  </div>
                  <h3 className="font-heading font-bold text-lg">{club.name}</h3>
                  <p className="text-xs text-white/70 line-clamp-2">{club.description}</p>
                </div>
                <div className="text-xs text-white/55 pt-2 border-t border-white/10 flex justify-between">
                  <span>{club.open_positions_count} open positions</span>
                  <span>{club.is_beginner_friendly ? 'Beginner Friendly' : club.experience_level}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <footer className="mt-auto border-t border-white/10 py-6 px-4 sm:px-6 lg:px-10 text-xs text-white/50">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <span>Club Connect — Skill-Based Club Recommendation & Opportunity Platform</span>
          <div className="flex gap-4">
            <Link to="/about" className="hover:text-white">
              About
            </Link>
            <Link to="/contact" className="hover:text-white">
              Contact
            </Link>
            <Link to="/login" className="hover:text-white">
              Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
