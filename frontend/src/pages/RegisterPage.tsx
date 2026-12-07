import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

const DEPARTMENTS = [
  'Architecture',
  'CSE',
  'AI & Data Science',
  'ECE',
  'EEE',
  'Mechanical',
  'Civil',
  'IT',
  'Design & Media',
  'Fine & Performing Arts',
  'Business & Management',
  'Other',
];

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate'];

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    confirm_password: '',
    college: '',
    department: 'CSE',
    academic_year: '1st Year',
    phone: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (form.password !== form.confirm_password) {
      setError('Passwords do not match.');
      return;
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setLoading(true);
    try {
      await register({
        full_name: form.full_name,
        email: form.email,
        password: form.password,
        college: form.college,
        department: form.department,
        academic_year: form.academic_year,
        phone: form.phone,
      });
      navigate('/student', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not complete registration'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f1117] text-white">
      <Navbar />

      <main className="relative z-10 max-w-xl mx-auto px-4 pt-28 pb-16">
        <form onSubmit={handleSubmit} className="glass-panel rounded-3xl p-6 sm:p-8 shadow-2xl space-y-4">
          <div>
            <h1 className="font-heading font-bold text-2xl sm:text-3xl">
              Create Your Student Account
            </h1>
            <p className="text-xs sm:text-sm text-white/65 mt-1">
              Build your skill profile, upload certificates, and get matched with college clubs.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-white/75 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                placeholder="Priya Nair"
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-white/75 mb-1">College Email *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="priya@college.edu"
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-white/75 mb-1">College</label>
              <input
                type="text"
                value={form.college}
                onChange={(e) => setForm({ ...form, college: e.target.value })}
                placeholder="Your College"
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-white/75 mb-1">Department</label>
              <select
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full rounded-xl bg-[#111827] border border-white/10 px-3 py-2.5 text-sm"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-white/75 mb-1">Academic Year</label>
              <select
                value={form.academic_year}
                onChange={(e) => setForm({ ...form, academic_year: e.target.value })}
                className="w-full rounded-xl bg-[#111827] border border-white/10 px-3 py-2.5 text-sm"
              >
                {YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-white/75 mb-1">Password (min 8 chars) *</label>
              <input
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-white/75 mb-1">Confirm Password *</label>
              <input
                type="password"
                required
                minLength={8}
                value={form.confirm_password}
                onChange={(e) => setForm({ ...form, confirm_password: e.target.value })}
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#fbcfe8] text-[#011d17] font-nav font-bold text-sm flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-50"
          >
            <UserPlus className="w-4 h-4" />
            <span>{loading ? 'Creating Account...' : 'Create Student Account'}</span>
          </button>

          <p className="text-center text-xs text-white/65">
            Already have an account?{' '}
            <Link to="/login" className="text-[#fbcfe8] hover:underline font-semibold">
              Sign in here
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}
