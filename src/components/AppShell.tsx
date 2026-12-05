import React, { useMemo, useState } from 'react';
import {
  Award,
  Bell,
  Briefcase,
  Building2,
  Calendar,
  CheckSquare,
  ChevronDown,
  Compass,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  Sparkles,
  Upload,
  UserCheck,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppPage } from '../types';
import { AtmosphericBackground } from './AtmosphericBackground';
import { BrandLogo } from './BrandLogo';

interface NavItem {
  page: AppPage;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    currentUser,
    page,
    globalSearch,
    setGlobalSearch,
    navigate,
    logout,
    loginAsDemo,
    notifications,
    proofs,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const unreadCount = useMemo(() => {
    if (!currentUser) return 0;
    return notifications.filter((n) => n.userId === currentUser.id && !n.isRead).length;
  }, [notifications, currentUser]);

  const pendingProofsCount = useMemo(
    () => proofs.filter((p) => p.status === 'pending').length,
    [proofs]
  );

  if (!currentUser) return null;

  const navItems: NavItem[] =
    currentUser.role === 'student'
      ? [
          { page: 'student_dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { page: 'club_directory', label: 'Explore Clubs', icon: Compass },
          { page: 'recommendations', label: 'My Matches', icon: Sparkles },
          { page: 'student_profile', label: 'My Skills', icon: Award },
          { page: 'upload_proof', label: 'Upload Proof', icon: Upload },
          { page: 'opportunities', label: 'Opportunities', icon: Calendar },
          { page: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
        ]
      : currentUser.role === 'club_head'
        ? [
            { page: 'head_dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { page: 'head_recommended', label: 'Recommended Students', icon: Sparkles },
            { page: 'head_profiles', label: 'Student Profiles', icon: Users },
            { page: 'head_shortlisted', label: 'Shortlisted', icon: UserCheck },
            { page: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
            { page: 'head_club_details', label: 'Club Details', icon: Building2 },
          ]
        : [
            { page: 'admin_overview', label: 'Overview', icon: LayoutDashboard },
            { page: 'admin_clubs', label: 'Manage Clubs', icon: Building2 },
            { page: 'admin_positions', label: 'Manage Positions', icon: Briefcase },
            { page: 'admin_events', label: 'Manage Events', icon: Calendar },
            {
              page: 'admin_verify',
              label: 'Verify Certificates',
              icon: CheckSquare,
              badge: pendingProofsCount,
            },
            { page: 'admin_users', label: 'Manage Users', icon: Users },
            { page: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
          ];

  const handleNavClick = (target: AppPage) => {
    navigate(target);
    setMobileMenuOpen(false);
  };

  const handleSearchChange = (val: string) => {
    setGlobalSearch(val);
    if (
      val.trim().length > 0 &&
      currentUser.role === 'student' &&
      page === 'student_dashboard'
    ) {
      navigate('club_directory');
    }
  };

  const roleLabel =
    currentUser.role === 'student'
      ? 'Student'
      : currentUser.role === 'club_head'
        ? 'Club Head'
        : 'Campus Admin';

  const SidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <button
          type="button"
          onClick={() =>
            handleNavClick(
              currentUser.role === 'student'
                ? 'student_dashboard'
                : currentUser.role === 'club_head'
                  ? 'head_dashboard'
                  : 'admin_overview'
            )
          }
          className="cursor-pointer"
        >
          <BrandLogo size={32} />
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 pt-4 pb-2">
        <p className="px-2.5 text-xs font-nav font-medium text-white/50">{roleLabel} Workspace</p>
      </div>

      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto" aria-label="Sidebar navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            page === item.page ||
            (page === 'club_detail' && item.page === 'club_directory');
          return (
            <button
              key={item.page}
              type="button"
              onClick={() => handleNavClick(item.page)}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl font-nav text-sm font-medium transition-all duration-150 cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'cc-active-gradient text-white shadow-md shadow-[#0b8a78]/20'
                  : 'text-white/72 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && item.badge > 0 && (
                <span
                  className={`text-xs font-semibold tabular-nums px-2 py-0.5 rounded-md ${
                    isActive ? 'bg-white/20 text-white' : 'bg-[#fbcfe8]/20 text-[#fbcfe8]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        {currentUser.role === 'student' && (
          <button
            type="button"
            onClick={() => handleNavClick('student_profile')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-nav text-sm font-medium transition-all duration-150 cursor-pointer whitespace-nowrap ${
              page === 'student_profile'
                ? 'text-white bg-white/10'
                : 'text-white/72 hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            <UserCircle className="w-4 h-4 shrink-0" />
            <span>My Profile</span>
          </button>
        )}
      </nav>

      {/* Bottom Logout & Demo Role Switcher */}
      <div className="p-3 border-t border-white/10 space-y-2">
        <div className="px-2.5 py-2 rounded-xl bg-white/[0.03] border border-white/8">
          <p className="text-[11px] font-nav text-white/50 mb-1.5">Switch Demo Role</p>
          <div className="grid grid-cols-3 gap-1">
            <button
              type="button"
              onClick={() => {
                loginAsDemo('student', 'stu-1');
                setMobileMenuOpen(false);
              }}
              className={`py-1.5 rounded-lg text-[11px] font-nav font-semibold cursor-pointer transition-colors ${
                currentUser.role === 'student'
                  ? 'bg-[#0b8a78] text-white'
                  : 'text-white/65 hover:bg-white/10'
              }`}
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => {
                loginAsDemo('club_head', 'head-dance');
                setMobileMenuOpen(false);
              }}
              className={`py-1.5 rounded-lg text-[11px] font-nav font-semibold cursor-pointer transition-colors ${
                currentUser.role === 'club_head'
                  ? 'bg-[#0b8a78] text-white'
                  : 'text-white/65 hover:bg-white/10'
              }`}
            >
              Head
            </button>
            <button
              type="button"
              onClick={() => {
                loginAsDemo('admin', 'admin-1');
                setMobileMenuOpen(false);
              }}
              className={`py-1.5 rounded-lg text-[11px] font-nav font-semibold cursor-pointer transition-colors ${
                currentUser.role === 'admin'
                  ? 'bg-[#0b8a78] text-white'
                  : 'text-white/65 hover:bg-white/10'
              }`}
            >
              Admin
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-nav text-sm font-medium text-white/70 hover:text-rose-200 hover:bg-rose-500/10 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen cc-canvas-bg text-white relative flex">
      <AtmosphericBackground intensity="subtle" />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 z-30 bg-[#011411]/90 backdrop-blur-2xl border-r border-white/10">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#011411] border-r border-white/12 z-10 h-full">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Viewport */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 relative z-10">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 bg-[#051412]/80 backdrop-blur-xl border-b border-white/10">
          <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1 max-w-md min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-white/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={globalSearch}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder={
                    currentUser.role === 'student'
                      ? 'Search clubs, skills, or events...'
                      : currentUser.role === 'club_head'
                        ? 'Search students or skills...'
                        : 'Search clubs, events, or users...'
                  }
                  className="w-full rounded-xl bg-white/[0.06] border border-white/10 pl-10 pr-4 py-2 text-sm text-white placeholder:text-white/45 focus:border-[#0b8a78] focus:bg-white/[0.08] focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => navigate('notifications')}
                aria-label="Open notifications"
                className="relative p-2.5 rounded-xl bg-white/[0.05] hover:bg-white/10 border border-white/10 text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#fbcfe8] text-[#011411] text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Profile Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((v) => !v)}
                  className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
                >
                  {currentUser.avatarUrl ? (
                    <img
                      src={currentUser.avatarUrl}
                      alt={currentUser.name}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-lg object-cover"
                    />
                  ) : (
                    <div
                      className={`w-8 h-8 rounded-lg bg-gradient-to-br ${currentUser.avatarAccent} flex items-center justify-center font-display text-xs font-bold text-white`}
                    >
                      {currentUser.avatarInitials}
                    </div>
                  )}
                  <div className="hidden sm:block text-left">
                    <p className="text-xs font-semibold text-white leading-tight max-w-[130px] truncate">
                      {currentUser.name}
                    </p>
                    <p className="text-[11px] text-white/55 leading-tight">{roleLabel}</p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-white/55 hidden sm:block" />
                </button>

                {profileMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-30"
                      onClick={() => setProfileMenuOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-60 rounded-2xl cc-glass-strong shadow-2xl p-2 z-40 animate-page-in">
                      <div className="px-3 py-2 border-b border-white/10">
                        <p className="text-sm font-semibold text-white truncate">
                          {currentUser.name}
                        </p>
                        <p className="text-xs text-white/55 truncate">{currentUser.email}</p>
                      </div>
                      <div className="py-1 space-y-0.5">
                        {currentUser.role === 'student' && (
                          <button
                            type="button"
                            onClick={() => {
                              setProfileMenuOpen(false);
                              navigate('student_profile');
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                          >
                            <UserCircle className="w-4 h-4" />
                            <span>My Talent Portfolio</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            navigate('notifications');
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                        >
                          <Bell className="w-4 h-4" />
                          <span>Notifications ({unreadCount})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            navigate('landing');
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                        >
                          <ShieldCheck className="w-4 h-4" />
                          <span>View Landing Page</span>
                        </button>
                      </div>
                      <div className="pt-1 border-t border-white/10">
                        <button
                          type="button"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            logout();
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-rose-300 hover:bg-rose-500/15 transition-colors cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-7 max-w-[1320px] w-full mx-auto animate-page-in">
          {children}
        </main>
      </div>
    </div>
  );
}
