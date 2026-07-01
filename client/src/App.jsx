import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import ProtectedRoute, { PublicRoute } from './components/auth/ProtectedRoute.jsx';
import PageShell from './components/layout/PageShell.jsx';
import useAuthStore from './store/authStore.js';

// Auth pages
import Login from './pages/auth/Login.jsx';
import Register from './pages/auth/Register.jsx';
import ForgotPassword from './pages/auth/ForgotPassword.jsx';
import ResetPassword from './pages/auth/ResetPassword.jsx';

// Dashboard
import Dashboard from './pages/dashboard/Dashboard.jsx';
import ApplicantDashboard from './pages/candidates/ApplicantDashboard.jsx';

// Jobs
import JobsBoard from './pages/jobs/JobsBoard.jsx';
import JobDetail from './pages/jobs/JobDetail.jsx';
import CreateJob from './pages/jobs/CreateJob.jsx';
import EditJob from './pages/jobs/EditJob.jsx';
import MyJobs from './pages/jobs/MyJobs.jsx';

// Pipeline, Analytics, Settings
import Pipeline from './pages/pipeline/Pipeline.jsx';
import Analytics from './pages/analytics/Analytics.jsx';
import CompanySettings from './pages/settings/CompanySettings.jsx';
import Profile from './pages/settings/Profile.jsx';
import CreateCompany from './pages/candidates/CreateCompany.jsx';

const RECRUITER_ROLES = ['super_admin', 'company_admin', 'recruiter', 'interviewer'];

function DashboardRouter() {
  const { user } = useAuthStore();
  if (user?.role === 'applicant') return <ApplicantDashboard />;
  return <Dashboard />;
}

export default function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { borderRadius: '12px', fontSize: '13px', fontWeight: 500 },
          success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />

      <Routes>
        {/* ── Public auth routes ─────────────────────────────── */}
        <Route path="/login"           element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register"        element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
        <Route path="/reset-password" element={<PublicRoute><ResetPassword /></PublicRoute>} />

        {/* ── Authenticated routes ───────────────────────────── */}
        <Route path="/dashboard" element={
          <ProtectedRoute><PageShell><DashboardRouter /></PageShell></ProtectedRoute>
        } />

        {/* Jobs — all authenticated users */}
        <Route path="/jobs" element={
          <ProtectedRoute><PageShell><JobsBoard /></PageShell></ProtectedRoute>
        } />
        <Route path="/jobs/new" element={
          <ProtectedRoute roles={RECRUITER_ROLES}><PageShell><CreateJob /></PageShell></ProtectedRoute>
        } />
        <Route path="/jobs/mine" element={
          <ProtectedRoute roles={RECRUITER_ROLES}><PageShell><MyJobs /></PageShell></ProtectedRoute>
        } />
        <Route path="/jobs/:id/edit" element={
          <ProtectedRoute roles={RECRUITER_ROLES}><PageShell><EditJob /></PageShell></ProtectedRoute>
        } />
        <Route path="/jobs/:id" element={
          <ProtectedRoute><PageShell><JobDetail /></PageShell></ProtectedRoute>
        } />

        {/* Recruiter routes */}
        <Route path="/pipeline" element={
          <ProtectedRoute roles={RECRUITER_ROLES}><PageShell><Pipeline /></PageShell></ProtectedRoute>
        } />
        <Route path="/analytics" element={
          <ProtectedRoute roles={['super_admin', 'company_admin', 'recruiter']}>
            <PageShell><Analytics /></PageShell>
          </ProtectedRoute>
        } />

        {/* Settings */}
        <Route path="/settings" element={
          <ProtectedRoute roles={['super_admin', 'company_admin']}>
            <PageShell><CompanySettings /></PageShell>
          </ProtectedRoute>
        } />
        <Route path="/create-company" element={
          <ProtectedRoute><CreateCompany /></ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute><PageShell><Profile /></PageShell></ProtectedRoute>
        } />

        {/* 403 */}
        <Route path="/unauthorized" element={
          <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <p className="text-6xl font-bold text-gray-200 mb-4">403</p>
              <p className="text-gray-600 font-medium">You don't have permission to view this page.</p>
              <a href="/jobs" className="btn-primary mt-6 inline-flex">Back to Jobs</a>
            </div>
          </div>
        } />

        {/* Catch-all */}
        <Route path="/" element={<Navigate to="/jobs" replace />} />
        <Route path="*" element={<Navigate to="/jobs" replace />} />
      </Routes>
    </>
  );
}
