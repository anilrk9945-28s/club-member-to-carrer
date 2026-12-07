/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppShell } from './components/AppShell';
import { ToastContainer } from './components/ToastContainer';
import { AppProvider, useApp } from './context/AppContext';
import { AdminDashboard } from './pages/AdminDashboard';
import { AuthPage } from './pages/AuthPage';
import { ClubDetailPage } from './pages/ClubDetailPage';
import { ClubDirectoryPage } from './pages/ClubDirectoryPage';
import { ClubHeadDashboard } from './pages/ClubHeadDashboard';
import { LandingPage } from './pages/LandingPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { OpportunitiesPage } from './pages/OpportunitiesPage';
import { RecommendationsPage } from './pages/RecommendationsPage';
import { StudentDashboard } from './pages/StudentDashboard';
import { StudentPortfolioPage } from './pages/StudentPortfolioPage';

function AppRouter() {
  const { currentUser, page } = useApp();

  if (page === 'landing') {
    return <LandingPage />;
  }

  if (page === 'auth' || !currentUser) {
    return <AuthPage />;
  }

  const renderPage = () => {
    switch (page) {
      case 'student_dashboard':
        return <StudentDashboard />;
      case 'club_directory':
        return <ClubDirectoryPage />;
      case 'club_detail':
        return <ClubDetailPage />;
      case 'student_profile':
        return <StudentPortfolioPage key="profile" initialFocus="profile" />;
      case 'upload_proof':
        return <StudentPortfolioPage key="upload" initialFocus="upload" />;
      case 'recommendations':
        return <RecommendationsPage />;
      case 'opportunities':
        return <OpportunitiesPage />;
      case 'notifications':
        return <NotificationsPage />;
      // Club Head pages
      case 'head_dashboard':
        return <ClubHeadDashboard section="dashboard" />;
      case 'head_recommended':
        return <ClubHeadDashboard section="recommended" />;
      case 'head_profiles':
        return <ClubHeadDashboard section="profiles" />;
      case 'head_shortlisted':
        return <ClubHeadDashboard section="shortlisted" />;
      case 'head_club_details':
        return <ClubHeadDashboard section="club_details" />;
      // Admin pages
      case 'admin_overview':
        return <AdminDashboard section="overview" />;
      case 'admin_clubs':
        return <AdminDashboard section="clubs" />;
      case 'admin_positions':
        return <AdminDashboard section="positions" />;
      case 'admin_events':
        return <AdminDashboard section="events" />;
      case 'admin_verify':
        return <AdminDashboard section="verify" />;
      case 'admin_users':
        return <AdminDashboard section="users" />;
      default:
        return currentUser.role === 'student' ? (
          <StudentDashboard />
        ) : currentUser.role === 'club_head' ? (
          <ClubHeadDashboard section="dashboard" />
        ) : (
          <AdminDashboard section="overview" />
        );
    }
  };

  return <AppShell>{renderPage()}</AppShell>;
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
      <ToastContainer />
    </AppProvider>
  );
}
