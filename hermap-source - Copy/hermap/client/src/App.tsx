import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SkeletonCard } from './components/common/UIPrimitives';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { I18nProvider } from './i18n/translations';
import { DashboardLayout } from './layouts/DashboardLayout';
import { PublicLayout } from './layouts/PublicLayout';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';
import { AdminAuditLogsPage } from './pages/admin/AdminAuditLogsPage';
import { AdminAwarenessPage } from './pages/admin/AdminAwarenessPage';
import { AdminBusinessesPage } from './pages/admin/AdminBusinessesPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminOrganizationsPage } from './pages/admin/AdminOrganizationsPage';
import { AdminRequestsPage } from './pages/admin/AdminRequestsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { AIAssistantPage } from './pages/dashboard/AIAssistantPage';
import { AwarenessCenterPage } from './pages/dashboard/AwarenessCenterPage';
import { MarketplacePage } from './pages/dashboard/MarketplacePage';
import { MyRequestsPage } from './pages/dashboard/MyRequestsPage';
import { NotificationsPage } from './pages/dashboard/NotificationsPage';
import { ProfileSettingsPage } from './pages/dashboard/ProfileSettingsPage';
import { ReportIncidentPage } from './pages/dashboard/ReportIncidentPage';
import { RequestDetailPage } from './pages/dashboard/RequestDetailPage';
import { SafetyDirectoryPage } from './pages/dashboard/SafetyDirectoryPage';
import { UserDashboardPage } from './pages/dashboard/UserDashboardPage';
import { OrgDashboardPage } from './pages/org/OrgDashboardPage';
import { OrgProfilePage } from './pages/org/OrgProfilePage';
import { OrgRequestDetailPage } from './pages/org/OrgRequestDetailPage';
import { OrgRequestsPage } from './pages/org/OrgRequestsPage';
import { AboutPage } from './pages/public/AboutPage';
import { ContactPage } from './pages/public/ContactPage';
import { HomePage } from './pages/public/HomePage';
import { ServicesPage } from './pages/public/ServicesPage';
import type { UserRole } from './types';

function ProtectedRoute({
  allowedRoles,
  children,
}: {
  allowedRoles?: UserRole[];
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto p-8">
        <SkeletonCard />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallback =
      user.role === 'ADMIN'
        ? '/admin'
        : user.role === 'SUPPORT_ORG' || user.role === 'ORG_STAFF'
          ? '/org'
          : '/dashboard';
    return <Navigate to={fallback} replace />;
  }

  return <>{children}</>;
}

export function App() {
  return (
    <I18nProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Website */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/safety" element={<SafetyDirectoryPage isPublic />} />
                <Route path="/empowerment" element={<MarketplacePage isPublic />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
              </Route>

              {/* General User Dashboard */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<UserDashboardPage />} />
                <Route path="report" element={<ReportIncidentPage />} />
                <Route path="requests" element={<MyRequestsPage />} />
                <Route path="requests/:id" element={<RequestDetailPage />} />
                <Route path="assistant" element={<AIAssistantPage />} />
                <Route path="map" element={<SafetyDirectoryPage />} />
                <Route path="marketplace" element={<MarketplacePage />} />
                <Route path="awareness" element={<AwarenessCenterPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="profile" element={<ProfileSettingsPage />} />
              </Route>

              {/* Support Organization Dashboard */}
              <Route
                path="/org"
                element={
                  <ProtectedRoute allowedRoles={['SUPPORT_ORG', 'ORG_STAFF', 'ADMIN']}>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<OrgDashboardPage />} />
                <Route path="requests" element={<OrgRequestsPage />} />
                <Route path="requests/:id" element={<OrgRequestDetailPage />} />
                <Route path="profile" element={<OrgProfilePage />} />
              </Route>

              {/* Administrator Dashboard */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminDashboardPage />} />
                <Route path="organizations" element={<AdminOrganizationsPage />} />
                <Route path="requests" element={<AdminRequestsPage />} />
                <Route path="businesses" element={<AdminBusinessesPage />} />
                <Route path="awareness" element={<AdminAwarenessPage />} />
                <Route path="users" element={<AdminUsersPage />} />
                <Route path="analytics" element={<AdminAnalyticsPage />} />
                <Route path="audit-logs" element={<AdminAuditLogsPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </I18nProvider>
  );
}

export default App;
