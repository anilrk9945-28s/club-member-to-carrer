import React, { useEffect, useState } from 'react';
import { Mail, MapPin, MessageSquare, Send } from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import api, { getErrorMessage } from '../services/api';

export default function ContactPage() {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [supportEmail, setSupportEmail] = useState('support@clubconnect.campus');
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get<{ support_email?: string }>('/public/stats')
      .then((res) => {
        if (res.data.support_email) {
          setSupportEmail(res.data.support_email);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.full_name || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    setSubmitting(true);
    try {
      const res = await api.post<{
        message: string;
        email_sent?: boolean;
        email_status?: string;
        saved_to_reports?: boolean;
      }>('/contact', {
        name,
        email,
        subject,
        description,
      });
      setSubject('');
      setDescription('');
      const detail = res.data.email_sent
        ? `Email delivered to ${supportEmail}.`
        : res.data.saved_to_reports
        ? `Saved for administrators. (${res.data.email_status || 'Email pending SMTP password setup'})`
        : res.data.email_status || res.data.message;
      setStatus({ type: 'ok', text: `${res.data.message} ${detail}` });
    } catch (err) {
      setStatus({ type: 'err', text: getErrorMessage(err) });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f1117] text-white">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-32 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-5">
          <h1 className="font-heading font-bold text-3xl sm:text-4xl">
            Get in <span className="text-[#fbcfe8]">Touch</span>
          </h1>
          <p className="text-sm text-white/70 leading-relaxed">
            Questions about onboarding your college club, verifying certificates, or partnering on
            campus events? Reach out to the Club Connect team.
          </p>
          <div className="space-y-3 pt-2">
            <div className="rounded-2xl bg-[#161b26] border border-white/10 p-4 flex items-center gap-3">
              <Mail className="w-5 h-5 text-[#2DD4BF]" />
              <div>
                <div className="text-xs text-white/50">Campus Support Desk</div>
                <div className="text-sm font-medium">{supportEmail}</div>
              </div>
            </div>
            <div className="rounded-2xl bg-[#161b26] border border-white/10 p-4 flex items-center gap-3">
              <MapPin className="w-5 h-5 text-[#A78BFA]" />
              <div>
                <div className="text-xs text-white/50">Student Innovation Center</div>
                <div className="text-sm font-medium">Academic Block B, Room 204</div>
              </div>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-2xl bg-[#161b26] border border-white/10 p-6 sm:p-8 space-y-4"
        >
          <div className="flex items-center gap-2 font-heading font-bold text-xl">
            <MessageSquare className="w-5 h-5 text-[#fbcfe8]" />
            <span>Send Feedback or Inquiry</span>
          </div>

          {status && (
            <div
              className={`p-3 rounded-xl text-xs border ${
                status.type === 'ok'
                  ? 'bg-[#2DD4BF]/15 border-[#2DD4BF]/30 text-[#2DD4BF]'
                  : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
              }`}
            >
              {status.text}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-white/70 mb-1.5">Your Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm focus:outline-none focus:border-[#fbcfe8]"
              />
            </div>
            <div>
              <label className="block text-xs text-white/70 mb-1.5">Your Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm focus:outline-none focus:border-[#fbcfe8]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-white/70 mb-1.5">Subject *</label>
            <input
              type="text"
              required
              minLength={3}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Club onboarding or platform suggestion"
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm focus:outline-none focus:border-[#fbcfe8]"
            />
          </div>
          <div>
            <label className="block text-xs text-white/70 mb-1.5">Message *</label>
            <textarea
              required
              minLength={5}
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Share details with the admin team..."
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm focus:outline-none focus:border-[#fbcfe8]"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-3 rounded-xl bg-[#fbcfe8] text-[#011d17] font-nav font-bold text-sm flex items-center gap-2 hover:opacity-90 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? 'Sending...' : 'Send Message'}</span>
          </button>
        </form>
      </main>
    </div>
  );
}
