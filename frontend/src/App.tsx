import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PublicClubsPage from './pages/PublicClubsPage';
import PublicClubDetailPage from './pages/PublicClubDetailPage';
import PublicOpportunitiesPage from './pages/PublicOpportunitiesPage';
import CommunityActivityPage from './pages/CommunityActivityPage';

import StudentDashboard from './pages/student/StudentDashboard';
import StudentProfilePage from './pages/student/StudentProfilePage';
import StudentSkillsPage from './pages/student/StudentSkillsPage';
import StudentCertificatesPage from './pages/student/StudentCertificatesPage';
import StudentRecommendationsPage from './pages/student/StudentRecommendationsPage';
import StudentSkillGapPage from './pages/student/StudentSkillGapPage';
import StudentApplicationsPage from './pages/student/StudentApplicationsPage';
import StudentSavedOpportunitiesPage from './pages/student/StudentSavedOpportunitiesPage';
import StudentNotificationsPage from './pages/student/StudentNotificationsPage';
import StudentFeedbackPage from './pages/student/StudentFeedbackPage';

import ClubHeadDashboard from './pages/clubhead/ClubHeadDashboard';
import ClubHeadApplicantsPage from './pages/clubhead/ClubHeadApplicantsPage';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminClubsPage from './pages/admin/AdminClubsPage';
import AdminCertificatesPage from './pages/admin/AdminCertificatesPage';
import AdminOpportunitiesPage from './pages/admin/AdminOpportunitiesPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/clubs" element={<PublicClubsPage />} />
          <Route path="/clubs/:id" element={<PublicClubDetailPage />} />
          <Route path="/opportunities" element={<PublicOpportunitiesPage />} />
          <Route path="/history" element={<CommunityActivityPage standalone />} />

          {/* Student Routes */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/profile"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/skills"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentSkillsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/certificates"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentCertificatesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/recommendations"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentRecommendationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/skill-gaps"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentSkillGapPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/applications"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentApplicationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/saved"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentSavedOpportunitiesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/notifications"
            element={
              <ProtectedRoute allowedRoles={['student', 'club_head', 'admin']}>
                <StudentNotificationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/feedback"
            element={
              <ProtectedRoute allowedRoles={['student', 'club_head', 'admin']}>
                <StudentFeedbackPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/community"
            element={
              <ProtectedRoute allowedRoles={['student', 'club_head', 'admin']}>
                <CommunityActivityPage />
              </ProtectedRoute>
            }
          />

          {/* Club Head Routes */}
          <Route
            path="/club-head"
            element={
              <ProtectedRoute allowedRoles={['club_head']}>
                <ClubHeadDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/club-head/applicants"
            element={
              <ProtectedRoute allowedRoles={['club_head']}>
                <ClubHeadApplicantsPage />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminUsersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/clubs"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminClubsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/certificates"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminCertificatesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/opportunities"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminOpportunitiesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminReportsPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
