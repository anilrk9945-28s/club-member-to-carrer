import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Sparkles, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getHomeRouteForRole } from './ProtectedRoute';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();

  const navItems = [
    { label: 'Home', to: '/' },
    { label: 'Explore Clubs', to: '/clubs' },
    { label: 'Opportunities', to: '/opportunities' },
    { label: 'History', to: '/history' },
    { label: 'About', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ];

  return (
    <header className="fixed top-0 inset-x-0 z-50 px-4 sm:px-6 lg:px-10 pt-3">
      <nav className="max-w-7xl mx-auto rounded-2xl glass-panel px-4 sm:px-6 py-3 flex items-center justify-between shadow-glass">
        <Link to="/" className="flex items-center gap-2.5 group">
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#fbcfe8] via-[#A78BFA] to-[#2DD4BF] flex items-center justify-center text-[#011d17] shadow-glowPink transition-transform group-hover:scale-105">
            <Sparkles className="w-5 h-5" />
          </span>
          <span className="font-heading font-bold text-lg tracking-tight text-white">
            Club <span className="text-[#fbcfe8]">Connect</span>
          </span>
        </Link>

        <div className="hidden lg:flex items-center gap-7 font-nav text-sm">
          {navItems.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`transition-colors ${
                  active ? 'text-[#fbcfe8] font-semibold' : 'text-white/75 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="hidden lg:flex items-center gap-3 font-nav text-sm">
          {user ? (
            <>
              <Link
                to={getHomeRouteForRole(user.role)}
                className="px-4 py-2 rounded-xl bg-[#fbcfe8] text-[#011d17] font-semibold hover:opacity-90 transition"
              >
                Dashboard
              </Link>
              <button
                onClick={logout}
                className="px-4 py-2 rounded-xl border border-white/15 text-white/80 hover:text-white hover:bg-white/5 transition"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-white/85 hover:text-white hover:bg-white/5 transition"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-xl bg-[#fbcfe8] text-[#011d17] font-semibold hover:opacity-95 shadow-glowPink transition"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="lg:hidden p-2 rounded-xl border border-white/10 text-white/80 hover:text-white"
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </nav>

      {open && (
        <div className="lg:hidden max-w-7xl mx-auto mt-2 rounded-2xl glass-panel p-4 flex flex-col gap-2 font-nav text-sm shadow-glass">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className="px-3 py-2 rounded-xl text-white/85 hover:bg-white/10"
            >
              {item.label}
            </Link>
          ))}
          <div className="border-t border-white/10 my-1 pt-2 flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  to={getHomeRouteForRole(user.role)}
                  onClick={() => setOpen(false)}
                  className="px-3 py-2 rounded-xl bg-[#fbcfe8] text-[#011d17] font-semibold text-center"
                >
                  Open Dashboard
                </Link>
                <button
                  onClick={() => {
                    setOpen(false);
                    logout();
                  }}
                  className="px-3 py-2 rounded-xl border border-white/15 text-white/80"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="px-3 py-2 rounded-xl border border-white/15 text-center text-white"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setOpen(false)}
                  className="px-3 py-2 rounded-xl bg-[#fbcfe8] text-[#011d17] font-semibold text-center"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
