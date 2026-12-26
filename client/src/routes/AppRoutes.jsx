import { Navigate, Route, Routes } from 'react-router-dom';
import UserLayout from '../layouts/UserLayout.jsx';
import AdminLayout from '../layouts/AdminLayout.jsx';
import LandingPage from '../pages/LandingPage.jsx';
import LoginPage from '../pages/auth/LoginPage.jsx';
import SignupPage from '../pages/auth/SignupPage.jsx';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage.jsx';
import ResetPasswordPage from '../pages/auth/ResetPasswordPage.jsx';
import AdminLoginPage from '../pages/auth/AdminLoginPage.jsx';
import SettingsPage from '../pages/user/SettingsPage.jsx';
import LearningTrackerPage from '../pages/learning/LearningTrackerPage.jsx';
import HomeFeedPage from '../pages/posts/HomeFeedPage.jsx';
import ExplorePage from '../pages/posts/ExplorePage.jsx';
import ProfilePage from '../pages/user/ProfilePage.jsx';
import GroupsPage from '../pages/groups/GroupsPage.jsx';
import GroupDetailPage from '../pages/groups/GroupDetailPage.jsx';
import AdminOverviewPage from '../pages/admin/AdminOverviewPage.jsx';
import AdminUsersPage from '../pages/admin/AdminUsersPage.jsx';
import AdminPostsPage from '../pages/admin/AdminPostsPage.jsx';
import AdminCommentsPage from '../pages/admin/AdminCommentsPage.jsx';
import AdminGroupsPage from '../pages/admin/AdminGroupsPage.jsx';
import AdminReportsPage from '../pages/admin/AdminReportsPage.jsx';
import AdminAuditLogsPage from '../pages/admin/AdminAuditLogsPage.jsx';
import AdminSettingsPage from '../pages/admin/AdminSettingsPage.jsx';
import NotificationsPage from '../pages/user/NotificationsPage.jsx';
import LegalPage from '../pages/legal/LegalPage.jsx';
import ProtectedRoute from '../components/routes/ProtectedRoute.jsx';
import GuestRoute from '../components/routes/GuestRoute.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      {/* Public Guest Auth Routes */}
      <Route
        path="/login"
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        }
      />
      <Route
        path="/signup"
        element={
          <GuestRoute>
            <SignupPage />
          </GuestRoute>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <GuestRoute>
            <ForgotPasswordPage />
          </GuestRoute>
        }
      />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* Protected User Dashboard Routes (Separate Layout) */}
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <UserLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/app/home" replace />} />
        <Route path="home" element={<HomeFeedPage />} />
        <Route path="learning" element={<LearningTrackerPage />} />
        <Route path="explore" element={<ExplorePage />} />
        <Route path="groups" element={<GroupsPage />} />
        <Route path="groups/:id" element={<GroupDetailPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="users/:id" element={<ProfilePage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Admin Login (Standalone) */}
      <Route
        path="/admin/login"
        element={
          <GuestRoute>
            <AdminLoginPage />
          </GuestRoute>
        }
      />

      {/* Protected Admin Dashboard Routes (Separate Layout & RBAC) */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute requiredRole="admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminOverviewPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="posts" element={<AdminPostsPage />} />
        <Route path="comments" element={<AdminCommentsPage />} />
        <Route path="groups" element={<AdminGroupsPage />} />
        <Route path="reports" element={<AdminReportsPage />} />
        <Route path="audit-logs" element={<AdminAuditLogsPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>

      {/* Legal Pages (Phase 7) */}
      <Route path="/legal/:doc" element={<LegalPage />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
