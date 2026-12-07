import { Link } from 'react-router-dom';
import { Award, Compass, ShieldCheck, Sparkles, Target, Users } from 'lucide-react';
import Navbar from '../components/Navbar';

export default function AboutPage() {
  const pillars = [
    {
      icon: <Sparkles className="w-6 h-6 text-[#fbcfe8]" />,
      title: 'Transparent Rule-Based Matching',
      desc: 'Evaluates your verified skills (40%), interests (25%), experience (15%), prior participation (10%), and availability (10%) with clear explanations.',
    },
    {
      icon: <Target className="w-6 h-6 text-[#2DD4BF]" />,
      title: 'Actionable Skill Gap Analysis',
      desc: 'Compare your current proficiency against club requirements and discover campus workshops and competitions to close missing skills.',
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-[#A78BFA]" />,
      title: 'Verified Student Credentials',
      desc: 'Upload PDF or image certificates for human admin verification so club heads can review authentic skills with confidence.',
    },
    {
      icon: <Users className="w-6 h-6 text-[#fbcfe8]" />,
      title: 'Streamlined Club Recruitment',
      desc: 'Club heads manage open roles, compare applicants side-by-side, shortlist candidates, and send instant status notifications.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#0f1117] text-white">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-32 pb-20 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full glass-panel text-xs text-[#fbcfe8]">
            <Compass className="w-3.5 h-3.5" /> About Club Connect
          </span>
          <h1 className="font-heading font-extrabold text-3xl sm:text-5xl">
            Bridging Campus Talent with{' '}
            <span className="text-[#2DD4BF]">Meaningful Communities</span>
          </h1>
          <p className="text-white/70 text-sm sm:text-base leading-relaxed">
            Students often miss out on college clubs, hackathons, and leadership positions simply
            because discovery is fragmented. Club Connect centralizes club exploration, skill
            profiling, credential verification, and opportunity tracking in one unified platform.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pillars.map((p) => (
            <div key={p.title} className="glass-panel rounded-3xl p-6 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center">
                {p.icon}
              </div>
              <h2 className="font-heading font-bold text-xl">{p.title}</h2>
              <p className="text-sm text-white/70 leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>

        <div className="glass-panel rounded-3xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[#fbcfe8] text-sm font-semibold">
              <Award className="w-4 h-4" /> Ready to explore?
            </div>
            <h3 className="font-heading font-bold text-2xl">
              Create your student profile and unlock tailored club recommendations.
            </h3>
          </div>
          <Link
            to="/register"
            className="shrink-0 px-6 py-3 rounded-2xl bg-[#fbcfe8] text-[#011d17] font-nav font-bold text-sm shadow-glowPink"
          >
            Get Started Free
          </Link>
        </div>
      </main>
    </div>
  );
}
