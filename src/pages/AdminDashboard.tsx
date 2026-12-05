import React, { useState } from 'react';
import {
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  CheckSquare,
  Edit3,
  FileCheck2,
  Film,
  Mic,
  Plus,
  Trash2,
  UserCheck,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { useApp } from '../context/AppContext';
import { ALL_SKILLS, CLUB_CATEGORIES, GENERATED_IMAGES } from '../data/mockData';
import {
  CampusEvent,
  ClubCategory,
  PositionStatus,
  SkillTag,
  TalentProof,
  VerificationStatus,
} from '../types';

interface AdminDashboardProps {
  section: 'overview' | 'clubs' | 'positions' | 'events' | 'verify' | 'users';
}

const IMAGE_PRESETS = [
  { label: 'Campus Atrium', value: GENERATED_IMAGES.heroCampus },
  { label: 'Coding & Robotics Lab', value: GENERATED_IMAGES.codingRobotics },
  { label: 'Dance Stage', value: GENERATED_IMAGES.danceStage },
  { label: 'Music Recording Studio', value: GENERATED_IMAGES.musicStudio },
  { label: 'Photography Table', value: GENERATED_IMAGES.photographyArts },
  { label: 'Hackathon Auditorium', value: GENERATED_IMAGES.hackathonArena },
];

export function AdminDashboard({ section }: AdminDashboardProps) {
  const {
    users,
    clubs,
    positions,
    events,
    proofs,
    navigate,
    saveClub,
    deleteClub,
    savePosition,
    deletePosition,
    saveEvent,
    deleteEvent,
    verifyProof,
    pushToast,
  } = useApp();

  // Club Form state
  const [editClubId, setEditClubId] = useState<string | null>(null);
  const [clubName, setClubName] = useState('');
  const [clubCategory, setClubCategory] = useState<ClubCategory>('Technology');
  const [clubDesc, setClubDesc] = useState('');
  const [clubTags, setClubTags] = useState<SkillTag[]>(['Coding', 'Leadership']);
  const [clubHeadName, setClubHeadName] = useState('');
  const [clubHeadEmail, setClubHeadEmail] = useState('');
  const [clubCover, setClubCover] = useState<string>(GENERATED_IMAGES.heroCampus);

  // Position Form state
  const [editPosId, setEditPosId] = useState<string | null>(null);
  const [posClubId, setPosClubId] = useState<string>(clubs[0]?.id || 'club-dance');
  const [posTitle, setPosTitle] = useState('');
  const [posDesc, setPosDesc] = useState('');
  const [posStatus, setPosStatus] = useState<PositionStatus>('open');

  // Event Form state
  const [editEventId, setEditEventId] = useState<string | null>(null);
  const [evTitle, setEvTitle] = useState('');
  const [evDesc, setEvDesc] = useState('');
  const [evSkill, setEvSkill] = useState<SkillTag>('Coding');
  const [evType, setEvType] = useState<CampusEvent['eventType']>('Hackathon');
  const [evDate, setEvDate] = useState('2027-02-05');
  const [evDeadline, setEvDeadline] = useState('2027-01-30');
  const [evMode, setEvMode] = useState<'Online' | 'Offline'>('Offline');
  const [evUrl, setEvUrl] = useState('#register-campus-event');
  const [evBanner, setEvBanner] = useState<string>(GENERATED_IMAGES.hackathonArena);

  // Verify filter & modal
  const [verifyFilter, setVerifyFilter] = useState<VerificationStatus | 'all'>('pending');
  const [previewProof, setPreviewProof] = useState<TalentProof | null>(null);

  // Users role filter
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | 'student' | 'club_head' | 'admin'>('all');

  const students = users.filter((u) => u.role === 'student');
  const clubHeads = users.filter((u) => u.role === 'club_head');
  const pendingProofs = proofs.filter((p) => p.status === 'pending');

  const toggleClubFormTag = (tag: SkillTag) => {
    setClubTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleClubSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clubName.trim() || !clubDesc.trim() || !clubHeadName.trim()) {
      pushToast('error', 'Please fill in club name, description, and club head name.');
      return;
    }
    if (clubTags.length === 0) {
      pushToast('error', 'Select at least one skill tag for this club.');
      return;
    }
    saveClub(
      {
        name: clubName.trim(),
        category: clubCategory,
        description: clubDesc.trim(),
        longDescription: clubDesc.trim(),
        tags: clubTags,
        headName: clubHeadName.trim(),
        headEmail: clubHeadEmail.trim() || 'head@campus.edu',
        coverImage: clubCover,
        meetingSchedule: 'Thu · 5:30 PM – 7:30 PM',
        location: 'Student Activities Center',
      },
      editClubId || undefined
    );
    setEditClubId(null);
    setClubName('');
    setClubDesc('');
    setClubHeadName('');
    setClubHeadEmail('');
    setClubTags(['Coding', 'Leadership']);
  };

  const handlePositionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!posTitle.trim() || !posDesc.trim()) {
      pushToast('error', 'Please enter position title and description.');
      return;
    }
    savePosition(posClubId, posTitle.trim(), posDesc.trim(), posStatus, editPosId || undefined);
    setEditPosId(null);
    setPosTitle('');
    setPosDesc('');
    setPosStatus('open');
  };

  const handleEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim() || !evDesc.trim()) {
      pushToast('error', 'Please enter event title and description.');
      return;
    }
    saveEvent(
      {
        title: evTitle.trim(),
        description: evDesc.trim(),
        skillTag: evSkill,
        eventType: evType,
        date: evDate,
        deadline: evDeadline,
        mode: evMode,
        location: evMode === 'Online' ? 'Virtual Event Room' : 'Main Campus Auditorium',
        registrationUrl: evUrl.trim() || '#register-event',
        bannerImage: evBanner,
        organizer: 'Office of Student Affairs',
      },
      editEventId || undefined
    );
    setEditEventId(null);
    setEvTitle('');
    setEvDesc('');
  };

  if (section === 'overview') {
    return (
      <div className="space-y-8">
        <div>
          <p className="font-nav text-xs text-[#fbcfe8]">Campus Administration</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Platform Overview
          </h1>
          <p className="mt-1.5 text-sm text-white/70">
            Manage clubs, open roles, campus events, and verify student talent credentials.
          </p>
        </div>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          <StatCard
            label="Total Students"
            value={students.length}
            detail="Active talent portfolios"
            icon={<Users className="w-5 h-5" />}
            accent="teal"
            onClick={() => navigate('admin_users')}
          />
          <StatCard
            label="Total Clubs"
            value={clubs.length}
            detail="Registered campus clubs"
            icon={<Building2 className="w-5 h-5" />}
            accent="blue"
            onClick={() => navigate('admin_clubs')}
          />
          <StatCard
            label="Total Club Heads"
            value={clubHeads.length}
            detail="Authorized reviewers"
            icon={<UserCheck className="w-5 h-5" />}
            accent="emerald"
            onClick={() => navigate('admin_users')}
          />
          <StatCard
            label="Pending Verifications"
            value={pendingProofs.length}
            detail="Awaiting admin review"
            icon={<CheckSquare className="w-5 h-5" />}
            accent="pink"
            onClick={() => navigate('admin_verify')}
          />
          <StatCard
            label="Total Events"
            value={events.length}
            detail="Published opportunities"
            icon={<Calendar className="w-5 h-5" />}
            accent="teal"
            onClick={() => navigate('admin_events')}
          />
        </section>

        {/* Immediate Verification Queue Preview */}
        <section className="cc-glass rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                Pending Certificate Verifications ({pendingProofs.length})
              </h2>
              <p className="text-xs text-white/65 mt-0.5">
                Verifying a certificate immediately adds +2 points to matching club recommendations.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('admin_verify')}
              className="px-4 py-2 rounded-xl text-xs font-nav font-semibold text-white cc-active-gradient cursor-pointer"
            >
              Open Full Queue
            </button>
          </div>

          {pendingProofs.length === 0 ? (
            <p className="text-sm text-emerald-300 py-4">
              All submitted student proofs have been reviewed.
            </p>
          ) : (
            <div className="divide-y divide-white/10">
              {pendingProofs.slice(0, 4).map((proof) => {
                const owner = users.find((u) => u.id === proof.userId);
                return (
                  <div
                    key={proof.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-display text-sm font-bold text-white">{proof.title}</p>
                      <p className="text-xs text-white/60 font-nav">
                        {owner?.name || 'Student'} · {proof.skillTag} · {proof.type} · Uploaded{' '}
                        {proof.uploadedAt}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => verifyProof(proof.id, 'verified')}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-nav font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors cursor-pointer"
                      >
                        Verify
                      </button>
                      <button
                        type="button"
                        onClick={() => verifyProof(proof.id, 'rejected')}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-nav font-semibold text-rose-200 bg-rose-500/20 hover:bg-rose-500/35 transition-colors cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    );
  }

  if (section === 'clubs') {
    return (
      <div className="space-y-7">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Manage Clubs</h1>
          <p className="mt-1 text-sm text-white/70">
            Add new student organizations, update required skills, or edit existing club details.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleClubSubmit}
            className="xl:col-span-5 cc-glass rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-white">
                {editClubId ? 'Edit Club' : 'Add New Club'}
              </h2>
              {editClubId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditClubId(null);
                    setClubName('');
                    setClubDesc('');
                    setClubHeadName('');
                    setClubHeadEmail('');
                  }}
                  className="text-xs text-[#fbcfe8] hover:text-white cursor-pointer"
                >
                  Cancel edit
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-nav text-white/70 mb-1">Club name</label>
              <input
                type="text"
                value={clubName}
                onChange={(e) => setClubName(e.target.value)}
                placeholder="e.g. Debate & Oratory Society"
                className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-3.5 py-2 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-nav text-white/70 mb-1">Category</label>
                <select
                  value={clubCategory}
                  onChange={(e) => setClubCategory(e.target.value as ClubCategory)}
                  className="w-full rounded-xl bg-[#071a17] border border-white/12 px-3 py-2 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
                >
                  {CLUB_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-nav text-white/70 mb-1">Cover image</label>
                <select
                  value={clubCover}
                  onChange={(e) => setClubCover(e.target.value)}
                  className="w-full rounded-xl bg-[#071a17] border border-white/12 px-3 py-2 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
                >
                  {IMAGE_PRESETS.map((p) => (
                    <option key={p.label} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-nav text-white/70 mb-1">Description</label>
              <textarea
                rows={3}
                value={clubDesc}
                onChange={(e) => setClubDesc(e.target.value)}
                placeholder="Describe club focus, workshops, and student activities..."
                className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-3.5 py-2 text-sm text-white focus:border-[#0b8a78] focus:outline-none resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-nav text-white/70 mb-1">Club head</label>
                <input
                  type="text"
                  value={clubHeadName}
                  onChange={(e) => setClubHeadName(e.target.value)}
                  placeholder="Head full name"
                  className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-3.5 py-2 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-nav text-white/70 mb-1">Head email</label>
                <input
                  type="email"
                  value={clubHeadEmail}
                  onChange={(e) => setClubHeadEmail(e.target.value)}
                  placeholder="head@campus.edu"
                  className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-3.5 py-2 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-nav text-white/70 mb-2">Skill tags</span>
              <div className="flex flex-wrap gap-1.5">
                {ALL_SKILLS.map((tag) => {
                  const active = clubTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleClubFormTag(tag)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-nav font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0b8a78] text-white'
                          : 'bg-white/[0.05] text-white/65 hover:text-white'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl text-sm font-nav font-semibold text-white cc-active-gradient hover:brightness-110 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{editClubId ? 'Save Club Updates' : 'Add Club'}</span>
            </button>
          </form>

          <div className="xl:col-span-7 cc-glass rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-white">
              Registered Clubs ({clubs.length})
            </h2>
            <div className="divide-y divide-white/10">
              {clubs.map((club) => (
                <div
                  key={club.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-display text-base font-bold text-white">{club.name}</p>
                    <p className="text-xs text-white/60 font-nav">
                      {club.category} · Head: {club.headName} · Skills: {club.tags.join(', ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditClubId(club.id);
                        setClubName(club.name);
                        setClubCategory(club.category);
                        setClubDesc(club.description);
                        setClubTags(club.tags);
                        setClubHeadName(club.headName);
                        setClubHeadEmail(club.headEmail);
                        if (club.coverImage) setClubCover(club.coverImage);
                      }}
                      className="p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
                      aria-label={`Edit ${club.name}`}
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteClub(club.id)}
                      className="p-2 rounded-lg text-white/55 hover:text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                      aria-label={`Delete ${club.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (section === 'positions') {
    return (
      <div className="space-y-7">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Manage Club Positions</h1>
          <p className="mt-1 text-sm text-white/70">
            Create open roles or toggle positions between Open and Filled across all clubs.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handlePositionSubmit}
            className="xl:col-span-5 cc-glass rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-white">
              {editPosId ? 'Edit Position' : 'Add Club Position'}
            </h2>
            <div>
              <label className="block text-xs font-nav text-white/70 mb-1">Select club</label>
              <select
                value={posClubId}
                onChange={(e) => setPosClubId(e.target.value)}
                className="w-full rounded-xl bg-[#071a17] border border-white/12 px-3.5 py-2 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
              >
                {clubs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-nav text-white/70 mb-1">Position title</label>
              <input
                type="text"
                value={posTitle}
                onChange={(e) => setPosTitle(e.target.value)}
                placeholder="e.g. Choreography Assistant"
                className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-3.5 py-2 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-nav text-white/70 mb-1">
                Position description
              </label>
              <textarea
                rows={3}
                value={posDesc}
                onChange={(e) => setPosDesc(e.target.value)}
                placeholder="Responsibilities and expected weekly commitment..."
                className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-3.5 py-2 text-sm text-white focus:border-[#0b8a78] focus:outline-none resize-none"
              />
            </div>
            <div>
              <label className="block text-xs font-nav text-white/70 mb-1">Status</label>
              <select
                value={posStatus}
                onChange={(e) => setPosStatus(e.target.value as PositionStatus)}
                className="w-full rounded-xl bg-[#071a17] border border-white/12 px-3.5 py-2 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
              >
                <option value="open">Open</option>
                <option value="filled">Filled</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl text-sm font-nav font-semibold text-white cc-active-gradient hover:brightness-110 cursor-pointer"
            >
              {editPosId ? 'Update Position' : 'Add Position'}
            </button>
          </form>

          <div className="xl:col-span-7 cc-glass rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-white">
              All Club Positions ({positions.length})
            </h2>
            <div className="divide-y divide-white/10">
              {positions.map((pos) => {
                const club = clubs.find((c) => c.id === pos.clubId);
                return (
                  <div
                    key={pos.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-white">
                        {pos.title}{' '}
                        <span className="font-nav font-normal text-xs text-white/55">
                          · {club?.name || 'Club'}
                        </span>
                      </p>
                      <p className="text-xs text-white/65 mt-0.5">{pos.description}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          savePosition(
                            pos.clubId,
                            pos.title,
                            pos.description,
                            pos.status === 'open' ? 'filled' : 'open',
                            pos.id
                          )
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-nav font-semibold cursor-pointer ${
                          pos.status === 'open'
                            ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30'
                            : 'bg-white/8 text-white/60 border border-white/12'
                        }`}
                      >
                        {pos.status === 'open' ? 'Open' : 'Filled'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditPosId(pos.id);
                          setPosClubId(pos.clubId);
                          setPosTitle(pos.title);
                          setPosDesc(pos.description);
                          setPosStatus(pos.status);
                        }}
                        aria-label={`Edit ${pos.title}`}
                        className="p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePosition(pos.id)}
                        aria-label={`Delete ${pos.title}`}
                        className="p-2 rounded-lg text-white/55 hover:text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (section === 'events') {
    return (
      <div className="space-y-7">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Manage Events</h1>
          <p className="mt-1 text-sm text-white/70">
            Publish verified campus competitions, workshops, and hackathons directly to matching
            students.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleEventSubmit}
            className="xl:col-span-5 cc-glass rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-white">
              {editEventId ? 'Edit Event' : 'Add Opportunity / Event'}
            </h2>
            <div>
              <label className="block text-xs font-nav text-white/70 mb-1">Event title</label>
              <input
                type="text"
                value={evTitle}
                onChange={(e) => setEvTitle(e.target.value)}
                placeholder="e.g. Spring Design Sprint"
                className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-3.5 py-2 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-nav text-white/70 mb-1">Description</label>
              <textarea
                rows={3}
                value={evDesc}
                onChange={(e) => setEvDesc(e.target.value)}
                placeholder="Format, eligibility, and prizes..."
                className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-3.5 py-2 text-sm text-white focus:border-[#0b8a78] focus:outline-none resize-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-nav text-white/70 mb-1">Skill tag</label>
                <select
                  value={evSkill}
                  onChange={(e) => setEvSkill(e.target.value as SkillTag)}
                  className="w-full rounded-xl bg-[#071a17] border border-white/12 px-3 py-2 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
                >
                  {ALL_SKILLS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-nav text-white/70 mb-1">Event type</label>
                <select
                  value={evType}
                  onChange={(e) => setEvType(e.target.value as CampusEvent['eventType'])}
                  className="w-full rounded-xl bg-[#071a17] border border-white/12 px-3 py-2 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
                >
                  <option value="Hackathon">Hackathon</option>
                  <option value="Competition">Competition</option>
                  <option value="Workshop">Workshop</option>
                  <option value="Cultural Event">Cultural Event</option>
                  <option value="Technical Event">Technical Event</option>
                  <option value="Online Webinar">Online Webinar</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-nav text-white/70 mb-1">Event date</label>
                <input
                  type="date"
                  value={evDate}
                  onChange={(e) => setEvDate(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-3 py-2 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-nav text-white/70 mb-1">
                  Registration deadline
                </label>
                <input
                  type="date"
                  value={evDeadline}
                  onChange={(e) => setEvDeadline(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-3 py-2 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-nav text-white/70 mb-1">Mode</label>
                <select
                  value={evMode}
                  onChange={(e) => setEvMode(e.target.value as 'Online' | 'Offline')}
                  className="w-full rounded-xl bg-[#071a17] border border-white/12 px-3 py-2 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
                >
                  <option value="Offline">Offline</option>
                  <option value="Online">Online</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-nav text-white/70 mb-1">Banner image</label>
                <select
                  value={evBanner}
                  onChange={(e) => setEvBanner(e.target.value)}
                  className="w-full rounded-xl bg-[#071a17] border border-white/12 px-3 py-2 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
                >
                  {IMAGE_PRESETS.map((p) => (
                    <option key={p.label} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-nav text-white/70 mb-1">Registration URL</label>
              <input
                type="text"
                value={evUrl}
                onChange={(e) => setEvUrl(e.target.value)}
                className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-3.5 py-2 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl text-sm font-nav font-semibold text-white cc-active-gradient hover:brightness-110 cursor-pointer"
            >
              {editEventId ? 'Save Event Changes' : 'Publish Event'}
            </button>
          </form>

          <div className="xl:col-span-7 cc-glass rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-white">
              Published Opportunities ({events.length})
            </h2>
            <div className="divide-y divide-white/10">
              {events.map((ev) => (
                <div
                  key={ev.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-display text-base font-bold text-white">{ev.title}</p>
                    <p className="text-xs text-white/60 font-nav tabular-nums">
                      {ev.eventType} · {ev.skillTag} · {ev.mode} · Event: {ev.date} · Deadline:{' '}
                      {ev.deadline}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditEventId(ev.id);
                        setEvTitle(ev.title);
                        setEvDesc(ev.description);
                        setEvSkill(ev.skillTag);
                        setEvType(ev.eventType);
                        setEvDate(ev.date);
                        setEvDeadline(ev.deadline);
                        setEvMode(ev.mode);
                        setEvUrl(ev.registrationUrl);
                        if (ev.bannerImage) setEvBanner(ev.bannerImage);
                      }}
                      aria-label={`Edit ${ev.title}`}
                      className="p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteEvent(ev.id)}
                      aria-label={`Delete ${ev.title}`}
                      className="p-2 rounded-lg text-white/55 hover:text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (section === 'verify') {
    const filteredProofs = proofs.filter((p) =>
      verifyFilter === 'all' ? true : p.status === verifyFilter
    );

    return (
      <div className="space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-white">Certificate Verification</h1>
            <p className="mt-1 text-sm text-white/70">
              Review student certificates, performance videos, and voice recordings. Verified proofs
              automatically unlock +2 recommendation points.
            </p>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-white/[0.05] border border-white/10 self-start">
            {(['pending', 'verified', 'rejected', 'all'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setVerifyFilter(status)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-nav font-semibold capitalize transition-all cursor-pointer ${
                  verifyFilter === status
                    ? 'cc-active-gradient text-white shadow'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {filteredProofs.length === 0 ? (
          <div className="cc-glass rounded-2xl p-12 text-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
            <h2 className="mt-3 font-display text-xl font-bold text-white">
              No {verifyFilter === 'all' ? '' : verifyFilter} submissions found
            </h2>
            <p className="mt-1 text-sm text-white/65">
              Switch filters above to inspect verified or rejected talent credentials.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredProofs.map((proof) => {
              const owner = users.find((u) => u.id === proof.userId);
              return (
                <article
                  key={proof.id}
                  className="cc-glass rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs font-nav">
                      <span className="text-white/60 capitalize">
                        {proof.type} · {proof.skillTag} · {proof.uploadedAt}
                      </span>
                      <span
                        className={`font-semibold capitalize ${
                          proof.status === 'verified'
                            ? 'text-emerald-300'
                            : proof.status === 'rejected'
                              ? 'text-rose-300'
                              : 'text-amber-300'
                        }`}
                      >
                        {proof.status}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-lg font-bold text-white">
                      {proof.title}
                    </h3>
                    <p className="mt-1 text-xs text-white/75">
                      Student: <strong className="text-white">{owner?.name || 'Unknown'}</strong> (
                      {owner?.department})
                    </p>
                    {proof.organization && (
                      <p className="mt-1 text-xs text-white/60">
                        Organization: {proof.organization}
                      </p>
                    )}
                    <p className="mt-2 text-xs text-white/50 font-nav truncate">
                      File: {proof.fileName}
                    </p>
                  </div>

                  <div className="pt-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewProof(proof)}
                      className="px-3.5 py-2 rounded-xl text-xs font-nav font-semibold text-white bg-white/10 hover:bg-white/20 cursor-pointer"
                    >
                      View Document
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => verifyProof(proof.id, 'verified')}
                        disabled={proof.status === 'verified'}
                        className="px-3.5 py-2 rounded-xl text-xs font-nav font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Verify</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => verifyProof(proof.id, 'rejected')}
                        disabled={proof.status === 'rejected'}
                        className="px-3.5 py-2 rounded-xl text-xs font-nav font-semibold text-rose-200 bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/25 disabled:opacity-45 cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Document Preview Modal */}
        {previewProof && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <div className="cc-glass-strong rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl animate-page-in">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-nav text-[#fbcfe8] capitalize">
                    Admin Verification Preview · {previewProof.skillTag}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-white">
                    {previewProof.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewProof(null)}
                  aria-label="Close document preview"
                  className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#041411] p-4 flex flex-col items-center justify-center min-h-[220px]">
                {previewProof.fileUrl && !previewProof.fileMime?.includes('pdf') ? (
                  <img
                    src={previewProof.fileUrl}
                    alt={previewProof.title}
                    referrerPolicy="no-referrer"
                    className="w-full max-h-72 object-cover rounded-xl"
                  />
                ) : (
                  <div className="text-center py-6 space-y-2">
                    {previewProof.type === 'audio' ? (
                      <Mic className="w-10 h-10 text-sky-300 mx-auto" />
                    ) : previewProof.type === 'video' ? (
                      <Film className="w-10 h-10 text-[#fbcfe8] mx-auto" />
                    ) : (
                      <FileCheck2 className="w-10 h-10 text-[#2dd4bf] mx-auto" />
                    )}
                    <p className="text-sm font-semibold text-white">{previewProof.fileName}</p>
                    <p className="text-xs text-white/60">
                      {previewProof.organization || previewProof.description}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    verifyProof(previewProof.id, 'rejected');
                    setPreviewProof(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-nav font-semibold text-rose-200 bg-rose-500/20 hover:bg-rose-500/35 cursor-pointer"
                >
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() => {
                    verifyProof(previewProof.id, 'verified');
                    setPreviewProof(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-nav font-semibold text-white bg-emerald-600 hover:bg-emerald-500 cursor-pointer"
                >
                  Approve &amp; Verify
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Manage Users Table
  const filteredUsers = users.filter((u) =>
    userRoleFilter === 'all' ? true : u.role === userRoleFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Manage Platform Users</h1>
          <p className="mt-1 text-sm text-white/70">
            Directory of registered students, club heads, and campus administrators.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-white/[0.05] border border-white/10 self-start">
          {(['all', 'student', 'club_head', 'admin'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setUserRoleFilter(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-nav font-semibold capitalize transition-all cursor-pointer ${
                userRoleFilter === r
                  ? 'cc-active-gradient text-white'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              {r.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="cc-glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-xs font-nav text-white/55">
                <th className="py-3.5 px-5 font-medium">Name</th>
                <th className="py-3.5 px-5 font-medium">Role</th>
                <th className="py-3.5 px-5 font-medium">Department</th>
                <th className="py-3.5 px-5 font-medium text-right">Skills</th>
                <th className="py-3.5 px-5 font-medium text-right">Verified Proofs</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8 text-sm">
              {filteredUsers.map((u) => {
                const vCount = proofs.filter(
                  (p) => p.userId === u.id && p.status === 'verified'
                ).length;
                return (
                  <tr key={u.id} className="hover:bg-white/[0.03] transition-colors">
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-white">{u.name}</p>
                      <p className="text-xs text-white/55">{u.email}</p>
                    </td>
                    <td className="py-3.5 px-5 text-xs font-nav capitalize text-[#fbcfe8]">
                      {u.role.replace('_', ' ')}
                    </td>
                    <td className="py-3.5 px-5 text-xs text-white/75">
                      {u.department || 'Campus Operations'}
                      {u.year ? ` · ${u.year}` : ''}
                    </td>
                    <td className="py-3.5 px-5 text-right tabular-nums text-white/80">
                      {u.skills.length}
                    </td>
                    <td className="py-3.5 px-5 text-right tabular-nums text-emerald-300 font-semibold">
                      {vCount}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
