import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  ClipboardCheck,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Shield,
  Sun,
  UserCheck,
  UserCog,
  X
} from 'lucide-react';
import { APP_META, SOCIAL_LINKS } from '../config/constants';
import { dashboardPathForRole, useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { ProofPortLogo } from './Visuals';
import { StatusBadge } from './UI';

const PUBLIC_NAV = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/verify', label: 'Verify Passport' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' }
];

const ThemeToggleButton: React.FC = () => {
  const { resolvedTheme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
      className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
    >
      {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
};

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user, logout, unreadCount } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5 focus:outline-none">
            <ProofPortLogo className="h-9 w-9" />
            <div>
              <span className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                {APP_META.name}
              </span>
              <span className="hidden text-[10px] font-semibold uppercase tracking-wider text-cobalt-600 dark:text-sky-400 sm:block">
                Verified Work Passport
              </span>
            </div>
          </Link>

          {/* Desktop Links */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
            {PUBLIC_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-cobalt-50 text-cobalt-700 dark:bg-sky-950/60 dark:text-sky-300'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right Controls */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <ThemeToggleButton />
            {isAuthenticated && user ? (
              <>
                <Link
                  to="/app/notifications"
                  aria-label="Notifications"
                  className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </Link>
                <Link
                  to={dashboardPathForRole(user.role)}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-cobalt-600 px-4 text-sm font-semibold text-white hover:bg-cobalt-700 dark:bg-sky-500 dark:text-slate-950"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Dashboard</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-300 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex h-10 items-center rounded-xl bg-cobalt-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-cobalt-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                >
                  Get Verified
                </Link>
              </>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggleButton />
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-200"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-950 lg:hidden">
            <nav className="flex flex-col space-y-1">
              {PUBLIC_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3.5 py-3 text-sm font-medium ${
                      isActive
                        ? 'bg-cobalt-50 text-cobalt-700 dark:bg-sky-950 dark:text-sky-300'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-4 flex flex-col gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
              {isAuthenticated && user ? (
                <>
                  <Link
                    to={dashboardPathForRole(user.role)}
                    onClick={() => setMobileOpen(false)}
                    className="flex h-11 items-center justify-center rounded-xl bg-cobalt-600 font-semibold text-white dark:bg-sky-500 dark:text-slate-950"
                  >
                    Open {user.role} Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex h-11 items-center justify-center rounded-xl border border-slate-300 font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex h-11 items-center justify-center rounded-xl border border-slate-300 font-semibold text-slate-800 dark:border-slate-700 dark:text-slate-200"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex h-11 items-center justify-center rounded-xl bg-cobalt-600 font-semibold text-white dark:bg-sky-500 dark:text-slate-950"
                  >
                    Create Verified Passport
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Comprehensive Footer */}
      <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Link to="/" className="flex items-center gap-2.5">
                <ProofPortLogo className="h-8 w-8" />
                <span className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                  {APP_META.name}
                </span>
              </Link>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Portable, evidence-backed skills and work passports built for industrial trades, staffing agencies,
                training providers, and technical employers.
              </p>
              <div className="mt-4 flex items-center gap-2.5">
                <a
                  href={SOCIAL_LINKS.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="ProofPort LinkedIn"
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
                >
                  LinkedIn
                </a>
                <a
                  href={SOCIAL_LINKS.x}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="ProofPort X"
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
                >
                  X
                </a>
                <a
                  href={SOCIAL_LINKS.youtube}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="ProofPort YouTube"
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
                >
                  YouTube
                </a>
                <a
                  href={SOCIAL_LINKS.whatsappCommunity}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="ProofPort WhatsApp"
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
                >
                  WhatsApp
                </a>
              </div>
            </div>

            <div>
              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Platform &amp; Offerings
              </h4>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li><Link to="/services" className="hover:text-cobalt-600 dark:hover:text-sky-400">All Verification Services</Link></li>
                <li><Link to="/services/welder-practical-passport" className="hover:text-cobalt-600 dark:hover:text-sky-400">Welder Practical Passport</Link></li>
                <li><Link to="/services/qc-inspector-ndt-passport" className="hover:text-cobalt-600 dark:hover:text-sky-400">QC Inspector &amp; NDT</Link></li>
                <li><Link to="/services/employer-pilot-partner" className="hover:text-cobalt-600 dark:hover:text-sky-400">Employer Pilot Partner</Link></li>
                <li><Link to="/verify" className="hover:text-cobalt-600 dark:hover:text-sky-400">Verify a Passport Code</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Company &amp; Support
              </h4>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li><Link to="/how-it-works" className="hover:text-cobalt-600 dark:hover:text-sky-400">How ProofPort Works</Link></li>
                <li><Link to="/pricing" className="hover:text-cobalt-600 dark:hover:text-sky-400">Pricing &amp; Fee Calculator</Link></li>
                <li><Link to="/about" className="hover:text-cobalt-600 dark:hover:text-sky-400">About &amp; Pilot Mission</Link></li>
                <li><Link to="/faq" className="hover:text-cobalt-600 dark:hover:text-sky-400">FAQs</Link></li>
                <li><Link to="/contact" className="hover:text-cobalt-600 dark:hover:text-sky-400">Contact &amp; Lead Inquiry</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Legal &amp; Portals
              </h4>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li><Link to="/privacy" className="hover:text-cobalt-600 dark:hover:text-sky-400">Privacy &amp; Consent Policy</Link></li>
                <li><Link to="/terms" className="hover:text-cobalt-600 dark:hover:text-sky-400">Terms &amp; Conditions</Link></li>
                <li><Link to="/cookies" className="hover:text-cobalt-600 dark:hover:text-sky-400">Cookie &amp; Storage Notice</Link></li>
                <li><Link to="/admin-login" className="hover:text-cobalt-600 dark:hover:text-sky-400">Administrator Portal</Link></li>
              </ul>
              <p className="mt-4 text-xs text-slate-500">Contact: {APP_META.supportEmail}</p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800">
            <p>© {new Date().getFullYear()} {APP_META.name}. All rights reserved.</p>
            <p>Tamper-evident capability verification • Built on free Google Cloud Workspace infrastructure</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export const AppShellLayout: React.FC<{ title: string; subtitle?: string; children: React.ReactNode }> = ({
  title,
  subtitle,
  children
}) => {
  const { user, logout, unreadCount } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const rolePath = dashboardPathForRole(user?.role);
  const RoleIcon =
    user?.role === 'ADMIN'
      ? Shield
      : user?.role === 'EMPLOYER'
        ? Briefcase
        : user?.role === 'ASSESSOR'
          ? ClipboardCheck
          : UserCheck;

  const navItems = [
    { to: rolePath, label: 'Role Workspace', icon: RoleIcon },
    { to: '/app/notifications', label: `Notifications${unreadCount > 0 ? ` (${unreadCount})` : ''}`, icon: Bell },
    { to: '/app/account', label: 'Profile & Security', icon: UserCog },
    { to: '/app/support', label: 'Support & Tickets', icon: HelpCircle }
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-5 dark:border-slate-800">
          <Link to="/" className="flex items-center gap-2.5">
            <ProofPortLogo className="h-8 w-8" />
            <span className="font-display text-base font-extrabold text-slate-900 dark:text-white">
              {APP_META.name}
            </span>
          </Link>
        </div>

        <nav aria-label="Dashboard navigation" className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-cobalt-50 text-cobalt-700 dark:bg-sky-950/70 dark:text-sky-300'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
          <div className="my-3 border-t border-slate-200 pt-3 dark:border-slate-800">
            <Link
              to="/verify"
              className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Shield className="h-4 w-4 shrink-0" />
              <span>Public Passport Lookup</span>
            </Link>
          </div>
        </nav>

        <div className="border-t border-slate-200 p-4 dark:border-slate-800">
          <div className="mb-3">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{user?.fullName}</p>
            <div className="mt-1 flex items-center gap-2">
              <StatusBadge status={user?.role || 'USER'} />
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 lg:hidden dark:border-slate-700"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                {title}
              </h1>
              {subtitle && <p className="hidden truncate text-xs text-slate-500 dark:text-slate-400 sm:block">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggleButton />
            <Link
              to="/app/notifications"
              aria-label="Notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>
          </div>
        </header>

        {/* Mobile Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="fixed inset-0 bg-slate-950/60" onClick={() => setSidebarOpen(false)} />
            <div className="relative flex w-72 max-w-[85vw] flex-col bg-white p-4 dark:bg-slate-900">
              <div className="mb-4 flex items-center justify-between">
                <Link to="/" onClick={() => setSidebarOpen(false)} className="flex items-center gap-2">
                  <ProofPortLogo className="h-8 w-8" />
                  <span className="font-display font-bold">{APP_META.name}</span>
                </Link>
                <button type="button" onClick={() => setSidebarOpen(false)} aria-label="Close menu" className="p-2">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium ${
                          isActive
                            ? 'bg-cobalt-50 text-cobalt-700 dark:bg-sky-950 dark:text-sky-300'
                            : 'text-slate-700 dark:text-slate-200'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
              <button
                type="button"
                onClick={handleLogout}
                className="mt-4 flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 text-sm font-semibold dark:border-slate-700"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
};
