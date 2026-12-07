import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { AtmosphericBackground } from '../components/AtmosphericBackground';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../context/AppContext';
import { backendApi } from '../services/api';
import { UserRole } from '../types';

export function AuthPage() {
  const { navigate, loginWithEmail, signupUser, loginAsDemo } = useApp();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Login state
  const [loginEmail, setLoginEmail] = useState('aarav.mehta@campus.edu');
  const [loginPassword, setLoginPassword] = useState('campus2026');
  const [rememberMe, setRememberMe] = useState(true);

  // Signup state
  const [fullName, setFullName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [year, setYear] = useState('2nd Year');
  const [department, setDepartment] = useState('Computer Science & Engineering');
  const [college, setCollege] = useState('Pacific Institute of Technology');

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!loginEmail.trim() || !loginEmail.includes('@')) {
      setError('Please enter a valid campus email address.');
      return;
    }
    if (loginPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    const res = await loginWithEmail(loginEmail, loginPassword, rememberMe);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Sign-in failed.');
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!signupEmail.trim() || !signupEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (signupPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (signupPassword !== confirmPassword) {
      setError('Password and confirm password do not match.');
      return;
    }
    if (role === 'student' && (!department.trim() || !college.trim())) {
      setError('Please fill in your department and college name.');
      return;
    }

    setSubmitting(true);
    const res = await signupUser({
      name: fullName,
      email: signupEmail,
      password: signupPassword,
      role,
      year: role === 'student' ? year : undefined,
      department,
      college,
    });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Could not create account.');
    }
  };

  const handleForgotPassword = async () => {
    setError(null);
    if (loginEmail.trim() && loginEmail.includes('@')) {
      const res = await backendApi.forgotPassword(loginEmail.trim());
      if (res.ok && res.data?.message) {
        setNotice(res.data.message);
        return;
      }
    }
    setNotice(
      'Enter your campus email above to dispatch a password reset alert, or use any Demo Account button below for instant sign-in.'
    );
  };

  return (
    <div className="min-h-screen cc-auth-bg text-white relative overflow-x-hidden flex flex-col">
      <AtmosphericBackground intensity="hero" />

      <div className="relative z-20 max-w-[1200px] w-full mx-auto px-6 pt-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="inline-flex items-center gap-2 text-sm font-nav text-white/75 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>
        <BrandLogo size={32} />
      </div>

      <main className="relative z-10 flex-1 flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-[1040px] grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left column: Welcome & Instant Demo Accounts */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div>
              <p className="font-nav text-xs font-semibold text-[#fbcfe8]">
                Campus Talent &amp; Club Portal
              </p>
              <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
                {mode === 'login'
                  ? 'Welcome back to Club Connect'
                  : 'Create your campus talent profile'}
              </h1>
              <p className="mt-3 text-sm text-white/70 leading-relaxed">
                Sign in with your campus account or launch any of the pre-populated demo roles below
                to test student matching, club head shortlisting, and admin certificate
                verification.
              </p>
            </div>

            <div className="cc-glass rounded-2xl p-5 space-y-3">
              <p className="font-nav text-xs font-semibold text-white/80">
                Instant Demo Account Access
              </p>
              <button
                type="button"
                onClick={() => loginAsDemo('student', 'stu-1')}
                className="w-full flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.04] hover:bg-[#0b8a78]/25 border border-white/10 hover:border-[#0b8a78]/50 transition-all text-left cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#0b8a78] to-[#0284c7] flex items-center justify-center font-display text-xs font-bold shrink-0">
                    AM
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">
                      Aarav Mehta · Student
                    </p>
                    <p className="text-xs text-white/60 truncate">aarav.mehta@campus.edu</p>
                  </div>
                </div>
                <span className="text-xs font-nav font-semibold text-[#2dd4bf] shrink-0">
                  Enter
                </span>
              </button>

              <button
                type="button"
                onClick={() => loginAsDemo('club_head', 'head-dance')}
                className="w-full flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.04] hover:bg-[#fbcfe8]/15 border border-white/10 hover:border-[#fbcfe8]/40 transition-all text-left cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#0b8a78] to-[#be185d] flex items-center justify-center font-display text-xs font-bold shrink-0">
                    RD
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">
                      Riya Deshmukh · Dance Club Head
                    </p>
                    <p className="text-xs text-white/60 truncate">riya.dance@campus.edu</p>
                  </div>
                </div>
                <span className="text-xs font-nav font-semibold text-[#fbcfe8] shrink-0">
                  Enter
                </span>
              </button>

              <button
                type="button"
                onClick={() => loginAsDemo('club_head', 'head-coding')}
                className="w-full flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.04] hover:bg-[#0284c7]/20 border border-white/10 hover:border-sky-400/40 transition-all text-left cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#0284c7] to-[#044e3b] flex items-center justify-center font-display text-xs font-bold shrink-0">
                    KM
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">
                      Karan Malhotra · Coding Club Head
                    </p>
                    <p className="text-xs text-white/60 truncate">karan.code@campus.edu</p>
                  </div>
                </div>
                <span className="text-xs font-nav font-semibold text-sky-300 shrink-0">
                  Enter
                </span>
              </button>

              <button
                type="button"
                onClick={() => loginAsDemo('admin', 'admin-1')}
                className="w-full flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/10 hover:border-white/30 transition-all text-left cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#044e3b] to-[#0284c7] flex items-center justify-center font-display text-xs font-bold shrink-0">
                    VK
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">
                      Dr. Vikram Kulkarni · Admin
                    </p>
                    <p className="text-xs text-white/60 truncate">admin@campus.edu</p>
                  </div>
                </div>
                <span className="text-xs font-nav font-semibold text-white/85 shrink-0">
                  Enter
                </span>
              </button>
            </div>
          </div>

          {/* Right column: Glassmorphism Auth Card */}
          <div className="lg:col-span-7 cc-glass-strong rounded-3xl p-6 sm:p-8 shadow-2xl shadow-black/50">
            {/* Segmented Mode Toggle */}
            <div className="grid grid-cols-2 p-1 rounded-xl bg-white/[0.05] border border-white/10">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                  setNotice(null);
                }}
                className={`py-2.5 rounded-lg text-sm font-nav font-semibold transition-all cursor-pointer ${
                  mode === 'login'
                    ? 'cc-active-gradient text-white shadow'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError(null);
                  setNotice(null);
                }}
                className={`py-2.5 rounded-lg text-sm font-nav font-semibold transition-all cursor-pointer ${
                  mode === 'signup'
                    ? 'cc-active-gradient text-white shadow'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-5 rounded-xl bg-rose-500/15 border border-rose-400/30 px-4 py-3 flex items-start gap-2.5 text-sm text-rose-200"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
                <span>{error}</span>
              </div>
            )}

            {notice && (
              <div
                role="status"
                className="mt-5 rounded-xl bg-[#0b8a78]/20 border border-[#0b8a78]/40 px-4 py-3 flex items-start gap-2.5 text-sm text-emerald-100"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#2dd4bf]" />
                <span>{notice}</span>
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="mt-6 space-y-5" noValidate>
                <div>
                  <label
                    htmlFor="login-email"
                    className="block font-nav text-xs font-medium text-white/75 mb-1.5"
                  >
                    Email address
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="you@campus.edu"
                    required
                    className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#0b8a78] focus:bg-white/[0.08] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="login-password"
                      className="font-nav text-xs font-medium text-white/75"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-xs font-nav text-[#fbcfe8] hover:text-white transition-colors cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      required
                      className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-4 py-3 pr-11 text-sm text-white placeholder:text-white/40 focus:border-[#0b8a78] focus:bg-white/[0.08] focus:outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/55 hover:text-white p-1 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-sm text-white/75 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#0b8a78]"
                  />
                  <span>Remember me on this device</span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-5 rounded-xl font-nav text-sm font-semibold text-white cc-active-gradient hover:brightness-110 transition-all disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{submitting ? 'Signing in...' : 'Log In'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignupSubmit} className="mt-6 space-y-4" noValidate>
                <div>
                  <span className="block font-nav text-xs font-medium text-white/75 mb-2">
                    Select your campus role
                  </span>
                  <div className="grid grid-cols-3 gap-2.5">
                    {(
                      [
                        { id: 'student', label: 'Student', icon: Users },
                        { id: 'club_head', label: 'Club Head', icon: UserCheck },
                        { id: 'admin', label: 'Admin', icon: ShieldCheck },
                      ] as const
                    ).map((item) => {
                      const Icon = item.icon;
                      const active = role === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setRole(item.id)}
                          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-nav font-semibold transition-all cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#0b8a78]/30 border-[#2dd4bf] text-white'
                              : 'bg-white/[0.04] border-white/10 text-white/70 hover:text-white'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="signup-name"
                      className="block font-nav text-xs font-medium text-white/75 mb-1.5"
                    >
                      Full name
                    </label>
                    <input
                      id="signup-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Ananya Sharma"
                      required
                      className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-4 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-[#0b8a78] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="signup-email"
                      className="block font-nav text-xs font-medium text-white/75 mb-1.5"
                    >
                      Campus email
                    </label>
                    <input
                      id="signup-email"
                      type="email"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      placeholder="ananya@campus.edu"
                      required
                      className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-4 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-[#0b8a78] focus:outline-none"
                    />
                  </div>
                </div>

                {role === 'student' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div>
                      <label
                        htmlFor="signup-year"
                        className="block font-nav text-xs font-medium text-white/75 mb-1.5"
                      >
                        Academic year
                      </label>
                      <select
                        id="signup-year"
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        className="w-full rounded-xl bg-[#071a17] border border-white/12 px-3 py-2.5 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
                      >
                        <option>1st Year</option>
                        <option>2nd Year</option>
                        <option>3rd Year</option>
                        <option>4th Year</option>
                        <option>Graduate</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="signup-dept"
                        className="block font-nav text-xs font-medium text-white/75 mb-1.5"
                      >
                        Department
                      </label>
                      <input
                        id="signup-dept"
                        type="text"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="signup-college"
                        className="block font-nav text-xs font-medium text-white/75 mb-1.5"
                      >
                        College name
                      </label>
                      <input
                        id="signup-college"
                        type="text"
                        value={college}
                        onChange={(e) => setCollege(e.target.value)}
                        className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:border-[#0b8a78] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="signup-password"
                      className="block font-nav text-xs font-medium text-white/75 mb-1.5"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="signup-password"
                        type={showPassword ? 'text' : 'password'}
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        placeholder="Min. 6 characters"
                        required
                        className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-4 py-2.5 pr-10 text-sm text-white placeholder:text-white/40 focus:border-[#0b8a78] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/55 hover:text-white cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="signup-confirm"
                      className="block font-nav text-xs font-medium text-white/75 mb-1.5"
                    >
                      Confirm password
                    </label>
                    <div className="relative">
                      <input
                        id="signup-confirm"
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Repeat password"
                        required
                        className="w-full rounded-xl bg-white/[0.06] border border-white/12 px-4 py-2.5 pr-10 text-sm text-white placeholder:text-white/40 focus:border-[#0b8a78] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((v) => !v)}
                        aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/55 hover:text-white cursor-pointer"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full mt-2 py-3.5 px-5 rounded-xl font-nav text-sm font-semibold text-white cc-active-gradient hover:brightness-110 transition-all disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{submitting ? 'Creating account...' : 'Create Account'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
