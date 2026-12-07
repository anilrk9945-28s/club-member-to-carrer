import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import api, { getErrorMessage } from '../services/api';
import { Opportunity } from '../types';

const OPP_CATEGORIES = [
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
];

export default function PublicOpportunitiesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [recommended, setRecommended] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [mode, setMode] = useState('');
  const [actionMsg, setActionMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [sendingDigest, setSendingDigest] = useState(false);

  const loadOpportunities = async (opts?: { s?: string; c?: string; m?: string }) => {
    setLoading(true);
    try {
      const sVal = opts?.s !== undefined ? opts.s : search;
      const cVal = opts?.c !== undefined ? opts.c : category;
      const mVal = opts?.m !== undefined ? opts.m : mode;
      const params: Record<string, string> = {};
      if (sVal.trim()) params.search = sVal.trim();
      if (cVal) params.category = cVal;
      if (mVal) params.mode = mVal;
      const res = await api.get<{
        opportunities: Opportunity[];
        recommended_opportunities?: Opportunity[];
      }>('/opportunities', { params });
      setOpportunities(res.data.opportunities);
      if (res.data.recommended_opportunities) {
        setRecommended(res.data.recommended_opportunities);
      }
    } catch {
      setOpportunities([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOpportunities();
  }, [category, mode, user?.id]);

  const resetFilters = () => {
    setSearch('');
    setCategory('');
    setMode('');
    loadOpportunities({ s: '', c: '', m: '' });
  };

  const toggleSave = async (oppId: number) => {
    if (user?.role !== 'student') {
      navigate('/login');
      return;
    }
    try {
      const res = await api.post<{ is_saved: boolean }>(`/opportunities/${oppId}/save`);
      setOpportunities((prev) =>
        prev.map((o) => (o.id === oppId ? { ...o, is_saved: res.data.is_saved } : o))
      );
      setRecommended((prev) =>
        prev.map((o) => (o.id === oppId ? { ...o, is_saved: res.data.is_saved } : o))
      );
    } catch {
      // ignore
    }
  };

  const handleRegisterInterest = async (opp: Opportunity) => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'student') {
      if (opp.registration_link) window.open(opp.registration_link, '_blank', 'noreferrer');
      return;
    }
    setActionMsg(null);
    try {
      const res = await api.post<{
        message: string;
        email_sent?: boolean;
        email_status?: string;
      }>(`/opportunities/${opp.id}/interest`);
      setOpportunities((prev) =>
        prev.map((o) => (o.id === opp.id ? { ...o, is_saved: true } : o))
      );
      setRecommended((prev) =>
        prev.map((o) => (o.id === opp.id ? { ...o, is_saved: true } : o))
      );
      const emailNote = res.data.email_sent
        ? ` Details emailed to ${user.email}.`
        : res.data.email_status
        ? ` (${res.data.email_status})`
        : '';
      setActionMsg({ type: 'ok', text: `${res.data.message}${emailNote}` });
      if (opp.registration_link) {
        window.open(opp.registration_link, '_blank', 'noreferrer');
      }
    } catch (err) {
      setActionMsg({ type: 'err', text: getErrorMessage(err) });
    }
  };

  const handleEmailDigest = async () => {
    if (!user) return;
    setActionMsg(null);
    setSendingDigest(true);
    try {
      const res = await api.post<{
        email_sent: boolean;
        email_status: string;
        matched_count: number;
      }>('/opportunities/email-recommendations');
      setActionMsg({
        type: res.data.email_sent ? 'ok' : 'err',
        text: res.data.email_sent
          ? `Sent ${res.data.matched_count} matching out-of-college opportunities to ${user.email}!`
          : res.data.email_status,
      });
    } catch (err) {
      setActionMsg({ type: 'err', text: getErrorMessage(err) });
    } finally {
      setSendingDigest(false);
    }
  };

  const hasFilters = Boolean(search.trim() || category || mode);

  const renderCard = (opp: Opportunity, highlight = false) => (
    <div
      key={`${highlight ? 'rec' : 'all'}-${opp.id}`}
      className={`rounded-2xl bg-[#161b26] border glass-card-hover p-6 flex flex-col justify-between gap-4 ${
        highlight ? 'border-[#2DD4BF]/35' : 'border-white/10'
      }`}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="px-2.5 py-1 rounded-lg bg-[#2DD4BF]/15 text-[#2DD4BF] text-xs font-semibold">
              {opp.category}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] text-white/75">
              Out-of-College
            </span>
          </div>
          {user?.role === 'student' && (
            <button
              type="button"
              onClick={() => toggleSave(opp.id)}
              className={`p-2 rounded-xl border transition ${
                opp.is_saved
                  ? 'bg-[#fbcfe8]/20 border-[#fbcfe8]/50 text-[#fbcfe8]'
                  : 'border-white/10 text-white/60 hover:text-white'
              }`}
              aria-label="Bookmark opportunity"
            >
              <Bookmark className="w-4 h-4" fill={opp.is_saved ? 'currentColor' : 'none'} />
            </button>
          )}
        </div>

        <h2 className="font-heading font-bold text-xl">{opp.title}</h2>
        <p className="text-xs text-[#fbcfe8]">{opp.organizer}</p>
        <p className="text-xs text-white/75 leading-relaxed">{opp.description}</p>

        {opp.matched_reasons && opp.matched_reasons.length > 0 && (
          <div className="rounded-xl bg-[#2DD4BF]/10 border border-[#2DD4BF]/25 px-3 py-2 text-[11px] text-[#2DD4BF]">
            Recommended: {opp.matched_reasons.join(' · ')}
          </div>
        )}

        <div className="flex flex-wrap gap-1.5">
          {(opp.required_skills || []).map((sk) => (
            <span key={sk} className="px-2 py-0.5 rounded bg-white/10 text-[11px]">
              {sk}
            </span>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-white/10 space-y-3 text-xs text-white/70">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[#A78BFA]" /> {opp.mode}
            {opp.location ? ` · ${opp.location}` : ''}
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-[#fbcfe8]" /> Due {opp.registration_deadline}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => handleRegisterInterest(opp)}
            className="flex-1 py-2 px-3 rounded-xl bg-[#fbcfe8] text-[#011d17] font-bold text-xs flex items-center justify-center gap-1.5 hover:opacity-90"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>
              {opp.registration_link
                ? 'Register & Email Me Details'
                : 'Apply / Email Me Details'}
            </span>
          </button>
          {opp.registration_link && (
            <a
              href={opp.registration_link}
              target="_blank"
              rel="noreferrer"
              className="p-2 rounded-xl border border-white/15 text-[#2DD4BF] hover:bg-white/5"
              title="Open external link"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0f1117] text-white">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-28 pb-20 space-y-8">
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="font-heading font-bold text-3xl sm:text-4xl">
                Out-of-College & Career <span className="text-[#2DD4BF]">Opportunities</span>
              </h1>
              <p className="text-sm text-white/65 mt-1">
                External competitions, internships, architecture & stage craft exhibitions, sports
                meets, and career events matched to your skills and interests.
              </p>
            </div>
            {user?.role === 'student' && (
              <button
                type="button"
                onClick={handleEmailDigest}
                disabled={sendingDigest}
                className="shrink-0 px-4 py-2.5 rounded-xl bg-[#2DD4BF] text-[#011d17] font-bold text-xs flex items-center gap-2 hover:opacity-90 disabled:opacity-50"
              >
                <Mail className="w-4 h-4" />
                <span>
                  {sendingDigest ? 'Sending...' : 'Email My Matching Opportunities'}
                </span>
              </button>
            )}
          </div>

          {actionMsg && (
            <div
              className={`p-3.5 rounded-xl text-xs border ${
                actionMsg.type === 'ok'
                  ? 'bg-[#2DD4BF]/15 border-[#2DD4BF]/30 text-[#2DD4BF]'
                  : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
              }`}
            >
              {actionMsg.text}
            </div>
          )}

          <div className="rounded-2xl bg-[#161b26] border border-white/10 p-4 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-white/40 absolute left-3 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadOpportunities()}
                placeholder="Search external events (e.g. architecture, stage, craft, internship, hackathon)..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:border-[#2DD4BF]"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl bg-[#0f1117] border border-white/10 px-3 py-2 text-xs"
            >
              <option value="">All Categories</option>
              {OPP_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="rounded-xl bg-[#0f1117] border border-white/10 px-3 py-2 text-xs"
            >
              <option value="">All Modes</option>
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
              <option value="Hybrid">Hybrid</option>
            </select>
            <button
              type="button"
              onClick={() => loadOpportunities()}
              className="px-4 py-2 rounded-xl bg-[#2DD4BF] text-[#011d17] font-semibold text-xs"
            >
              Search
            </button>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-3 py-2 rounded-xl border border-white/15 text-xs text-white/75 hover:text-white flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            )}
          </div>
        </div>

        {/* Personalized Recommendations Section for Students */}
        {user?.role === 'student' && recommended.length > 0 && !hasFilters && (
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#fbcfe8]" />
              <h2 className="font-heading font-bold text-xl">
                Recommended Outside-College Events for Your Skills & Interests
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommended.map((opp) => renderCard(opp, true))}
            </div>
          </section>
        )}

        {/* All Out-of-College Opportunities */}
        <section className="space-y-4">
          {user?.role === 'student' && recommended.length > 0 && !hasFilters && (
            <h2 className="font-heading font-bold text-xl">All Out-of-College Opportunities</h2>
          )}
          {loading ? (
            <div className="text-center py-16 text-white/60 text-sm">Loading opportunities...</div>
          ) : opportunities.length === 0 ? (
            <div className="rounded-2xl bg-[#161b26] border border-white/10 p-10 text-center space-y-3">
              <p className="text-white/85 font-medium">
                {hasFilters
                  ? 'No opportunities match your current search or filter.'
                  : 'No active out-of-college opportunities posted yet.'}
              </p>
              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-2 rounded-xl bg-[#2DD4BF] text-[#011d17] font-bold text-xs"
                >
                  Show All Opportunities
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {opportunities.map((opp) => renderCard(opp, false))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
