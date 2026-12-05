import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileCheck2,
  Film,
  Lock,
  Mic,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ALL_SKILLS } from '../data/mockData';
import { simulateNetworkDelay } from '../services/api';
import { SkillTag, TalentProof } from '../types';

interface StudentPortfolioPageProps {
  initialFocus?: 'profile' | 'upload';
}

export function StudentPortfolioPage({ initialFocus = 'profile' }: StudentPortfolioPageProps) {
  const {
    currentUser,
    proofs,
    updateCurrentUserProfile,
    toggleSkillTag,
    uploadProof,
    deleteProof,
    pushToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'profile' | 'upload'>(initialFocus);

  // Profile form state
  const [name, setName] = useState(currentUser?.name || '');
  const [year, setYear] = useState(currentUser?.year || '3rd Year');
  const [department, setDepartment] = useState(currentUser?.department || '');
  const [college, setCollege] = useState(currentUser?.college || '');
  const [bio, setBio] = useState(currentUser?.bio || '');

  // Certificate upload state
  const [certTitle, setCertTitle] = useState('');
  const [certOrg, setCertOrg] = useState('');
  const [certSkill, setCertSkill] = useState<SkillTag>('Coding');
  const [certFile, setCertFile] = useState<File | null>(null);
  const [certPreviewUrl, setCertPreviewUrl] = useState<string | undefined>(undefined);
  const [certBusy, setCertBusy] = useState(false);

  // Video upload state
  const [vidTitle, setVidTitle] = useState('');
  const [vidDesc, setVidDesc] = useState('');
  const [vidSkill, setVidSkill] = useState<SkillTag>('Dance');
  const [vidFile, setVidFile] = useState<File | null>(null);
  const [vidPreviewUrl, setVidPreviewUrl] = useState<string | undefined>(undefined);
  const [vidBusy, setVidBusy] = useState(false);

  // Audio upload state
  const [audTitle, setAudTitle] = useState('');
  const [audSkill, setAudSkill] = useState<SkillTag>('Singing');
  const [audFile, setAudFile] = useState<File | null>(null);
  const [audPreviewUrl, setAudPreviewUrl] = useState<string | undefined>(undefined);
  const [audBusy, setAudBusy] = useState(false);

  // Preview Modal
  const [previewProof, setPreviewProof] = useState<TalentProof | null>(null);

  const photoInputRef = useRef<HTMLInputElement | null>(null);

  if (!currentUser) return null;

  const myProofs = proofs.filter((p) => p.userId === currentUser.id);

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      pushToast('error', 'Full name cannot be empty.');
      return;
    }
    updateCurrentUserProfile({
      name: name.trim(),
      year,
      department: department.trim(),
      college: college.trim(),
      bio: bio.trim(),
    });
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      pushToast('error', 'Please select an image file for your profile photo.');
      return;
    }
    const url = URL.createObjectURL(file);
    updateCurrentUserProfile({ avatarUrl: url });
  };

  const handleCertUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certTitle.trim() || !certOrg.trim()) {
      pushToast('error', 'Please enter certificate title and issuing organization.');
      return;
    }
    if (!certFile) {
      pushToast('error', 'Please choose a PDF or image certificate file to upload.');
      return;
    }
    setCertBusy(true);
    await simulateNetworkDelay(420);
    uploadProof({
      type: 'certificate',
      title: certTitle,
      organization: certOrg,
      skillTag: certSkill,
      fileName: certFile.name,
      fileUrl: certPreviewUrl,
      fileMime: certFile.type,
    });
    setCertTitle('');
    setCertOrg('');
    setCertFile(null);
    setCertPreviewUrl(undefined);
    setCertBusy(false);
  };

  const handleVideoUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vidTitle.trim()) {
      pushToast('error', 'Please enter a title for your talent video.');
      return;
    }
    if (!vidFile) {
      pushToast('error', 'Please select an MP4/video file to upload.');
      return;
    }
    setVidBusy(true);
    await simulateNetworkDelay(480);
    uploadProof({
      type: 'video',
      title: vidTitle,
      description: vidDesc,
      skillTag: vidSkill,
      fileName: vidFile.name,
      fileUrl: vidPreviewUrl,
      fileMime: vidFile.type,
    });
    setVidTitle('');
    setVidDesc('');
    setVidFile(null);
    setVidPreviewUrl(undefined);
    setVidBusy(false);
  };

  const handleAudioUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!audTitle.trim()) {
      pushToast('error', 'Please enter a title for your voice recording.');
      return;
    }
    if (!audFile) {
      pushToast('error', 'Please select an audio file (MP3, WAV, M4A) to upload.');
      return;
    }
    setAudBusy(true);
    await simulateNetworkDelay(420);
    uploadProof({
      type: 'audio',
      title: audTitle,
      skillTag: audSkill,
      fileName: audFile.name,
      fileUrl: audPreviewUrl,
      fileMime: audFile.type,
    });
    setAudTitle('');
    setAudFile(null);
    setAudPreviewUrl(undefined);
    setAudBusy(false);
  };

  const renderStatusBadge = (status: TalentProof['status']) => {
    if (status === 'verified') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-nav font-semibold text-emerald-300">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Verified
        </span>
      );
    }
    if (status === 'rejected') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-nav font-semibold text-rose-300">
          <AlertCircle className="w-3.5 h-3.5" />
          Rejected
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-nav font-semibold text-amber-300">
        <Clock className="w-3.5 h-3.5" />
        Pending
      </span>
    );
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            My Talent Portfolio
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-white/70">
            Manage your skills and upload private certificates, performance videos, and voice
            recordings.
          </p>
        </div>

        {/* Clean Segmented Switch */}
        <div className="inline-flex p-1 rounded-xl bg-white/[0.05] border border-white/10 self-start">
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-2 rounded-lg text-xs font-nav font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'profile'
                ? 'cc-active-gradient text-white shadow'
                : 'text-white/70 hover:text-white'
            }`}
          >
            Profile &amp; Skills
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`px-4 py-2 rounded-lg text-xs font-nav font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'upload'
                ? 'cc-active-gradient text-white shadow'
                : 'text-white/70 hover:text-white'
            }`}
          >
            Upload Proof ({myProofs.length})
          </button>
        </div>
      </section>

      {/* Privacy Rule Notice */}
      <section className="cc-blue-surface rounded-2xl px-5 py-4 flex items-start gap-3.5">
        <Lock className="w-5 h-5 text-sky-300 shrink-0 mt-0.5" />
        <div className="text-sm text-white/85">
          <p className="font-semibold text-white">Private Talent Proof Storage Policy</p>
          <p className="mt-0.5 text-xs sm:text-sm text-white/75 leading-relaxed">
            Your certificates, videos, and audio files are strictly private. Only Campus Admin (for
            verification) and the relevant Club Head matching that skill tag can inspect them. Other
            students never have access.
          </p>
        </div>
      </section>

      {activeTab === 'profile' ? (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Student Profile Details Form */}
          <form
            onSubmit={handleProfileSave}
            className="lg:col-span-7 cc-glass rounded-2xl p-6 space-y-5"
          >
            <div className="flex items-center gap-4">
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-2xl object-cover border border-white/15"
                />
              ) : (
                <div
                  className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${currentUser.avatarAccent} flex items-center justify-center font-display text-xl font-bold text-white`}
                >
                  {currentUser.avatarInitials}
                </div>
              )}
              <div>
                <h2 className="font-display text-lg font-bold text-white">{currentUser.name}</h2>
                <p className="text-xs text-white/60">{currentUser.email}</p>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="mt-2 text-xs font-nav font-semibold text-[#fbcfe8] hover:text-white cursor-pointer"
                >
                  Change profile photo
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-nav text-white/70 mb-1.5">Full name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-nav text-white/70 mb-1.5">Academic year</label>
                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full rounded-xl bg-[#071a17] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
                >
                  <option>1st Year</option>
                  <option>2nd Year</option>
                  <option>3rd Year</option>
                  <option>4th Year</option>
                  <option>Graduate</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-nav text-white/70 mb-1.5">Department</label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-nav text-white/70 mb-1.5">College name</label>
                <input
                  type="text"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-nav text-white/70 mb-1.5">Short bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:border-[#0b8a78] focus:outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-sm font-nav font-semibold text-white cc-active-gradient hover:brightness-110 transition-all cursor-pointer"
            >
              Save Profile Changes
            </button>
          </form>

          {/* Selectable Skills & Interests */}
          <div className="lg:col-span-5 cc-glass rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Interests &amp; Skill Tags
              </h2>
              <p className="mt-1 text-xs text-white/65 leading-relaxed">
                Click any skill below to add or remove it. Your club recommendation scores and event
                priorities recalculate immediately.
              </p>

              <div className="mt-5 flex flex-wrap gap-2.5">
                {ALL_SKILLS.map((skill) => {
                  const selected = currentUser.skills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkillTag(skill)}
                      aria-pressed={selected}
                      className={`px-3.5 py-2 rounded-xl text-xs font-nav font-semibold border transition-all cursor-pointer whitespace-nowrap ${
                        selected
                          ? 'cc-active-gradient border-transparent text-white shadow'
                          : 'bg-white/[0.04] border-white/12 text-white/70 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {selected ? `✓ ${skill}` : `+ ${skill}`}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-between text-xs font-nav">
              <span className="text-white/65 tabular-nums">
                {currentUser.skills.length} of {ALL_SKILLS.length} skills active
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('upload')}
                className="text-[#fbcfe8] hover:text-white font-semibold cursor-pointer"
              >
                Upload matching proofs →
              </button>
            </div>
          </div>
        </section>
      ) : (
        /* Three Separate Talent Proof Upload Cards */
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* CARD 1: Certificates */}
          <form onSubmit={handleCertUpload} className="cc-glass rounded-2xl p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#0b8a78]/25 border border-[#0b8a78]/40 flex items-center justify-center text-[#2dd4bf]">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-white">Certificates</h2>
                  <p className="text-xs text-white/60">Image or PDF credential</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-nav text-white/70 mb-1">Certificate title</label>
                <input
                  type="text"
                  value={certTitle}
                  onChange={(e) => setCertTitle(e.target.value)}
                  placeholder="e.g. Regional Hackathon Finalist"
                  className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-3.5 py-2 text-sm text-white placeholder:text-white/40 focus:border-[#0b8a78] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-nav text-white/70 mb-1">
                  Issuing organization
                </label>
                <input
                  type="text"
                  value={certOrg}
                  onChange={(e) => setCertOrg(e.target.value)}
                  placeholder="e.g. IEEE Student Branch"
                  className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-3.5 py-2 text-sm text-white placeholder:text-white/40 focus:border-[#0b8a78] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-nav text-white/70 mb-1">Skill tag</label>
                <select
                  value={certSkill}
                  onChange={(e) => setCertSkill(e.target.value as SkillTag)}
                  className="w-full rounded-xl bg-[#071a17] border border-white/12 px-3.5 py-2 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
                >
                  {ALL_SKILLS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-nav text-white/70 mb-1">
                  Upload PDF or Image
                </label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    setCertFile(file);
                    setCertPreviewUrl(file ? URL.createObjectURL(file) : undefined);
                  }}
                  className="block w-full text-xs text-white/70 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-white/10 file:text-white hover:file:bg-[#0b8a78] cursor-pointer"
                />
                {certFile && (
                  <p className="mt-1.5 text-xs text-[#2dd4bf] truncate">Selected: {certFile.name}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={certBusy}
              className="w-full py-2.5 px-4 rounded-xl text-sm font-nav font-semibold text-white cc-active-gradient hover:brightness-110 transition-all disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>{certBusy ? 'Uploading...' : 'Upload Certificate'}</span>
            </button>
          </form>

          {/* CARD 2: Talent Video */}
          <form onSubmit={handleVideoUpload} className="cc-glass rounded-2xl p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#fbcfe8]/15 border border-[#fbcfe8]/30 flex items-center justify-center text-[#fbcfe8]">
                  <Film className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-white">Talent Video</h2>
                  <p className="text-xs text-white/60">MP4 performance or demo reel</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-nav text-white/70 mb-1">Video title</label>
                <input
                  type="text"
                  value={vidTitle}
                  onChange={(e) => setVidTitle(e.target.value)}
                  placeholder="e.g. Contemporary Choreography Clip"
                  className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-3.5 py-2 text-sm text-white placeholder:text-white/40 focus:border-[#0b8a78] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-nav text-white/70 mb-1">
                  Short description
                </label>
                <input
                  type="text"
                  value={vidDesc}
                  onChange={(e) => setVidDesc(e.target.value)}
                  placeholder="Context, venue, or your role"
                  className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-3.5 py-2 text-sm text-white placeholder:text-white/40 focus:border-[#0b8a78] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-nav text-white/70 mb-1">Skill tag</label>
                <select
                  value={vidSkill}
                  onChange={(e) => setVidSkill(e.target.value as SkillTag)}
                  className="w-full rounded-xl bg-[#071a17] border border-white/12 px-3.5 py-2 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
                >
                  {ALL_SKILLS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-nav text-white/70 mb-1">
                  Upload MP4 Video
                </label>
                <input
                  type="file"
                  accept="video/mp4,video/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    setVidFile(file);
                    setVidPreviewUrl(file ? URL.createObjectURL(file) : undefined);
                  }}
                  className="block w-full text-xs text-white/70 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-white/10 file:text-white hover:file:bg-[#0b8a78] cursor-pointer"
                />
                {vidFile && (
                  <p className="mt-1.5 text-xs text-[#fbcfe8] truncate">Selected: {vidFile.name}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={vidBusy}
              className="w-full py-2.5 px-4 rounded-xl text-sm font-nav font-semibold text-[#011411] bg-[#fbcfe8] hover:bg-white transition-all disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>{vidBusy ? 'Uploading...' : 'Upload Talent Video'}</span>
            </button>
          </form>

          {/* CARD 3: Voice Recording */}
          <form onSubmit={handleAudioUpload} className="cc-glass rounded-2xl p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/35 flex items-center justify-center text-sky-300">
                  <Mic className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-white">Voice Recording</h2>
                  <p className="text-xs text-white/60">Vocal audition or speech sample</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-nav text-white/70 mb-1">
                  Recording title
                </label>
                <input
                  type="text"
                  value={audTitle}
                  onChange={(e) => setAudTitle(e.target.value)}
                  placeholder="e.g. Unplugged Acoustic Vocal Take"
                  className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-3.5 py-2 text-sm text-white placeholder:text-white/40 focus:border-[#0b8a78] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-nav text-white/70 mb-1">Skill tag</label>
                <select
                  value={audSkill}
                  onChange={(e) => setAudSkill(e.target.value as SkillTag)}
                  className="w-full rounded-xl bg-[#071a17] border border-white/12 px-3.5 py-2 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
                >
                  {ALL_SKILLS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-nav text-white/70 mb-1">
                  Upload Audio File
                </label>
                <input
                  type="file"
                  accept="audio/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    setAudFile(file);
                    setAudPreviewUrl(file ? URL.createObjectURL(file) : undefined);
                  }}
                  className="block w-full text-xs text-white/70 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-white/10 file:text-white hover:file:bg-[#0b8a78] cursor-pointer"
                />
                {audFile && (
                  <p className="mt-1.5 text-xs text-sky-300 truncate">Selected: {audFile.name}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={audBusy}
              className="w-full py-2.5 px-4 rounded-xl text-sm font-nav font-semibold text-white bg-white/12 hover:bg-[#0284c7] border border-white/15 transition-all disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>{audBusy ? 'Uploading...' : 'Upload Recording'}</span>
            </button>
          </form>
        </section>
      )}

      {/* Uploaded Talent Proofs Gallery */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">Uploaded Talent Proofs</h2>
            <p className="text-xs text-white/65 mt-0.5">
              Verified proofs contribute +2 points each to matching club recommendation scores.
            </p>
          </div>
          <span className="text-xs font-nav text-white/60 tabular-nums">
            {myProofs.filter((p) => p.status === 'verified').length} verified ·{' '}
            {myProofs.filter((p) => p.status === 'pending').length} pending
          </span>
        </div>

        {myProofs.length === 0 ? (
          <div className="cc-glass rounded-2xl p-10 text-center">
            <p className="font-display text-lg font-bold text-white">No talent proofs uploaded yet</p>
            <p className="mt-1 text-sm text-white/65">
              Upload a certificate, video reel, or voice recording above to unlock higher club match
              percentages.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {myProofs.map((proof) => (
              <article
                key={proof.id}
                className="cc-glass rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-nav text-white/60 capitalize">
                      {proof.type} · {proof.skillTag}
                    </span>
                    {renderStatusBadge(proof.status)}
                  </div>

                  <h3 className="mt-2 font-display text-base font-bold text-white leading-snug">
                    {proof.title}
                  </h3>
                  {proof.organization && (
                    <p className="mt-1 text-xs text-white/65">Issued by {proof.organization}</p>
                  )}
                  {proof.description && (
                    <p className="mt-1 text-xs text-white/65">{proof.description}</p>
                  )}

                  <p className="mt-3 text-xs text-white/45 font-nav truncate">
                    File: {proof.fileName} · Uploaded {proof.uploadedAt}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewProof(proof)}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-nav font-semibold text-white bg-white/10 hover:bg-[#0b8a78] transition-colors cursor-pointer"
                  >
                    Preview File
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteProof(proof.id)}
                    aria-label={`Remove ${proof.title}`}
                    className="p-2 rounded-lg text-white/50 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* File Preview Modal */}
      {previewProof && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="cc-glass-strong rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl animate-page-in">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-nav text-[#fbcfe8] capitalize">
                  {previewProof.type} · {previewProof.skillTag} · {previewProof.status}
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-white">
                  {previewProof.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewProof(null)}
                aria-label="Close preview"
                className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#041411] p-4 flex flex-col items-center justify-center min-h-[220px]">
              {previewProof.fileUrl &&
              previewProof.fileMime?.startsWith('video/') &&
              previewProof.fileUrl.startsWith('blob:') ? (
                <video src={previewProof.fileUrl} controls className="w-full max-h-72 rounded-xl" />
              ) : previewProof.fileUrl &&
                previewProof.fileMime?.startsWith('audio/') &&
                previewProof.fileUrl.startsWith('blob:') ? (
                <audio src={previewProof.fileUrl} controls className="w-full" />
              ) : previewProof.fileUrl &&
                !previewProof.fileMime?.includes('pdf') ? (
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
                    {previewProof.organization || previewProof.description || 'Stored in private proof vault'}
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewProof(null)}
                className="px-4 py-2 rounded-xl text-xs font-nav font-semibold text-white bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
