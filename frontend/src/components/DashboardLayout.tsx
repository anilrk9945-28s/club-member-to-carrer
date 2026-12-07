import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  BarChart3,
  Bell,
  Bookmark,
  Briefcase,
  CheckCheck,
  Compass,
  FileText,
  Flag,
  FolderKanban,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Sparkles,
  Target,
  UserCheck,
  UserCircle,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { NotificationItem } from '../types';

interface NavLinkItem {
  label: string;
  to: string;
  icon: React.ReactNode;
}

export default function DashboardLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = async () => {
    try {
      const res = await api.get<{ notifications: NotificationItem[]; unread_count: number }>(
        '/notifications'
      );
      setNotifications(res.data.notifications);
      setUnreadCount(res.data.unread_count);
    } catch {
      // silent
    }
  };

  useEffect(() => {
    loadNotifications();
  }, [location.pathname]);

  const markRead = async (id: number) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      loadNotifications();
    } catch {
      // silent
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      loadNotifications();
    } catch {
      // silent
    }
  };

  const studentLinks: NavLinkItem[] = [
    { label: 'Overview', to: '/student', icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: 'Peer & Login Activity', to: '/student/community', icon: <Users className="w-4 h-4" /> },
    { label: 'My Profile', to: '/student/profile', icon: <UserCircle className="w-4 h-4" /> },
    { label: 'Skills', to: '/student/skills', icon: <Wrench className="w-4 h-4" /> },
    { label: 'Certificates', to: '/student/certificates', icon: <Award className="w-4 h-4" /> },
    { label: 'Recommendations', to: '/student/recommendations', icon: <Sparkles className="w-4 h-4" /> },
    { label: 'Skill Gap Analysis', to: '/student/skill-gaps', icon: <Target className="w-4 h-4" /> },
    { label: 'Explore Clubs', to: '/clubs', icon: <Compass className="w-4 h-4" /> },
    { label: 'My Applications', to: '/student/applications', icon: <FileText className="w-4 h-4" /> },
    { label: 'Opportunities', to: '/opportunities', icon: <Briefcase className="w-4 h-4" /> },
    { label: 'Saved Opportunities', to: '/student/saved', icon: <Bookmark className="w-4 h-4" /> },
    { label: 'Notifications', to: '/student/notifications', icon: <Bell className="w-4 h-4" /> },
    { label: 'Feedback & Reports', to: '/student/feedback', icon: <Flag className="w-4 h-4" /> },
  ];

  const clubHeadLinks: NavLinkItem[] = [
    { label: 'Club Overview', to: '/club-head', icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: 'Applicants & Review', to: '/club-head/applicants', icon: <UserCheck className="w-4 h-4" /> },
    { label: 'Peer & Login Activity', to: '/student/community', icon: <Users className="w-4 h-4" /> },
    { label: 'Explore Clubs', to: '/clubs', icon: <Compass className="w-4 h-4" /> },
    { label: 'Opportunities', to: '/opportunities', icon: <Briefcase className="w-4 h-4" /> },
    { label: 'Notifications', to: '/student/notifications', icon: <Bell className="w-4 h-4" /> },
    { label: 'Submit Report', to: '/student/feedback', icon: <Flag className="w-4 h-4" /> },
  ];

  const adminLinks: NavLinkItem[] = [
    { label: 'Analytics Overview', to: '/admin', icon: <BarChart3 className="w-4 h-4" /> },
    { label: 'Users', to: '/admin/users', icon: <Users className="w-4 h-4" /> },
    { label: 'Peer & Login Activity', to: '/student/community', icon: <UserCheck className="w-4 h-4" /> },
    { label: 'Clubs & Approvals', to: '/admin/clubs', icon: <FolderKanban className="w-4 h-4" /> },
    { label: 'Certificate Queue', to: '/admin/certificates', icon: <ShieldCheck className="w-4 h-4" /> },
    { label: 'Opportunities', to: '/admin/opportunities', icon: <Briefcase className="w-4 h-4" /> },
    { label: 'Reports & Audit', to: '/admin/reports', icon: <Flag className="w-4 h-4" /> },
  ];

  const links =
    user?.role === 'admin'
      ? adminLinks
      : user?.role === 'club_head'
      ? clubHeadLinks
      : studentLinks;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-4 py-5 border-b border-white/10 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#fbcfe8] via-[#A78BFA] to-[#2DD4BF] flex items-center justify-center text-[#011d17]">
            <Sparkles className="w-4 h-4" />
          </span>
          <div>
            <div className="font-heading font-bold text-base leading-tight">
              Club <span className="text-[#fbcfe8]">Connect</span>
            </div>
            <div className="text-[11px] uppercase tracking-wider text-white/50">
              {user?.role?.replace('_', ' ')}
            </div>
          </div>
        </Link>
        <button
          type="button"
          className="lg:hidden p-1.5 rounded-lg text-white/70 hover:text-white"
          onClick={() => setSidebarOpen(false)}
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {links.map((item) => {
          const active = location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-nav transition ${
                active
                  ? 'bg-[#fbcfe8] text-[#011d17] font-semibold shadow-glowPink'
                  : 'text-white/75 hover:text-white hover:bg-white/5'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-2">
        <Link
          to="/"
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-white/70 hover:text-white hover:bg-white/5"
        >
          <Home className="w-4 h-4" />
          <span>Public Home</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-rose-300 hover:bg-rose-500/10 transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-white/10 bg-[#111827]/40 backdrop-blur-xl sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-68 max-w-[80vw] bg-[#111827] border-r border-white/10 h-full">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content Area (supports normal vertical scrolling) */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0a0a0a]/80 backdrop-blur-xl px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-white/10 text-white/80 hover:text-white"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-heading font-bold text-xl sm:text-2xl truncate">{title}</h1>
              {subtitle && <p className="text-xs sm:text-sm text-white/60 truncate">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-3 relative">
            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              className="relative p-2.5 rounded-xl glass-panel hover:border-[#fbcfe8]/40 transition"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5 text-white/85" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#fbcfe8] text-[#011d17] text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            <div className="hidden sm:flex items-center gap-2.5 pl-2 border-l border-white/10">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#A78BFA] to-[#2DD4BF] text-[#011d17] font-bold text-xs flex items-center justify-center">
                {user?.full_name?.slice(0, 2).toUpperCase()}
              </div>
              <div className="text-right">
                <div className="text-xs font-semibold leading-tight">{user?.full_name}</div>
                <div className="text-[11px] text-white/50">{user?.email}</div>
              </div>
            </div>

            {notifOpen && (
              <div className="absolute right-0 top-12 w-80 sm:w-96 rounded-2xl bg-[#111827] border border-white/15 shadow-2xl p-4 z-50">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-heading font-semibold text-sm">Notifications</span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="text-xs text-[#2DD4BF] hover:underline flex items-center gap-1"
                    >
                      <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto space-y-2">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-white/50 py-4 text-center">No notifications yet.</p>
                  ) : (
                    notifications.slice(0, 8).map((n) => (
                      <div
                        key={n.id}
                        onClick={() => !n.is_read && markRead(n.id)}
                        className={`p-3 rounded-xl border text-xs cursor-pointer transition ${
                          n.is_read
                            ? 'bg-white/[0.02] border-white/5 text-white/60'
                            : 'bg-[#A78BFA]/10 border-[#A78BFA]/30 text-white'
                        }`}
                      >
                        <div className="font-semibold">{n.title}</div>
                        <p className="text-white/70 mt-0.5">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
