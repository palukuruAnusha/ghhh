import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/layout/ProtectedRoute';

// Public Pages
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/auth/AuthPage';
import RegisterPage from './pages/auth/RegisterPage';

// Portal (Client Bank)
import PortalLayout from './pages/portal/PortalLayout';
import Overview from './pages/portal/Overview';
import ReviewQueue from './pages/portal/ReviewQueue';
import Settings from './pages/portal/Settings';
import Billing from './pages/portal/Billing';
import Handbook from './pages/portal/Handbook';

// Admin (Super Admin)
import AdminLayout from './pages/admin/AdminLayout';
import VerificationQueue from './pages/admin/VerificationQueue';
import TenantDirectory from './pages/admin/TenantDirectory';
import Telemetry from './pages/admin/Telemetry';
import Sandbox from './pages/admin/Sandbox';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        {/* ── Public Routes ── */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth/login" element={<AuthPage />} />
        <Route path="/auth/register" element={<RegisterPage />} />

        {/* ── Client Portal Routes (auth required) ── */}
        <Route
          path="/portal"
          element={
            <ProtectedRoute>
              <PortalLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/portal/overview" replace />} />
          <Route path="overview"  element={<Overview />} />
          <Route path="queue"     element={<ReviewQueue />} />
          <Route path="settings"  element={<Settings />} />
          <Route path="billing"   element={<Billing />} />
          <Route path="handbook"  element={<Handbook />} />
        </Route>

        {/* ── Super Admin Routes (SUPER_ADMIN role required) ── */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireSuperAdmin>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/verifications" replace />} />
          <Route path="verifications" element={<VerificationQueue />} />
          <Route path="tenants"       element={<TenantDirectory />} />
          <Route path="telemetry"     element={<Telemetry />} />
          <Route path="sandbox"       element={<Sandbox />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}