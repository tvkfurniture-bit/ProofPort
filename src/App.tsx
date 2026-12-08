import React, { Component, type ErrorInfo, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import './index.css';
import { PublicLayout } from './components/Layout';
import { Button, EmptyState } from './components/UI';
import { AuthProvider, dashboardPathForRole, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AdminDashboard } from './pages/AdminDashboard';
import { AssessorDashboard } from './pages/AssessorDashboard';
import {
  AccountSettingsPage,
  LoginPage,
  NotificationsPage,
  RegisterPage,
  SupportTicketsPage
} from './pages/AuthPages';
import { CandidateDashboard } from './pages/CandidateDashboard';
import { EmployerDashboard } from './pages/EmployerDashboard';
import { HomePage } from './pages/HomePage';
import {
  AboutPage,
  ContactPage,
  CookiesPage,
  FaqPage,
  HowItWorksPage,
  PricingPage,
  PrivacyPage,
  TermsPage
} from './pages/PublicInfoPages';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { ServicesCatalogPage } from './pages/ServicesCatalogPage';
import { VerifyPassportPage } from './pages/VerifyPassportPage';
import type { UserRole } from './types';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class AppErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught Application Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-elevated dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Application Error
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              An unexpected interface error occurred. Please reload the portal or return to the home page.
            </p>
            {this.state.error && (
              <p className="mt-3 rounded-lg bg-slate-100 p-2.5 font-mono text-xs text-red-600 dark:bg-slate-800 dark:text-red-400">
                {this.state.error.message}
              </p>
            )}
            <div className="mt-5 flex gap-3">
              <Button onClick={() => window.location.reload()}>Reload Page</Button>
              <Button variant="secondary" onClick={() => (window.location.href = '#/')}>
                Return Home
              </Button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const ProtectedRoute: React.FC<{
  allowedRoles: UserRole[];
  adminLoginFallback?: boolean;
  children: React.ReactElement;
}> = ({ allowedRoles, adminLoginFallback = false, children }) => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated || !user) {
    return <Navigate to={adminLoginFallback ? '/admin-login' : '/login'} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={dashboardPathForRole(user.role)} replace />;
  }

  return children;
};

const NotFoundPage: React.FC = () => (
  <PublicLayout>
    <div className="mx-auto max-w-2xl px-4 py-20">
      <EmptyState
        title="404 — Page Not Found"
        description="The page you requested could not be found. Check the URL or return to the ProofPort homepage."
        action={
          <Link to="/">
            <Button>Return Home</Button>
          </Link>
        }
      />
    </div>
  </PublicLayout>
);

export const App: React.FC = () => {
  const allRoles: UserRole[] = ['CANDIDATE', 'EMPLOYER', 'ASSESSOR', 'ADMIN'];

  return (
    <AppErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <HashRouter>
              <ScrollToTop />
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/services" element={<ServicesCatalogPage />} />
                <Route path="/services/:slug" element={<ServiceDetailPage />} />
                <Route path="/how-it-works" element={<HowItWorksPage />} />
                <Route path="/pricing" element={<PricingPage />} />
                <Route path="/verify" element={<VerifyPassportPage />} />
                <Route path="/verify/:code" element={<VerifyPassportPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/faq" element={<FaqPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/cookies" element={<CookiesPage />} />

                {/* Authentication Routes */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/admin-login" element={<LoginPage adminMode />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Dedicated Role-Protected Dashboards */}
                <Route
                  path="/app/candidate"
                  element={
                    <ProtectedRoute allowedRoles={['CANDIDATE']}>
                      <CandidateDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/app/employer"
                  element={
                    <ProtectedRoute allowedRoles={['EMPLOYER']}>
                      <EmployerDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/app/assessor"
                  element={
                    <ProtectedRoute allowedRoles={['ASSESSOR', 'ADMIN']}>
                      <AssessorDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/app/admin"
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN']} adminLoginFallback>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Shared Authenticated Views */}
                <Route
                  path="/app/notifications"
                  element={
                    <ProtectedRoute allowedRoles={allRoles}>
                      <NotificationsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/app/account"
                  element={
                    <ProtectedRoute allowedRoles={allRoles}>
                      <AccountSettingsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/app/profile"
                  element={
                    <ProtectedRoute allowedRoles={allRoles}>
                      <AccountSettingsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/app/settings"
                  element={
                    <ProtectedRoute allowedRoles={allRoles}>
                      <AccountSettingsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/app/support"
                  element={
                    <ProtectedRoute allowedRoles={allRoles}>
                      <SupportTicketsPage />
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </HashRouter>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </AppErrorBoundary>
  );
};

const rootEl = document.getElementById('root');
if (rootEl) {
  ReactDOM.createRoot(rootEl).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

export default App;
